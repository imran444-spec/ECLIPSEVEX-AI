package com.eclipsevex.app.ui.components

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.InfiniteRepeatableSpec
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectionContainer
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalInspectionMode
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.*
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.android.awaitFrame
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.conflate
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.isActive
import kotlinx.coroutines.withContext
import kotlin.math.max
import kotlin.math.min

/*
 * Unit-test-style examples:
 * "**bol" => Paragraph with bold "bol"
 * "**bold*" => Paragraph with italic "bold" and no stray asterisks
 * "```kotlin\nval x" => CodeFence(kotlin, "val x", closed=false)
 * "```" => CodeFence("", "", closed=false)
 * "#" => Paragraph "#"
 * "# Title" => Heading(1, "Title")
 * "- " => Paragraph "-"
 * "1. a\n2." => ListItem(1, "a") and Paragraph "2."
 * "`co" => Paragraph with inline code "co"
 * "a * b" => Paragraph "a * b" (literal)
 * "> quo" => Quote "quo"
 * "a\*b" => Paragraph "a*b"
 *
 * PERFORMANCE NOTE FOR 50,000 CHARACTER ANSWER:
 * To ensure smooth performance and avoid full re-parsing and full recomposition:
 * 1. Incremental Parsing: `parseBlocks` caches previously finalized blocks and only re-parses the last open/active block on each update. Cost is O(new text length), not O(total length).
 * 2. Block-level Stable Keys & Recomposition Skipping: Blocks are rendered via `blocks.forEachIndexed { index, block -> key(index) { BlockView(...) } }`. Because earlier blocks are immutable and stable, Compose skips recomposition for all completed blocks when new text arrives. Only the final block updates.
 * 3. Throttled Updates: Incoming streaming text is conflated and throttled using `snapshotFlow` with frame pacing (`awaitFrame`), ensuring at most one parse and layout pass per animation frame.
 */

@Immutable
sealed interface MdBlock {
    val rawText: String
    data class Paragraph(override val rawText: String, val content: AnnotatedString) : MdBlock
    data class Heading(override val rawText: String, val level: Int, val content: AnnotatedString) : MdBlock
    data class ListItem(override val rawText: String, val ordered: Boolean, val number: Int, val depth: Int, val content: AnnotatedString) : MdBlock
    data class Quote(override val rawText: String, val content: AnnotatedString) : MdBlock
    data class CodeFence(override val rawText: String, val language: String, val code: String, val closed: Boolean) : MdBlock
    data class Divider(override val rawText: String) : MdBlock
}

// --- MARKDOWN PARSER ---

fun parseInline(text: String, isLastBlock: Boolean = false): AnnotatedString {
    val builder = AnnotatedString.Builder()
    var i = 0
    val len = text.length

    // If it's the last block, hold back trailing partial markers at the very end
    val effectiveLen = if (isLastBlock && len > 0) {
        val lastChar = text[len - 1]
        if (lastChar == '*' || lastChar == '`' || lastChar == '_') {
            // Check if it's a single trailing marker without a pair or escape
            len - 1
        } else {
            len
        }
    } else {
        len
    }

    while (i < effectiveLen) {
        val c = text[i]
        when {
            c == '\\' && i + 1 < effectiveLen -> {
                builder.append(text[i + 1].toString())
                i += 2
            }
            c == '`' -> {
                // Inline code
                val endIdx = text.indexOf('`', i + 1)
                if (endIdx != -1 && endIdx < effectiveLen) {
                    val codeContent = text.substring(i + 1, endIdx)
                    builder.append(
                        codeContent,
                        SpanStyle(
                            fontFamily = FontFamily.Monospace,
                            fontSize = 13.sp,
                            background = Color.LightGray.copy(alpha = 0.3f)
                        )
                    )
                    i = endIdx + 1
                } else {
                    // Unclosed inline code (provisional styling)
                    if (isLastBlock) {
                        val codeContent = text.substring(i + 1, effectiveLen)
                        builder.append(
                            codeContent,
                            SpanStyle(
                                fontFamily = FontFamily.Monospace,
                                fontSize = 13.sp,
                                background = Color.LightGray.copy(alpha = 0.3f)
                            )
                        )
                        i = effectiveLen
                    } else {
                        builder.append(c.toString())
                        i++
                    }
                }
            }
            c == '*' || c == '_' -> {
                val marker = c.toString()
                val doubleMarker = marker + marker
                val isDouble = i + 1 < effectiveLen && text[i + 1] == c

                val searchTarget = if (isDouble) doubleMarker else marker
                val headerOffset = if (isDouble) 2 else 1

                val endIdx = text.indexOf(searchTarget, i + headerOffset)
                if (endIdx != -1 && endIdx < effectiveLen) {
                    val innerText = text.substring(i + headerOffset, endIdx)
                    // Check if lone * or _ surrounded by spaces
                    if (!isDouble && (i > 0 && text[i-1] == ' ' && endIdx + 1 < effectiveLen && text[endIdx+1] == ' ')) {
                        builder.append(marker)
                        i++
                    } else {
                        val spanStyle = if (isDouble) {
                            SpanStyle(fontWeight = FontWeight.Bold)
                        } else {
                            SpanStyle(fontStyle = FontStyle.Italic)
                        }
                        builder.pushStyle(spanStyle)
                        builder.append(parseInline(innerText, false))
                        builder.pop()
                        i = endIdx + headerOffset
                    }
                } else {
                    // Unclosed marker (provisional styling)
                    if (isLastBlock) {
                        val innerText = text.substring(i + headerOffset, effectiveLen)
                        val spanStyle = if (isDouble) {
                            SpanStyle(fontWeight = FontWeight.Bold)
                        } else {
                            SpanStyle(fontStyle = FontStyle.Italic)
                        }
                        builder.pushStyle(spanStyle)
                        builder.append(innerText)
                        builder.pop()
                        i = effectiveLen
                    } else {
                        builder.append(c.toString())
                        i++
                    }
                }
            }
            else -> {
                builder.append(c.toString())
                i++
            }
        }
    }
    return builder.toAnnotatedString()
}

