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
            f"STOPPED: {label}: expected exactly one match, found {count}. "
            "No Kotlin changes were written."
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

# 2. Store images on the existing assistant message.
replace_once(
    "    val imagePrompt: String? = null,\n"
    "    val processId: String? = null,",
    "    val imagePrompt: String? = null,\n"
    "    val historicalImages: List<EclipseHistoricalImage> = emptyList(),\n"
    "    val processId: String? = null,",
    "ChatMessage image list"
)

# 3. Detect explicit image requests about historical topics.
helpers = r'''
private fun eclipseRequestsHistoricalImages(message: String): Boolean {
    val q = message.lowercase()

    val wantsImages = listOf(
        "with image", "with picture", "with photo",
        "show image", "show me image",
        "show picture", "show me picture", "show photo",
        "include image", "include picture", "include photo",
        "images of", "pictures of", "photos of",
        "image references", "visual references"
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
    "authenticated historical image search helper"
)

# 4. Fetch images after the existing answer finishes.
replace_once(
    "                                if (imageRequest && filesToSend.isEmpty()) {",
    """                                val historicalImages =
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

                                if (imageRequest && filesToSend.isEmpty()) {""",
    "post-answer image lookup"
)

# 5. Attach images to the existing streaming assistant message.
replace_once(
    "                                                generatedFiles = workspaceArtifacts\n"
    "                                            )",
    "                                                generatedFiles = workspaceArtifacts,\n"
    "                                                historicalImages = historicalImages\n"
    "                                            )",
    "existing assistant message update"
)

# 6. Attach images in the fallback message constructor.
replace_once(
    "                                                    generatedFiles = workspaceArtifacts\n"
    "                                            )",
    "                                                    generatedFiles = workspaceArtifacts,\n"
    "                                                historicalImages = historicalImages\n"
    "                                            )",
    "fallback assistant message"
)

# 7. Display images after the answer and before generated-file cards.
replace_once(
    "        message.generatedFiles.forEach { file ->\n"
    "            EclipseArtifactCard(",
    """        message.historicalImages.forEach { historicalImage ->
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
                                "Unable to open source"
                            )
                        }
                    }
                )

                val creditText = listOf(
                    historicalImage.artist,
                    historicalImage.attribution,
                    historicalImage.credit
                )
                    .filter { it.isNotBlank() }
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
                                "Unable to open source"
                            )
                        }
                    }
                )
            }
        }

        message.generatedFiles.forEach { file ->
            EclipseArtifactCard(""",
    "inline historical image cards"
)

if updated == original:
    sys.exit("STOPPED: No changes produced.")

backup = target.with_name(
    target.name + ".before-historical-chat-" +
    datetime.now().strftime("%Y%m%d-%H%M%S") + ".bak"
)

shutil.copy2(target, backup)
target.write_text(updated, encoding="utf-8")

print()
print("PATCH APPLIED SUCCESSFULLY")
print(f"Backup: {backup}")
print(f"Modified: {target}")
print("Streaming callbacks and tool activity handlers were not edited.")
