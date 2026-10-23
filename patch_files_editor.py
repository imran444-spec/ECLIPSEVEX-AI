from pathlib import Path

p = Path("android/app/src/main/java/com/eclipsevex/ai/MainActivity.kt")
s = p.read_text()

# 1. Add an authenticated JSON POST helper.
marker = "private fun authorizedDelete(\n"
if "private fun authorizedPost(" not in s:
    helper = r'''
private fun authorizedPost(
    token: String?,
    path: String,
    payload: JSONObject
): JSONObject {
    if (token.isNullOrBlank()) {
        throw Exception("Session expired. Please sign in again.")
    }

    val connection =
        URL("$API_BASE_URL$path")
            .openConnection() as HttpURLConnection

    try {
        connection.requestMethod = "POST"
        connection.connectTimeout = 15000
        connection.readTimeout = 30000
        connection.doOutput = true

        connection.setRequestProperty(
            "Authorization",
            "Bearer $token"
        )
        connection.setRequestProperty(
            "Accept",
            "application/json"
        )
        connection.setRequestProperty(
            "Content-Type",
            "application/json; charset=utf-8"
        )

        connection.outputStream.use { stream ->
            stream.write(payload.toString().toByteArray(Charsets.UTF_8))
        }

        val code = connection.responseCode
        val stream =
            if (code in 200..299) connection.inputStream
            else connection.errorStream

        val body = stream?.bufferedReader()
            ?.use { it.readText() }
            ?: ""

        val json = try {
            JSONObject(body)
        } catch (_: Exception) {
            JSONObject()
        }

        if (code !in 200..299 || !json.optBoolean("success", false)) {
            throw Exception(json.optString("error", "Save request failed."))
        }

        return json
    } finally {
        connection.disconnect()
    }
}

'''
    if marker not in s:
        raise SystemExit("STOP: Could not find authorizedDelete() insertion point.")
    s = s.replace(marker, helper + marker, 1)

# 2. Add editor state.
marker = '    var previewContent by remember { mutableStateOf<String?>(null) }\n'
replacement = marker + '    var editorContent by remember { mutableStateOf("") }\n    var saving by remember { mutableStateOf(false) }\n'
if "var editorContent by remember" not in s:
    if marker not in s:
        raise SystemExit("STOP: Could not find preview state.")
    s = s.replace(marker, replacement, 1)

# 3. Load the fetched file into the editor.
marker = '                previewContent = result.optString("content", "")\n'
replacement = marker + '                editorContent = result.optString("content", "")\n'
if replacement not in s:
    if marker not in s:
        raise SystemExit("STOP: Could not find successful file-open assignment.")
    s = s.replace(marker, replacement, 1)

# 4. Replace read-only preview with an editable field and verified save.
old = '''        Box(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(max = 240.dp)
                .background(EclipseInput, RoundedCornerShape(10.dp))
                .verticalScroll(rememberScrollState())
                .padding(10.dp)
        ) {
            Text(
                text = previewContent.orEmpty().ifBlank { "(Empty file)" },
                color = EclipseText,
                fontSize = 12.sp
            )
        }
'''
new = '''        if (source == "picoclaw") {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(max = 240.dp)
                    .background(EclipseInput, RoundedCornerShape(10.dp))
                    .verticalScroll(rememberScrollState())
                    .padding(10.dp)
            ) {
                Text(
                    text = previewContent.orEmpty().ifBlank { "(Empty file)" },
                    color = EclipseText,
                    fontSize = 12.sp
                )
            }
        } else {
            OutlinedTextField(
                value = editorContent,
                onValueChange = { editorContent = it },
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 180.dp, max = 420.dp),
                enabled = !saving,
                label = { Text("File contents") },
                placeholder = { Text("Edit this project's file…") },
                minLines = 6,
                maxLines = 20
            )

            Spacer(Modifier.height(8.dp))

            Button(
                onClick = {
                    val pathToSave = previewPath ?: return@Button
                    val selectedId = projectId
                    if (selectedId.isNullOrBlank()) {
                        error = "Select a project first."
                        return@Button
                    }

                    scope.launch {
                        saving = true
                        error = null
                        try {
                            val expectedContent = editorContent
                            val encodedPath =
                                java.net.URLEncoder.encode(pathToSave, "UTF-8")

                            val result = withContext(Dispatchers.IO) {
                                val payload = JSONObject()
                                    .put("path", pathToSave)
                                    .put("content", expectedContent)

                                val saved = authorizedPost(
                                    token,
                                    "/api/projects/$selectedId/file",
                                    payload
                                )

                                if (!saved.optBoolean("verified", false)) {
                                    throw Exception(
                                        "The server did not confirm the saved file."
                                    )
                                }

                                val readBack = authorizedGet(
                                    token,
                                    "/api/projects/$selectedId/file?path=$encodedPath"
                                )
                                val actualContent =
                                    readBack.optString("content", "")

                                if (actualContent != expectedContent) {
                                    throw Exception(
                                        "Verification failed: the file contents differ from the editor."
                                    )
                                }

                                actualContent
                            }

                            previewContent = result
                            Toast.makeText(
                                context,
                                "File saved and verified.",
                                Toast.LENGTH_SHORT
                            ).show()
                        } catch (e: Exception) {
                            error = e.message ?: "Unable to save and verify the file."
                        } finally {
                            saving = false
                        }
                    }
                },
                enabled = !saving && previewPath != null,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(if (saving) "Saving and verifying…" else "Save & Verify")
            }

            Text(
                text = "Success is shown only after the server confirms the write and read-back contents match.",
                color = EclipseMuted,
                fontSize = 11.sp,
                modifier = Modifier.padding(top = 4.dp)
            )
        }
'''
if new not in s:
    if old not in s:
        raise SystemExit("STOP: Could not find the exact read-only preview block; no file written.")
    s = s.replace(old, new, 1)

p.write_text(s)
print("Patched editable ECLIPSEVEX file preview and verified save.")