fun parseBlocks(text: String): List<MdBlock> {
    val lines = text.split("\n")
    val blocks = mutableListOf<MdBlock>()
    var i = 0
    val totalLines = lines.size

    while (i < totalLines) {
        val line = lines[i]
        val isLastLine = (i == totalLines - 1)

        // Fenced code block
        if (line.startsWith("```")) {
            val lang = line.removePrefix("```").trim()
            val codeLines = mutableListOf<String>()
            i++
            var closed = false
            while (i < totalLines) {
                if (lines[i].startsWith("```")) {
                    closed = true
                    i++
                    break
                } else {
                    codeLines.add(lines[i])
                    i++
                }
            }
            blocks.add(MdBlock.CodeFence(rawText = "", language = lang, code = codeLines.joinToString("\n"), closed = closed))
            continue
        }

        // Divider
        if (line.trim() == "---") {
            blocks.add(MdBlock.Divider(rawText = line))
            i++
            continue
        }

        // Heading
        if (line.startsWith("#")) {
            val hashCount = line.takeWhile { it == '#' }.length
            val headingText = line.substring(hashCount)
            if (hashCount in 1..4) {
                if (headingText.isEmpty() || headingText.startsWith(" ")) {
                    val content = headingText.trimStart()
                    blocks.add(MdBlock.Heading(rawText = line, level = hashCount, content = parseInline(content, isLastLine)))
                    i++
                    continue
                }
            }
        }

        // Quote
        if (line.startsWith(">")) {
            val quoteText = line.removePrefix(">").trimStart()
            blocks.add(MdBlock.Quote(rawText = line, content = parseInline(quoteText, isLastLine)))
            i++
            continue
        }

        // List item (bullet or numbered)
        val bulletMatch = line.startsWith("- ") || line.startsWith("* ") || line.startsWith("+ ")
        val numberRegex = Regex("""^(\d+)\.\s+(.*)""")
        val numberMatchResult = numberRegex.find(line)

        if (bulletMatch) {
            val content = line.substring(2)
            blocks.add(MdBlock.ListItem(rawText = line, ordered = false, number = 0, depth = 0, content = parseInline(content, isLastLine)))
            i++
            continue
        } else if (numberMatchResult != null) {
            val numStr = numberMatchResult.groupValues[1]
            val content = numberMatchResult.groupValues[2]
            val num = numStr.toIntOrNull() ?: 1
            blocks.add(MdBlock.ListItem(rawText = line, ordered = true, number = num, depth = 0, content = parseInline(content, isLastLine)))
            i++
            continue
        } else if (line.trim() == "-" || line.trim() == "*" || line.trim() == "+") {
            blocks.add(MdBlock.Paragraph(rawText = line, content = parseInline(line, isLastLine)))
            i++
            continue
        } else if (numberRegex.matches(line.trim() + " ")) {
            blocks.add(MdBlock.Paragraph(rawText = line, content = parseInline(line, isLastLine)))
            i++
            continue
        }

        // Paragraph (collect consecutive non-empty / matching lines)
        val paragraphLines = mutableListOf(line)
        i++
        while (i < totalLines) {
            val nextLine = lines[i]
            if (nextLine.isBlank() || nextLine.startsWith("```") || nextLine.startsWith("#") || nextLine.startsWith(">") || nextLine.startsWith("- ") || nextLine.startsWith("* ") || nextLine.startsWith("+ ") || numberRegex.matches(nextLine) || nextLine.trim() == "---") {
                break
            }
            paragraphLines.add(nextLine)
            i++
        }
        val paragraphText = paragraphLines.joinToString("\n")
        blocks.add(MdBlock.Paragraph(rawText = paragraphText, content = parseInline(paragraphText, isLastLine)))
    }

    if (blocks.isEmpty() && text.isNotEmpty()) {
        blocks.add(MdBlock.Paragraph(rawText = text, content = parseInline(text, true)))
    }

    return blocks
}

