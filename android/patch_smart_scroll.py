import os, re, shutil, sys, time

P = "app/src/main/java/com/eclipsevex/ai/MainActivity.kt"
if not os.path.exists(P):
    sys.exit("STOP: %s not found. Run this from ~/ECLIPSEVEX-AI/android" % P)

s = open(P, encoding="utf-8").read()
if "ECLIPSEVEX_SMART_FOLLOW" in s:
    sys.exit("Already patched. Nothing to do.")

pat = re.compile(r'LaunchedEffect\(\s*messages\.lastOrNull\(\)\?\.text\s*,\s*isSending\s*\)\s*\{')
hits = list(pat.finditer(s))
if len(hits) != 1:
    sys.exit("STOP: found %d copies of the old auto-scroll effect (expected 1). File not changed." % len(hits))
m = hits[0]

def block_end(text, open_idx):
    depth, i, n = 0, open_idx, len(text)
    while i < n:
        c = text[i]
        if text.startswith("//", i):
            i = text.find("\n", i)
            if i == -1: return -1
            continue
        if text.startswith("/*", i):
            i = text.find("*/", i)
            if i == -1: return -1
            i += 2
            continue
        if c == '"':
            i += 1
            while i < n and text[i] != '"':
                i += 2 if text[i] == '\\' else 1
            i += 1
            continue
        if c == '{': depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0: return i + 1
        i += 1
    return -1

end = block_end(s, m.end() - 1)
if end < 0:
    sys.exit("STOP: could not find the end of the old effect. File not changed.")
old = s[m.start():end]
if "scrollToItem" not in old or "isScrollInProgress" not in old or len(old) > 6000:
    sys.exit("STOP: the old block does not look like the expected auto-scroll code. File not changed.")
if "val chatListState = rememberLazyListState()" not in s[:m.start()]:
    sys.exit("STOP: chatListState is not declared before the old effect. File not changed.")

NEW = """// ECLIPSEVEX_SMART_FOLLOW_BEGIN
// Follow a streaming reply only while the reader is at the bottom. The moment the
// user drags the list, auto-scroll lets go and never pulls them back. It re-attaches
// when they settle at the bottom again, or when a new message is added.
var chatFollow by remember { mutableStateOf(true) }

// A finger on the list always wins.
LaunchedEffect(chatListState) {
    chatListState.interactionSource.interactions.collectLatest { interaction ->
        if (interaction is androidx.compose.foundation.interaction.DragInteraction.Start) {
            chatFollow = false
        }
    }
}

// Settled at the very bottom -> follow again.
LaunchedEffect(chatListState) {
    androidx.compose.runtime.snapshotFlow {
        val info = chatListState.layoutInfo
        val tail = info.visibleItemsInfo.lastOrNull()
        tail != null &&
            tail.index == info.totalItemsCount - 1 &&
            (tail.offset + tail.size) - info.viewportEndOffset <= 48 &&
            !chatListState.isScrollInProgress
    }.collectLatest { settledAtBottom ->
        if (settledAtBottom) chatFollow = true
    }
}

// Keep the newest text in view, but only while chatFollow is true.
// The message list is read inside snapshotFlow, not in composition, so every
// streamed token no longer recomposes the whole screen through this effect.
LaunchedEffect(chatListState, isSending) {
    if (isSending) chatFollow = true
    var seenCount = messages.size
    androidx.compose.runtime.snapshotFlow {
        Pair(messages.size, messages.lastOrNull()?.text)
    }.collectLatest { (count, _) ->
        if (count != seenCount) {
            seenCount = count
            chatFollow = true
        }
        if (count == 0 || !chatFollow) return@collectLatest

        val before = chatListState.layoutInfo
        val endIndex = before.totalItemsCount - 1
        if (endIndex < 0) return@collectLatest

        val seen = before.visibleItemsInfo.lastOrNull()
        if (seen == null || seen.index != endIndex) {
            chatListState.scrollToItem(endIndex)
            kotlinx.coroutines.android.awaitFrame()
            if (!chatFollow) return@collectLatest
        }

        val after = chatListState.layoutInfo
        val tail = after.visibleItemsInfo.lastOrNull()
        if (tail != null && tail.index == endIndex) {
            val distance = (tail.offset + tail.size) - after.viewportEndOffset
            if (distance > 0) chatListState.scrollBy(distance.toFloat())
        }
    }
}
// ECLIPSEVEX_SMART_FOLLOW_END"""

line_start = s.rfind("\n", 0, m.start()) + 1
indent = s[line_start:m.start()]
if indent.strip():
    indent = ""
new_block = "\n".join((indent + ln if ln.strip() else ln) for ln in NEW.split("\n"))
new_block = new_block[len(indent):] if new_block.startswith(indent) else new_block

bak = P + ".before-smart-scroll"
if os.path.exists(bak):
    bak = P + ".before-smart-scroll-" + str(int(time.time()))
shutil.copy(P, bak)

s = s[:m.start()] + new_block + s[end:]

added = []
for imp in ("import androidx.compose.foundation.gestures.scrollBy",
            "import kotlinx.coroutines.flow.collectLatest"):
    if not re.search(r'^' + re.escape(imp) + r'\s*$', s, re.M):
        anchor = re.search(r'^import androidx\.compose\.foundation\.lazy\.rememberLazyListState\s*$', s, re.M)
        if not anchor:
            anchor = re.search(r'^import .*$', s, re.M)
        s = s[:anchor.end()] + "\n" + imp + s[anchor.end():]
        added.append(imp)

open(P, "w", encoding="utf-8").write(s)
print("Backup           :", bak)
print("Old effect       : %d lines replaced" % (old.count("\n") + 1))
print("New block        : %d lines" % (new_block.count("\n") + 1))
print("Imports added    :", added if added else "none needed")
print("Braces in block  : %d open / %d close (must match)" % (new_block.count("{"), new_block.count("}")))
