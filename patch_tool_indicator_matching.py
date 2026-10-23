from pathlib import Path
import re
import shutil
import sys

path = Path("android/app/src/main/java/com/eclipsevex/ai/MainActivity.kt")
source = path.read_text()

activity_marker = '"activity" -> {'
result_marker = '"tool_result" -> {'

# Locate the activity handler belonging to the all-tool status patch.
marker = "ECLIPSEVEX_ALL_TOOL_STATUS_V1"
marker_pos = source.find(marker)

if marker_pos < 0:
    sys.exit("STOP: Expected all-tool status marker was not found.")

activity_start = source.rfind(activity_marker, 0, marker_pos)
result_start = source.find(result_marker, marker_pos)

if activity_start < 0 or result_start < 0:
    sys.exit("STOP: Could not locate the expected activity/result handlers.")

activity_block = source[activity_start:result_start]

if 'processId = normalizedPhase' not in activity_block:
    sys.exit("STOP: Activity handler differs from the expected version.")

# Preserve established workflow phases. Give each real tool its own ID,
# even when its visual status belongs to a common category.
activity_block = activity_block.replace(
    'val normalizedPhase = when {',
    '''val categoryPhase = when {''',
    1
)

old_title_start = activity_block.find('    val title = when (normalizedPhase) {')
if old_title_start < 0:
    sys.exit("STOP: Expected activity title mapping was not found.")

old_add_start = activity_block.find('    // Keep exactly one live process indicator.', old_title_start)
if old_add_start < 0:
    sys.exit("STOP: Expected process-indicator insertion point was not found.")

replacement = '''    // Tool IDs are unique. Workflow activities retain their existing phases.
    val normalizedPhase = if (tool != null) "tool:$tool" else categoryPhase

    if (normalizedPhase.isBlank()) {
        return@withContext
    }

    val title = when {
        statusText != null -> statusText
        categoryPhase == "thinking" -> "Thinking…"
        categoryPhase == "reading_attachment" -> "Reading file…"
        categoryPhase == "reading" -> "Reading files…"
        categoryPhase == "writing" -> "Writing files…"
        categoryPhase == "running" -> "Running code…"
        categoryPhase == "research" -> "Researching…"
        categoryPhase == "generating" -> "Generating…"
        categoryPhase == "creating_file" -> "Creating file…"
        categoryPhase == "analyzing_image" -> "Analyzing your image…"
        categoryPhase == "analyzing_video" -> "Analyzing your video…"
        categoryPhase == "verification" -> "Verifying the result…"
        else -> tool?.let { "Working with $it…" } ?: phase
    }

    // Keep exactly one live process indicator.
    messages.removeAll { it.role == "process" }
    messages.add(
        ChatMessage(
            role = "process",
            text = title,
            processId = normalizedPhase,
            processStatus = "running"
        )
    )
}
'''

activity_block = activity_block[:old_title_start] + replacement

# Replace only the tool_result handler, leaving content and artifact code intact.
result_end = source.find('"content" -> {', result_start)
if result_end < 0:
    sys.exit("STOP: Could not find content handler after tool_result.")

old_result = source[result_start:result_end]

if 'val tool =' not in old_result or 'messages.removeAll' not in old_result:
    sys.exit("STOP: tool_result handler differs from the expected version.")

new_result = '''"tool_result" -> {
    val tool = event.optString("tool").takeIf { it.isNotBlank() }

    /*
     * Only clear an indicator when its ID exactly identifies this tool.
     * This avoids clearing a newer activity with a shared category ID.
     */
    if (tool != null) {
        val matchingId = "tool:$tool"
        messages.removeAll {
            it.role == "process" && it.processId == matchingId
        }
    }
}
'''

updated = source[:activity_start] + activity_block + new_result + source[result_end:]

if updated == source:
    sys.exit("STOP: No changes produced.")

backup = path.with_name(path.name + ".before-tool-indicator-matching.bak")
if not backup.exists():
    shutil.copy2(path, backup)

path.write_text(updated)
print("Patched Android tool indicator matching.")
print(f"Backup: {backup}")
print("Activity handler: unique tool IDs; tool_result: exact-match clearing.")