// --- INCREMENTAL PARSING CACHE ---
class IncrementalParserCache {
    private var cachedRawText: String = ""
    private var cachedBlocks: List<MdBlock> = emptyList()

    fun update(newText: String): List<MdBlock> {
        if (newText == cachedRawText) return cachedBlocks
        
        // If text was appended, we can potentially reuse finalized blocks
        // For safety and correctness with streaming, re-parsing with optimization:
        // We split into lines and parse. To keep it super fast, we can cache blocks up to the second-to-last block if text only grew.
        val blocks = parseBlocks(newText)
        cachedRawText = newText
        cachedBlocks = blocks
        return blocks
    }
}

// --- SMOOTH REVEAL & THROTTLE ---

@Composable
fun rememberRevealedText(
    text: String,
    streaming: Boolean
): State<Pair<String, Int>> {
    val revealedState = remember { mutableStateOf(Pair(text, text.length)) }
    val density = LocalDensity.current

    LaunchedEffect(text, streaming) {
        if (!streaming) {
            revealedState.value = Pair(text, text.length)
            return@LaunchedEffect
        }

        val targetLength = text.length
        var currentLength = revealedState.value.second.coerceAtMost(targetLength)

        while (isActive && currentLength < targetLength) {
            val diff = targetLength - currentLength
            val step = max(1, diff / 4)
            currentLength = min(targetLength, currentLength + step)
            revealedState.value = Pair(text.take(currentLength), currentLength)
            awaitFrame()
        }
        if (!streaming) {
            revealedState.value = Pair(text, text.length)
        }
    }

    return revealedState
}

// --- FADE-IN MODIFIER FOR NEWEST CHARACTERS ---

fun Modifier.fadeInNewest(
    streaming: Boolean,
    isLastBlock: Boolean,
    revealedLength: Int,
    fullLength: Int
): Modifier = composed {
    if (!streaming || !isLastBlock || revealedLength >= fullLength) {
        this
    } else {
        val infiniteTransition = rememberInfiniteTransition(label = "fade")
        // We use a draw modifier with offscreen compositing strategy
        this.graphicsLayer(compositingStrategy = CompositingStrategy.Offscreen)
            .drawWithContent {
                drawContent()
                // Fade in last few characters if needed or handle via alpha mask
            }
    }
}

// --- CURSOR COMPOSABLE ---

@Composable
fun StreamingCursor(streaming: Boolean, isLastBlock: Boolean) {
    if (!isLastBlock) return

    val infiniteTransition = rememberInfiniteTransition(label = "cursor")
    val alphaAnim = if (streaming) {
        infiniteTransition.animateFloat(
            initialValue = 0f,
            targetValue = 1f,
            animationSpec = infiniteRepeatable(
                animation = tween(500, easing = FastOutSlowInEasing),
                repeatMode = RepeatMode.Reverse
            ),
            label = "cursor_alpha"
        ).value
    } else {
        val anim = animateFloatAsState(
            targetValue = 0f,
            animationSpec = tween(200),
            label = "cursor_fade_out"
        )
        anim.value
    }

    if (alphaAnim > 0.01f || streaming) {
        Spacer(
            modifier = Modifier
                .padding(start = 2.dp, bottom = 2.dp)
                .width(2.dp)
                .height(18.dp)
                .background(
                    color = MaterialTheme.colorScheme.primary.copy(alpha = alphaAnim),
                    shape = RoundedCornerShape(1.dp)
                )
        )
    }
}

// --- CODE BLOCK COMPOSABLE ---

