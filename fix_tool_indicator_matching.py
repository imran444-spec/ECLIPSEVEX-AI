from pathlib import Path
import shutil
import sys

path = Path("android/app/src/main/java/com/eclipsevex/ai/MainActivity.kt")
source = path.read_text()

# Remove the stale check that references normalizedPhase before declaration.
bad = '''    if (normalizedPhase.isBlank()) {
        return@withContext
    }

    // Tool IDs are unique. Workflow activities retain their existing phases.
    val normalizedPhase = if (tool != null) "tool:$tool" else categoryPhase
'''

good = '''    // Tool IDs are unique. Workflow activities retain their existing phases.
    val normalizedPhase = if (tool != null) "tool:$tool" else categoryPhase
'''

if bad not in source:
    sys.exit("STOP: Expected stale check not found; no changes made.")

updated = source.replace(bad, good, 1)

# Keep the dedicated event handlers consistent with the activity handler.
start_marker = '"tool_call_start" -> {'
end_marker = '"tool_call_end" -> {'
activity_marker = '"activity" -> {'

start = updated.find(start_marker)
end = updated.find(end_marker, start)
activity = updated.find(activity_marker, end)

if min(start, end, activity) < 0:
    sys.exit("STOP: Could not locate dedicated tool handlers.")

start_block = updated[start:end]
end_block = updated[end:activity]

if "processId = normalizedPhase" not in start_block:
    sys.exit("STOP: Unexpected tool_call_start handler.")

if "processId == normalizedPhase" not in end_block:
    sys.exit("STOP: Unexpected tool_call_end handler.")

# A dedicated start gets a unique ID for the actual tool.
start_block = start_block.replace(
    'val normalizedPhase = when (tool) {',
    'val categoryPhase = when (tool) {',
    1
)

anchor = '''    val title = event.optString("status")
'''
if anchor not in start_block:
    sys.exit("STOP: Could not locate start-handler title.")

start_block = start_block.replace(
    anchor,
    '''    val normalizedPhase = if (tool != null) "tool:$tool" else categoryPhase

    val title = event.optString("status")
''',
    1
)

# Completion removes only the exact matching tool ID.
end_block = end_block.replace(
    'val normalizedPhase = when (tool) {',
    'val categoryPhase = when (tool) {',
    1
)

old_remove = '''    // Do not clear a different tool's live indicator.
    // The backend currently supplies no unique call ID, so tool-name
    // matching is the strongest safe match available here.
    messages.removeAll {
        it.role == "process" && it.processId == normalizedPhase
    }
'''

new_remove = '''    // Clear only the exact tool indicator; don't remove another tool.
    if (tool != null) {
        val matchingId = "tool:$tool"
        messages.removeAll {
            it.role == "process" && it.processId == matchingId
        }
    }
'''

if old_remove not in end_block:
    sys.exit("STOP: Expected tool_call_end cleanup block not found.")

end_block = end_block.replace(old_remove, new_remove, 1)

updated = updated[:start] + start_block + end_block + updated[activity:]

backup = path.with_name(path.name + ".before-tool-indicator-fix.bak")
if not backup.exists():
    shutil.copy2(path, backup)

path.write_text(updated)
print("Corrective patch applied.")
print(f"Backup: {backup}")
