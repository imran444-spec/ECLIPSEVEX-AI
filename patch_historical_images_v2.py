from pathlib import Path
from datetime import datetime
import shutil
import sys

root = Path.home() / "ECLIPSEVEX-AI"
target = root / "android/app/src/main/java/com/eclipsevex/ai/MainActivity.kt"

if not target.is_file():
    sys.exit(f"ERROR: Kotlin file not found: {target}")

original = target.read_text(encoding="utf-8")
updated = original

def replace_once(old, new, label):
    global updated
    count = updated.count(old)
    if count != 1:
        sys.exit(
            f"STOPPED: {label}: expected one match, found {count}. "
            "MainActivity.kt was not changed."
        )
    updated = updated.replace(old, new, 1)
    print(f"Verified: {label}")

# 1. Historical image data model.
replace_once(
    "private data class ChatMessage(\n",
    """private data class EclipseHistoricalImage(
    val title: String,
    val thumbnailUrl: String,
    val sourceUrl: String,
    val artist: String = "",
    val license: String = "",
    val attribution: String = "",
    val credit: String = ""
)

private data class ChatMessage(
""",
    "historical image model"
)

# 2. Add historical images to ChatMessage.
replace_once(
    "    val imagePrompt: String? = null,\n"
    "    val processId: String? = null,",
    "    val imagePrompt: String? = null,\n"
    "    val historicalImages: List<EclipseHistoricalImage> = emptyList(),\n"
    "    val processId: String? = null,",
    "ChatMessage historical image list"
)

# 3. Add authenticated search helpers.
helpers = r'''
private fun eclipseRequestsHistoricalImages(message: String): Boolean {
    val q = message.lowercase()

    val wantsImages = listOf(
        "with image", "with images", "with picture", "with pictures",
        "with photo", "with photos", "show image", "show images",
        "show me image", "show me images", "show picture",
        "show me picture", "show photo", "include image",
        "include images", "include picture", "include pictures",
        "include photo", "include photos", "images of",
        "pictures of", "photos of", "image references",
        "visual references"
    ).any { q.contains(it) }

    val historicalTopic = listOf(
        "history", "historical", "construction", "built",
        "ancient", "monument", "architecture", "archaeology",
        "taj mahal", "pyramid", "colosseum", "great wall",
        "historical figure", "historical event",
        "old photograph", "old painting"
    ).any { q.contains(it) }

    return wantsImages && historicalTopic
}

private fun eclipseHistoricalImageQuery(message: String): String {
    return message
        .replace(
            Regex(
                """(?i)\b(tell me about|show me|with images?|with pictures?|with photos?|include images?|include pictures?|include photos?)\b"""
            ),
            " "
        )
        .replace(Regex("""\s+"""), " ")
        .trim()
        .take(300)
}

private fun searchEclipseHistoricalImages(
    token: String?,
    query: String,
    limit: Int = 6
): List<EclipseHistoricalImage> {
    val response = authorizedPost(
        token,
        "/api/research/images",
        JSONObject().put("query", query).put("limit", limit)
    )

    val array = response.optJSONArray("images") ?: return emptyList()
    val results = mutableListOf<EclipseHistoricalImage>()

    for (i in 0 until array.length()) {
        val item = array.optJSONObject(i) ?: continue
        val thumbnail = item.optString("thumbnailUrl").trim()
        val source = item.optString("sourceUrl").trim()

        if (
            !(thumbnail.startsWith("https://") ||
              thumbnail.startsWith("http://"))
        ) continue

        if (
            !(source.startsWith("https://") ||
              source.startsWith("http://"))
        ) continue

        results.add(
            EclipseHistoricalImage(
                title = item.optString("title", "Historical image"),
                thumbnailUrl = thumbnail,
                sourceUrl = source,
                artist = item.optString("artist"),
                license = item.optString("license"),
                attribution = item.optString("attribution"),
                credit = item.optString("credit")
            )
        )
    }

    return results
}

'''

replace_once(
    "private fun authorizedPost(\n",
    helpers + "private fun authorizedPost(\n",
    "authenticated historical image search helpers"
)

# 4. Insert the lookup only after the complete finalResponse expression.
answer_anchor = (
    "                                val finalResponse =\n"
    "                                    if (workspaceArtifact != null) {\n"
    "                                        result.response\n"
    "                                    } else if (generatedArtifact != null) {\n"
    '                                        "Your file is ready."\n'
    "                                    } else {\n"
    "                                        result.response\n"
    "                                    }\n"
)