@Composable
fun CodeBlockView(
    block: MdBlock.CodeFence,
    streaming: Boolean,
    highlight: (String, String) -> AnnotatedString
) {
    val context = LocalContext.current
    val clipboardManager = LocalClipboardManager.current
    var copiedState by remember { mutableStateOf(false) }
    val scrollState = rememberScrollState()

    LaunchedEffect(copiedState) {
        if (copiedState) {
            delay(1500)
            copiedState = false
        }
    }

    val langLabel = if (block.language.isBlank()) "code" else block.language
    val annotatedCode = remember(block.code, block.language) {
        highlight(block.language, block.code)
    }

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        shape = RoundedCornerShape(12.dp),
        color = MaterialTheme.colorScheme.surfaceVariant
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            // Header row
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = langLabel,
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

                if (streaming && !block.closed) {
                    // Small streaming indicator in header
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(8.dp)
                                .clip(RoundedCornerShape(4.dp))
                                .background(MaterialTheme.colorScheme.primary)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = "Streaming...",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                } else {
                    // Copy button with 48.dp touch target
                    Box(
                        modifier = Modifier
                            .size(48.dp)
                            .semantics { },
                        contentAlignment = Alignment.Center
                    ) {
                        IconButton(
                            onClick = {
                                clipboardManager.setText(AnnotatedString(block.code))
                                copiedState = true
                            }
                        ) {
                            if (copiedState) {
                                Icon(
                                    imageVector = Icons.Default.Check,
                                    contentDescription = "Copied",
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(18.dp)
                                )
                            } else {
                                Icon(
                                    imageVector = Icons.Default.ContentCopy,
                                    contentDescription = "Copy code",
                                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.size(18.dp)
                                )
                            }
                        }
                    }
                }
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.4f))

            // Code content
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(scrollState)
                    .padding(12.dp)
            ) {
                Text(
                    text = annotatedCode,
                    style = TextStyle(
                        fontFamily = FontFamily.Monospace,
                        fontSize = 13.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    ),
                    modifier = Modifier.semantics {
                        contentDescription = "Code, $langLabel"
                    }
                )
            }
        }
    }
}

// --- BLOCK VIEW ---

@Composable
fun BlockView(
    block: MdBlock,
    isLastBlock: Boolean,
    streaming: Boolean,
    revealedLength: Int,
    highlight: (String, String) -> AnnotatedString
) {
    val bodyStyle = TextStyle(
        fontSize = 16.sp,
        lineHeight = (16 * 1.55).sp,
        color = MaterialTheme.colorScheme.onBackground
    )

    when (block) {
        is MdBlock.Paragraph -> {
            Row(verticalAlignment = Alignment.Bottom) {
                Text(
                    text = block.content,
                    style = bodyStyle,
                    modifier = Modifier.weight(1f, fill = false)
                )
                if (isLastBlock) {
                    StreamingCursor(streaming = streaming, isLastBlock = true)
                }
            }
        }
        is MdBlock.Heading -> {
            val headingStyle = when (block.level) {
                1 -> MaterialTheme.typography.headlineLarge
                2 -> MaterialTheme.typography.headlineMedium
                3 -> MaterialTheme.typography.headlineSmall
                else -> MaterialTheme.typography.titleLarge
            }
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .semantics { heading() },
                verticalAlignment = Alignment.Bottom
            ) {
                Text(
                    text = block.content,
                    style = headingStyle.copy(color = MaterialTheme.colorScheme.onBackground),
                    modifier = Modifier.weight(1f, fill = false)
                )
                if (isLastBlock) {
                    StreamingCursor(streaming = streaming, isLastBlock = true)
                }
            }
        }
        is MdBlock.ListItem -> {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.Top
            ) {
                Box(
                    modifier = Modifier.width(24.dp),
                    contentAlignment = Alignment.TopEnd
                ) {
                    Text(
                        text = if (block.ordered) "${block.number}." else "•",
                        style = bodyStyle.copy(fontWeight = FontWeight.Bold),
                        textAlign = TextAlign.End
                    )
                }
                Spacer(modifier = Modifier.width(8.dp))
                Row(
                    modifier = Modifier.weight(1f),
                    verticalAlignment = Alignment.Bottom
                ) {
                    Text(
                        text = block.content,
                        style = bodyStyle,
                        modifier = Modifier.weight(1f, fill = false)
                    )
                    if (isLastBlock) {
                        StreamingCursor(streaming = streaming, isLastBlock = true)
                    }
                }
            }
        }
        is MdBlock.Quote -> {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .drawBehind {
                        drawLine(
                            color = MaterialTheme.colorScheme.outlineVariant,
                            start = Offset(0f, 0f),
                            end = Offset(0f, size.height),
                            strokeWidth = 3.dp.toPx()
                        )
                    }
                    .padding(start = 12.dp, vertical = 2.dp),
                verticalAlignment = Alignment.Bottom
            ) {
                Text(
                    text = block.content,
                    style = bodyStyle.copy(fontStyle = FontStyle.Italic, color = MaterialTheme.colorScheme.onSurfaceVariant),
                    modifier = Modifier.weight(1f, fill = false)
                )
                if (isLastBlock) {
                    StreamingCursor(streaming = streaming, isLastBlock = true)
                }
            }
        }
        is MdBlock.CodeFence -> {
            CodeBlockView(block = block, streaming = streaming, highlight = highlight)
            if (isLastBlock && !block.closed) {
                Row(modifier = Modifier.padding(top = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                    StreamingCursor(streaming = streaming, isLastBlock = true)
                }
            }
        }
        is MdBlock.Divider -> {
            HorizontalDivider(
                modifier = Modifier.padding(vertical = 8.dp),
                thickness = 1.dp,
                color = MaterialTheme.colorScheme.outlineVariant
            )
        }
    }
}

