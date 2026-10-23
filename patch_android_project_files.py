from pathlib import Path

p = Path("android/app/src/main/java/com/eclipsevex/ai/MainActivity.kt")
s = p.read_text()
original = s

old_call = "WorkspaceFilesPanel(token = token)"
new_call = "WorkspaceFilesPanel(token = token, projectId = selectedProjectId)"

old_signature = "private fun WorkspaceFilesPanel(token: String?) {"
new_signature = """private fun WorkspaceFilesPanel(
    token: String?,
    projectId: String?
) {"""

old_list = '''                    } else {
                        "/api/workspace/files?path=$encoded"
                    }'''
new_list = '''                    } else {
                        val id = projectId
                            ?: throw Exception("Select a project first.")
                        "/api/projects/$id/files?path=$encoded"
                    }'''

old_read = '''                    } else {
                        "/api/workspace/file?path=$encoded"
                    }'''
new_read = '''                    } else {
                        val id = projectId
                            ?: throw Exception("Select a project first.")
                        "/api/projects/$id/file?path=$encoded"
                    }'''

old_effect = "LaunchedEffect(source) {"
new_effect = "LaunchedEffect(source, projectId) {"

replacements = [
    (old_call, new_call, "Files panel call"),
    (old_signature, new_signature, "Files panel signature"),
    (old_list, new_list, "Project-specific list route"),
    (old_read, new_read, "Project-specific read route"),
    (old_effect, new_effect, "Project selection refresh"),
]

for old, new, label in replacements:
    count = s.count(old)
    if count != 1:
        raise SystemExit(
            f"STOP: expected one occurrence of {label}, found {count}. No changes written."
        )
    s = s.replace(old, new, 1)

backup = p.with_suffix(".kt.pre-project-files-api")
if not backup.exists():
    backup.write_text(original)

p.write_text(s)
print("Android Files panel now uses the selected project for ECLIPSEVEX files.")
print("Backup:", backup)
