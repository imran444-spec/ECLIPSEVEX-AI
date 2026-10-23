from pathlib import Path

p = Path("android/app/src/main/java/com/eclipsevex/ai/MainActivity.kt")
s = p.read_text()

start_marker = '"tool_call_start" -> {'
end_marker = '"activity" -> {'

start = s.find(start_marker)
if start < 0:
    raise SystemExit("ERROR: tool_call_start handler not found.")

end = s.find(end_marker, start)
if end < 0:
    raise SystemExit("ERROR: activity handler boundary not found.")

old = s[start:end]

if 'ECLIPSEVEX_ALL_TOOL_STATUS_V1' in old:
    raise SystemExit("Patch already applied; refusing to duplicate it.")

new = '''"tool_call_start" -> {
    val tool = event.optString("tool").takeIf { it.isNotBlank() }

    val normalizedPhase = when (tool) {
        "file_read", "pdf_extract" -> "reading"
        "file_write", "apply_patch", "git_commit" -> "writing"
        "code_interpreter", "code_interpreter_docker",
        "repl", "shell_exec", "docker_shell_exec" -> "running"
        "web_search", "http_request", "retrieval",
        "scan_chunks", "digest_collect" -> "research"
        "think", "calculator", "llm" -> "thinking"
        "image_generate", "text_to_speech", "audio_transcribe" -> "generating"
        else -> tool ?: "working"
    }

    val title = event.optString("status")
        .takeIf { it.isNotBlank() }
        ?: tool?.let { "Working with $it…" }
        ?: "Working…"

    // ECLIPSEVEX_ALL_TOOL_STATUS_V1:
    // Trust the actual backend event; retain the existing process UI.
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
"tool_call_end" -> {
    val tool = event.optString("tool").takeIf { it.isNotBlank() }

    val normalizedPhase = when (tool) {
        "file_read", "pdf_extract" -> "reading"
        "file_write", "apply_patch", "git_commit" -> "writing"
        "code_interpreter", "code_interpreter_docker",
        "repl", "shell_exec", "docker_shell_exec" -> "running"
        "web_search", "http_request", "retrieval",
        "scan_chunks", "digest_collect" -> "research"
        "think", "calculator", "llm" -> "thinking"
        "image_generate", "text_to_speech", "audio_transcribe" -> "generating"
        else -> tool ?: "working"
    }

    // Do not clear a different tool's live indicator.
    // The backend currently supplies no unique call ID, so tool-name
    // matching is the strongest safe match available here.
    messages.removeAll {
        it.role == "process" && it.processId == normalizedPhase
    }
}
'''

s = s[:start] + new + s[end:]
p.write_text(s)
print("Android tool status handlers patched.")
print("Existing activity handler and UI retained.")