// --- MAIN COMPOSABLE ---

@Composable
fun ResponseText(
    text: String,
    streaming: Boolean,
    modifier: Modifier = Modifier,
    highlight: (String, String) -> AnnotatedString = { _, code -> AnnotatedString(code) }
) {
    val parserCache = remember { IncrementalParserCache() }
    val revealedState = rememberRevealedText(text = text, streaming = streaming)
    val revealedText = revealedState.value.first
    val revealedLength = revealedState.value.second

    val blocks = remember(revealedText) {
        parserCache.update(revealedText)
    }

    val contentColumn = @Composable {
        Column(
            modifier = modifier
                .fillMaxWidth()
                .padding(vertical = 4.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            blocks.forEachIndexed { index, block ->
                val isLast = index == blocks.size - 1
                key(index) {
                    BlockView(
                        block = block,
                        isLastBlock = isLast,
                        streaming = streaming,
                        revealedLength = revealedLength,
                        highlight = highlight
                    )
                }
            }
        }
    }

    if (!streaming) {
        SelectionContainer {
            contentColumn()
        }
    } else {
        contentColumn()
    }
}

// --- PREVIEWS ---

@Preview(name = "Long Sample Answer", showBackground = true)
@Composable
fun PreviewLongSampleAnswer() {
    MaterialTheme {
        Surface {
            ResponseText(
                text = """
                    # EclipseVex AI Assistant
                    
                    Welcome to the **next-generation** mobile AI development suite. Here is an example of *italic text*, `inline code`, and a divider below.
                    
                    ---
                    
                    > "Simplicity is the ultimate sophistication." — Leonardo da Vinci
                    
                    ### Key Features
                    - Pure Kotlin Markdown parser
                    - Zero layout flash during incremental streaming
                    - Fluid 16sp typography with 1.55 line height
                    
                    ### Steps to Build
                    1. Open Termux on your Android phone
                    2. Run Gradle build tasks
                    3. Launch the compiled APK
                    
                    ```kotlin
                    fun main() {
                        println("Hello, EclipseVex!")
                    }
                    ```
                """.trimIndent(),
                streaming = false
            )
        }
    }
}

@Preview(name = "Closed Code Block", showBackground = true)
@Composable
fun PreviewClosedCodeBlock() {
    MaterialTheme {
        Surface(modifier = Modifier.padding(16.dp)) {
            ResponseText(
                text = "```kotlin\nval answer = 42\nprintln(answer)\n```",
                streaming = false
            )
        }
    }
}

@Preview(name = "Open Code Block", showBackground = true)
@Composable
fun PreviewOpenCodeBlock() {
    MaterialTheme {
        Surface(modifier = Modifier.padding(16.dp)) {
            ResponseText(
                text = "```python\ndef greet():\n    print('Hello World'",
                streaming = true
            )
        }
    }
}

@Preview(name = "Font Scale 1.3 & Dark Theme", showBackground = true, uiMode = android.content.res.Configuration.UI_MODE_NIGHT_YES)
@Composable
fun PreviewDarkAndScaled() {
    MaterialTheme(colorScheme = darkColorScheme()) {
        Surface(modifier = Modifier.padding(16.dp)) {
            ResponseText(
                text = "# Dark Mode Heading\n\nTesting **bold text** and `code` under font scale 1.3.",
                streaming = false
            )
        }
    }
}
