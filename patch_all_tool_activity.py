from pathlib import Path

path = Path("android/app/src/main/java/com/eclipsevex/ai/MainActivity.kt")
source = path.read_text()

start_marker = '"activity" -> {'
end_marker = '"tool_result" -> {'

# The activity handler after the dedicated tool_call_start/tool_call_end
# handlers is the target. Do not modify the earlier project-agent handler.
start = source.find(start_marker, source.find("ECLIPSEVEX_ALL_TOOL_STATUS_V1"))
if start < 0:
    raise SystemExit("ERROR: Target activity handler not found; no changes made.")

end = source.find(end_marker, start)
if end < 0:
    raise SystemExit("ERROR: Tool-result handler boundary not found; no changes made.")

old_block = source[start:end]

if 'normalizedPhase' not in old_block or 'messages.removeAll' not in old_block:
    raise SystemExit("ERROR: Target handler differs from expected structure; no changes made.")

new_block = r''' "activity" -> {
    val phase = event.optString("phase", "agent")
    val tool = event.optString("tool").takeIf { it.isNotBlank() }
    val statusText = event.optString("status").takeIf { it.isNotBlank() }

    /*
     * Preserve established workflow phases. For generic tool activities,
     * use the actual tool name so different tools do not share process IDs.
     */
    val normalizedPhase = when {
        phase.equals("thinking", true) -> "thinking"
        phase.equals("reading_attachment", true) -> "reading_attachment"
        phase.equals("reading", true) || tool == "file_read" -> "reading"
        phase.equals("writing", true) || tool == "file_write" -> "writing"
        phase.equals("execution", true) ||
            phase.equals("running", true) ||
            tool in setOf(
                "code_interpreter", "code_interpreter_docker",
                "repl", "shell_exec", "docker_shell_exec"
            ) -> "running"
        phase.equals("research", true) ||
            tool in setOf(
                "web_search", "http_request", "retrieval",
                "scan_chunks", "digest_collect"
            ) -> "research"
        phase.equals("generating", true) ||
            tool in setOf("image_generate", "text_to_speech", "audio_transcribe") ->
            "generating"
        phase.equals("creating_file", true) -> "creating_file"
        phase.equals("analyzing_image", true) -> "analyzing_image"
        phase.equals("analyzing_video", true) -> "analyzing_video"
        phase.equals("verification", true) -> "verification"
        phase.equals("tool", true) && tool != null -> "tool:$tool"
        phase.equals("completed", true) || phase.equals("planning", true) -> ""
        else -> phase.trim().lowercase().replace(Regex("\\s+"), "_")
    }

    if (normalizedPhase.isBlank()) {
        return@withContext
    }

    val title = when (normalizedPhase) {
        "thinking" -> statusText ?: "Thinking…"
        "reading_attachment" -> statusText ?: "Reading file…"
        "reading" -> statusText ?: "Reading files…"
        "writing" -> statusText ?: "Writing files…"
        "running" -> statusText ?: "Running code…"
        "research" -> statusText ?: "Researching…"
        "generating" -> statusText ?: "Generating…"
        "creating_file" -> statusText ?: "Creating file…"
        "analyzing_image" -> statusText ?: "Analyzing your image…"
        "analyzing_video" -> statusText ?: "Analyzing your video…"
        "verification" -> statusText ?: "Verifying the result…"
        else -> statusText ?: tool?.let { "Working with $it…" } ?: phase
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

path.write_text(source[:start] + new_block + source[end:])
print("Patched the target Android activity handler.")
print("Existing indicator UI, timer, and earlier project-agent handler were retained.")