lookup = '''                                val historicalImages =
                                    if (
                                        !imageRequest &&
                                        filesToSend.isEmpty() &&
                                        eclipseRequestsHistoricalImages(messageText)
                                    ) {
                                        try {
                                            withContext(Dispatchers.IO) {
                                                searchEclipseHistoricalImages(
                                                    token,
                                                    eclipseHistoricalImageQuery(messageText),
                                                    6
                                                )
                                            }
                                        } catch (e: Exception) {
                                            android.util.Log.w(
                                                "ECLIPSEVEX_HISTORY_IMAGES",
                                                "Image lookup failed: ${e.javaClass.simpleName}"
                                            )
                                            emptyList()
                                        }
                                    } else {
                                        emptyList()
                                    }

'''

replace_once(
    answer_anchor,
    answer_anchor + lookup,
    "post-answer image lookup"
)

# 5. Update the existing streaming assistant message.
# 5. Distinguish the existing assistant update from the fallback constructor.
replace_once(
    "                                                generatedFiles = workspaceArtifacts\n"
    "                                            )\n"
    "                                    } else if (finalResponse.isNotBlank()) {",
    "                                                generatedFiles = workspaceArtifacts,\n"
    "                                                historicalImages = historicalImages\n"
    "                                            )\n"
    "                                    } else if (finalResponse.isNotBlank()) {",
    "existing assistant message update"
)

# 6. Attach images to the fallback assistant constructor.
replace_once(
    "                                                generatedFiles = workspaceArtifacts\n"
    "                                            )\n"
    "                                        )\n"
    "                                    }",
    "                                                generatedFiles = workspaceArtifacts,\n"
    "                                                historicalImages = historicalImages\n"
    "                                            )\n"
    "                                        )\n"
    "                                    }",
    "fallback assistant message"
)

# 7. Render image cards directly after the answer.
ui_anchor = (
    "        message.generatedFiles.forEach { file ->\n"
    "            EclipseArtifactCard("
)

ui_replacement = '''        message.historicalImages.forEach { historicalImage ->
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text(
                    text = historicalImage.title,
                    color = EclipseText,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold
                )

                EclipseGeneratedImage(
                    imageData = historicalImage.thumbnailUrl,
                    onOpen = {
                        try {
                            context.startActivity(
                                Intent(
                                    Intent.ACTION_VIEW,
                                    Uri.parse(historicalImage.sourceUrl)
                                )
                            )
                        } catch (e: Exception) {
                            android.util.Log.w(
                                "ECLIPSEVEX_HISTORY_IMAGES",
                                "Unable to open image source"
                            )
                        }
                    }
                )

                val creditText = listOf(
                    historicalImage.artist,
                    historicalImage.attribution,
                    historicalImage.credit
                ).filter { it.isNotBlank() }
                    .distinct()
                    .joinToString(" · ")

                if (creditText.isNotBlank()) {
                    Text(
                        text = creditText,
                        color = EclipseMuted,
                        fontSize = 12.sp
                    )
                }

                if (historicalImage.license.isNotBlank()) {
                    Text(
                        text = "Licence: ${historicalImage.license}",
                        color = EclipseMuted,
                        fontSize = 12.sp
                    )
                }

                Text(
                    text = "Open original source ↗",
                    color = EclipsePurple,
                    fontSize = 13.sp,
                    modifier = Modifier.clickable {
                        try {
                            context.startActivity(
                                Intent(
                                    Intent.ACTION_VIEW,
                                    Uri.parse(historicalImage.sourceUrl)
                                )
                            )
                        } catch (e: Exception) {
                            android.util.Log.w(
                                "ECLIPSEVEX_HISTORY_IMAGES",
                                "Unable to open image source"
                            )
                        }
                    }
                )
            }
        }

        message.generatedFiles.forEach { file ->
            EclipseArtifactCard('''

replace_once(
    ui_anchor,
    ui_replacement,
    "inline historical image cards"
)

# Only write after all seven patch operations have passed.
if updated == original:
    sys.exit("STOPPED: No changes produced.")

backup = target.with_name(
    target.name + ".before-historical-chat-"
    + datetime.now().strftime("%Y%m%d-%H%M%S") + ".bak"
)

shutil.copy2(target, backup)
target.write_text(updated, encoding="utf-8")

print()
print("PATCH APPLIED SUCCESSFULLY")
print(f"Backup: {backup}")
print(f"Modified: {target}")
print("Existing tool activity handlers were not edited.")
