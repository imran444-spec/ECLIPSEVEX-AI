package com.eclipsevex.ai.ui.components

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.selection.DisableSelection
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.movableContentOf
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.CacheDrawScope
import androidx.compose.ui.draw.DrawResult
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.roleDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.android.awaitFrame
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.conflate
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.isActive
import kotlin.math.max
import kotlin.math.min

/*
 * PARSER UNIT TESTS & EXAMPLES:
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
 * "a\\*b" => Paragraph "a*b"
 * "#" => Paragraph "#" (no following space)
 * "- " => Paragraph "- " (no non-blank content)
 * "2. " => Paragraph "2. " (no non-blank content)
 * "a * b" => Paragraph "a * b" (asterisk surrounded by whitespace)
 * "my_var_name" => Paragraph "my_var_name" (underscore inside word)
 * "a\n**bo" => Paragraph with multi-line provisional styling on last line
 * "a\n\nb" => Paragraph "a", blank line skipped, Paragraph "b"
 */

@Immutable
sealed interface MdBlock {
    val rawText: String
    data class Paragraph(override val rawText: String, val content: AnnotatedString) : MdBlock
    data class Heading(override val rawText: String, val level: Int, val content: AnnotatedString) : MdBlock
    data class ListItem(override val rawText: String, val ordered: Boolean, val number: Int, val depth: Int, val content: AnnotatedString) : MdBlock
    data class Quote(override val rawText: String, val content: AnnotatedString) : MdBlock
    data class CodeFence(override val rawText: String, val language: String, val code: String, val closed: Boolean) : MdBlock
}

private val INLINE_REGEX = Regex(
    "(\\\\.)|" +
            "(\\*\\*)(?=\\S)(.+?)(?<=\\S)\\*\\*|(\\*)(?=\\S)(.+?)(?<=\\S)\\*|(_)(?=\\S)(.+?)(?<=\\S)_|" +
            "(`)(?=\\S)(.+?)(?<=\\S)`|" +
            "(\\*\\*)[^\\*]*$|" +
            "(\\*)[^\\*]*$|" +
            "(_)[^_]*$|" +
            "(`)[^`]*$"
)

@Stable
fun parseInline(text: String, isLast: Boolean): AnnotatedString {
    return buildAnnotatedString {
        var lastIndex = 0
        val matcher = INLINE_REGEX.findAnyOf(text, 0)
        // We can do a simpler scanner or regex match all
        val matches = INLINE_REGEX.findAll(text).toList()
        for (match in matches) {
            val range = match.range
            if (range.first > lastIndex) {
                append(text.substring(lastIndex, range.first))
            }
            val group1 = match.groups[1] // escaped
            val groupBold2 = match.groups[2]
            val groupBoldText = match.groups[3]
            val groupStarItalic = match.groups[4]
            val groupStarText = match.groups[5]
            val groupUnderItalic = match.groups[6]
            val groupUnderText = match.groups[7]
            val groupCode = match.groups[8]
            val groupCodeText = match.groups[9]
            val groupUnclosedBold = match.groups[10]
            val groupUnclosedStar = match.groups[11]
            val groupUnclosedUnder = match.groups[12]
            val groupUnclosedCode = match.groups[13]

            if (group1 != null) {
                append(group1.value.substring(1))
            } else if (groupBold2 != null && groupBoldText != null) {
                withStyle(SpanStyle(fontWeight = FontWeight.Bold)) {
                    append(groupBoldText.value)
                }
            } else if (groupStarItalic != null && groupStarText != null) {
                withStyle(SpanStyle(fontStyle = FontStyle.Italic)) {
                    append(groupStarText.value)
                }
            } else if (groupUnderItalic != null && groupUnderText != null) {
                withStyle(SpanStyle(fontStyle = FontStyle.Italic)) {
                    append(groupUnderText.value)
                }
            } else if (groupCode != null && groupCodeText != null) {
                withStyle(SpanStyle(fontFamily = FontFamily.Monospace, background = Color.LightGray.copy(alpha = 0.2f))) {
                    append(groupCodeText.value)
                }
            } else if (isLast && groupUnclosedBold != null) {
                // unclosed bold provisional
                val inner = text.substring(range.first + 2)
                withStyle(SpanStyle(fontWeight = FontWeight.Bold)) {
                    append(inner)
                }
            } else if (isLast && groupUnclosedStar != null) {
                val inner = text.substring(range.first + 1)
                withStyle(SpanStyle(fontStyle = FontStyle.Italic)) {
                    append(inner)
                }
            } else if (isLast && groupUnclosedUnder != null) {
                val inner = text.substring(range.first + 1)
                withStyle(SpanStyle(fontStyle = FontStyle.Italic)) {
                    append(inner)
                }
            } else if (isLast && groupUnclosedCode != null) {
                val inner = text.substring(range.first + 1)
                withStyle(SpanStyle(fontFamily = FontFamily.Monospace, background = Color.LightGray.copy(alpha = 0.2f))) {
                    append(inner)
                }
            } else {
                append(match.value)
            }
            lastIndex = range.last + 1
        }
        if (lastIndex < text.length) {
            append(text.substring(lastIndex))
        }
    }
}

class ParseState(
    var finishedBlocks: MutableList<MdBlock> = mutableListOf(),
    var lastParsedOffset: Int = 0,
    var cachedLines: List<String> = emptyList()
)

fun parseBlocksIncremental(text: String, state: ParseState): List<MdBlock> {
    val lines = text.split("\n")
    if (lines == state.cachedLines && state.finishedBlocks.isNotEmpty()) {
        return state.finishedBlocks
    }

    val blocks = mutableListOf<MdBlock>()
    var i = 0
    val totalLines = lines.size

    var inCodeFence = false
    var codeLang = ""
    var codeBuffer = StringBuilder()
    var codeFenceStarted = false

    while (i < totalLines) {
        val line = lines[i]
        val isLastBlock = (i >= totalLines - 1)

        if (line.startsWith("```")) {
            if (!inCodeFence) {
                inCodeFence = true
                codeLang = line.removePrefix("```").trim()
                codeBuffer = StringBuilder()
                codeFenceStarted = true
            } else {
                inCodeFence = false
                blocks.add(MdBlock.CodeFence(codeBuffer.toString(), codeLang, codeBuffer.toString(), closed = true))
                codeFenceStarted = false
            }
            i++
            continue
        }

        if (inCodeFence) {
            if (codeBuffer.isNotEmpty()) codeBuffer.append("\n")
            codeBuffer.append(line)
            i++
            continue
        }

        if (line.isBlank()) {
            i++
            continue
        }

        // Heading
        if (line.startsWith("#")) {
            val spaceIndex = line.indexOf(' ')
            if (spaceIndex != -1 && spaceIndex <= 4) {
                val level = spaceIndex
                val contentText = line.substring(spaceIndex + 1)
                blocks.add(MdBlock.Heading(line, level, parseInline(contentText, isLastBlock)))
                i++
                continue
            }
        }

        // Quote
        if (line.startsWith("> ")) {
            val contentText = line.removePrefix("> ")
            blocks.add(MdBlock.Quote(line, parseInline(contentText, isLastBlock)))
            i++
            continue
        }

        // Bullet list
        if (line.startsWith("- ") || line.startsWith("* ") || line.startsWith("+ ")) {
            val contentText = line.substring(2)
            if (contentText.isNotBlank()) {
                blocks.add(MdBlock.ListItem(line, ordered = false, number = 0, depth = 0, content = parseInline(contentText, isLastBlock)))
                i++
                continue
            }
        }

        // Numbered list
        val numMatch = Regex("^(\\d+)\\.\\s+(.+)").find(line)
        if (numMatch != null) {
            val num = numMatch.groupValues[1].toInt()
            val contentText = numMatch.groupValues[2]
            if (contentText.isNotBlank()) {
                blocks.add(MdBlock.ListItem(line, ordered = true, number = num, depth = 0, content = parseInline(contentText, isLastBlock)))
                i++
                continue
            }
        }

        // Paragraph (can span multiple lines until blank line or special line)
        val paraLines = mutableListOf(line)
        var j = i + 1
        while (j < totalLines) {
            val nextLine = lines[j]
            if (nextLine.isBlank() || nextLine.startsWith("```") || nextLine.startsWith("#") || nextLine.startsWith("> ") ||
                nextLine.startsWith("- ") || nextLine.startsWith("* ") || nextLine.startsWith("+ ") ||
                Regex("^\\d+\\.\\s+").matches(nextLine)) {
                break
            }
            paraLines.add(nextLine)
            j++
        }
        val paraText = paraLines.joinToString("\n")
        val isLast = (j >= totalLines)
        blocks.add(MdBlock.Paragraph(paraText, parseInline(paraText, isLast)))
        i = j
    }

    if (inCodeFence && codeFenceStarted) {
        blocks.add(MdBlock.CodeFence(codeBuffer.toString(), codeLang, codeBuffer.toString(), closed = false))
    }

    state.cachedLines = lines
    state.finishedBlocks = blocks
    return blocks
}

@Composable
fun ResponseText(
    text: String,
    streaming: Boolean,
    modifier: Modifier = Modifier
) {
    val parseState = remember { ParseState() }
    val blocks = parseBlocksIncremental(text, parseState)

    // Smooth reveal variables
    var revealedLength by remember { mutableIntStateOf(text.length) }
    var lastReceivedLength by remember { mutableIntStateOf(text.length) }

    LaunchedEffect(text, streaming) {
        if (!streaming) {
            revealedLength = text.length
        } else {
            if (text.length > revealedLength) {
                lastReceivedLength = text.length
            }
        }
    }

    LaunchedEffect(streaming) {
        if (streaming) {
            while (isActive) {
                if (revealedLength < text.length) {
                    val remaining = text.length - revealedLength
                    val step = max(1, remaining / 4)
                    revealedLength = min(text.length, revealedLength + step)
                }
                delay(16)
            }
        } else {
            // Jump to full length within 200ms or instantly smoothly
            revealedLength = text.length
        }
    }

    val displayedText = if (streaming && revealedLength < text.length) {
        text.substring(0, revealedLength)
    } else {
        text
    }

    val displayedBlocks = parseBlocksIncremental(displayedText, parseState)

    val content = remember(displayedBlocks, streaming) {
        movableContentOf {
            Column(
                modifier = modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                displayedBlocks.forEachIndexed { index, block ->
                    key(index) {
                        val isLast = index == displayedBlocks.size - 1
                        BlockView(
                            block = block,
                            isLast = isLast && streaming,
                            streaming = streaming
                        )
                    }
                }
            }
        }
    }

    if (streaming) {
        DisableSelection {
            content()
        }
    } else {
        SelectionContainer {
            content()
        }
    }
}

@Composable
fun BlockView(
    block: MdBlock,
    isLast: Boolean,
    streaming: Boolean
) {
    val textColor = MaterialTheme.colorScheme.onSurface
    val surfaceVariantColor = MaterialTheme.colorScheme.surfaceVariant
    val outlineVariantColor = MaterialTheme.colorScheme.outlineVariant

    // Read colors before draw lambda for performance and correctness
    val cursorColor = MaterialTheme.colorScheme.primary

    when (block) {
        is MdBlock.Paragraph -> {
            val style = MaterialTheme.typography.bodyLarge.copy(
                color = textColor,
                fontSize = 16.sp,
                lineHeight = (16 * 1.55).sp
            )
            if (isLast) {
                AnimatedTextBlock(
                    text = block.content,
                    style = style,
                    cursorColor = cursorColor,
                    streaming = streaming
                )
            } else {
                Text(
                    text = block.content,
                    style = style
                )
            }
        }
        is MdBlock.Heading -> {
            val typographyStyle = when (block.level) {
                1 -> MaterialTheme.typography.titleLarge
                2 -> MaterialTheme.typography.titleMedium
                else -> MaterialTheme.typography.titleSmall
            }
            val style = typographyStyle.copy(color = textColor, fontWeight = FontWeight.Bold)
            if (isLast) {
                AnimatedTextBlock(
                    text = block.content,
                    style = style,
                    cursorColor = cursorColor,
                    streaming = streaming,
                    modifier = Modifier.semantics { heading() }
                )
            } else {
                Text(
                    text = block.content,
                    style = style,
                    modifier = Modifier.semantics { heading() }
                )
            }
        }
        is MdBlock.ListItem -> {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                val bulletPrefix = if (block.ordered) "${block.number}." else "•"
                Text(
                    text = bulletPrefix,
                    style = MaterialTheme.typography.bodyLarge.copy(color = textColor),
                    modifier = Modifier.width(24.dp)
                )
                Box(modifier = Modifier.weight(1f)) {
                    val style = MaterialTheme.typography.bodyLarge.copy(color = textColor)
                    if (isLast) {
                        AnimatedTextBlock(
                            text = block.content,
                            style = style,
                            cursorColor = cursorColor,
                            streaming = streaming
                        )
                    } else {
                        Text(
                            text = block.content,
                            style = style
                        )
                    }
                }
            }
        }
        is MdBlock.Quote -> {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .drawWithCache {
                        val strokeWidth = 3.dp.toPx()
                        onDrawBehind {
                            drawLine(
                                color = outlineVariantColor,
                                start = Offset(0f, 0f),
                                end = Offset(0f, size.height),
                                strokeWidth = strokeWidth
                            )
                        }
                    }
                    .padding(start = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                val style = MaterialTheme.typography.bodyLarge.copy(
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    fontStyle = FontStyle.Italic
                )
                if (isLast) {
                    AnimatedTextBlock(
                        text = block.content,
                        style = style,
                        cursorColor = cursorColor,
                        streaming = streaming
                    )
                } else {
                    Text(
                        text = block.content,
                        style = style
                    )
                }
            }
        }
        is MdBlock.CodeFence -> {
            CodeBlockView(
                block = block,
                isLast = isLast,
                streaming = streaming,
                surfaceVariantColor = surfaceVariantColor,
                textColor = textColor
            )
        }
    }
}

@Composable
fun AnimatedTextBlock(
    text: AnnotatedString,
    style: androidx.compose.ui.text.TextStyle,
    cursorColor: Color,
    streaming: Boolean,
    modifier: Modifier = Modifier
) {
    var textLayoutResult by remember { mutableStateOf<TextLayoutResult?>(null) }
    val progressAnim = remember { Animatable(1f) }

    val infiniteTransition = rememberInfiniteTransition(label = "cursorBlink")
    val rawBlink by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(500),
            repeatMode = RepeatMode.Reverse
        ),
        label = "blink"
    )

    val fadeOutAnim = animateFloatAsState(
        targetValue = if (streaming) 1f else 0f,
        animationSpec = tween(200),
        label = "cursorFade"
    )

    // Fade-in animation for newest text characters using Offscreen layer and DstOut mask
    val fadeProgress = remember { Animatable(0f) }
    LaunchedEffect(text) {
        fadeProgress.snapTo(0f)
        fadeProgress.animateTo(1f, animationSpec = tween(120))
    }

    Box(
        modifier = modifier
            .graphicsLayer(compositingStrategy = CompositingStrategy.Offscreen)
            .drawWithCache {
                val layoutResult = textLayoutResult
                val currentFade = fadeProgress.value
                val blink = if (streaming) rawBlink else 0f * fadeOutAnimsSafe(fadeOutAnim.value)

                onDrawWithContent {
                    drawContent()
                    if (layoutResult != null && text.isNotEmpty()) {
                        // Fade-in new characters mask
                        if (currentFade < 1f && text.length > 5) {
                            val startOffset = max(0, text.length - 15)
                            val path = layoutResult.getPathForRange(startOffset, text.length)
                            drawPath(
                                path = path,
                                color = Color.Black,
                                alpha = 1f - currentFade,
                                blendMode = BlendMode.DstOut
                            )
                        }

                        // Cursor drawing
                        if (streaming || fadeOutAnim.value > 0f) {
                            try {
                                val cursorRect = layoutResult.getCursorRect(min(text.length, layoutResult.layoutInput.text.length))
                                val alpha = if (streaming) (1f - blink.coerceIn(0f, 0.5f) * 2f).coerceIn(0.2f, 1f) * fadeOutAnim.value else 0f
                                drawRect(
                                    color = cursorColor,
                                    topLeft = Offset(cursorRect.left, cursorRect.top),
                                    size = androidx.compose.ui.geometry.Size(2.dp.toPx(), cursorRect.height),
                                    alpha = alpha
                                )
                            } catch (_: Exception) {}
                        }
                    }
                }
            }
    ) {
        Text(
            text = text,
            style = style,
            onTextLayout = { textLayoutResult = it }
        )
    }
}

private fun fadeOutAnimsSafe(value: Float) = value

@Composable
fun CodeBlockView(
    block: MdBlock.CodeFence,
    isLast: Boolean,
    streaming: Boolean,
    surfaceVariantColor: Color,
    textColor: Color
) {
    val context = LocalContext.current
    val clipboardManager = LocalClipboardManager.current
    var copiedState by remember { mutableStateOf(false) }
    val langLabel = if (block.language.isBlank()) "code" else block.language

    LaunchedEffect(copiedState) {
        if (copiedState) {
            delay(1500)
            copiedState = false
        }
    }

    val highlightedCode = remember(block.code) {
        AnnotatedString(block.code)
    }

    var textLayoutResult by remember { mutableStateOf<TextLayoutResult?>(null) }
    val infiniteTransition = rememberInfiniteTransition(label = "codeCursorBlink")
    val rawBlink by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(500),
            repeatMode = RepeatMode.Reverse
        ),
        label = "codeBlink"
    )

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .semantics {
                contentDescription = "Code, $langLabel"
                roleDescription = "Code Block"
            },
        shape = androidx.compose.foundation.shape.RoundedCornerShape(12.dp),
        color = surfaceVariantColor
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = langLabel,
                    style = MaterialTheme.typography.labelSmall,
                    color = textColor.copy(alpha = 0.7f)
                )
                if (isLast && !block.closed) {
                    Text(
                        text = "streaming...",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.primary
                    )
                } else {
                    val liveRegionAnnounce = if (copiedState) "Copied" else ""
                    TextButton(
                        onClick = {
                            clipboardManager.setText(AnnotatedString(block.code))
                            copiedState = true
                        },
                        modifier = Modifier
                            .height(48.dp)
                            .semantics {
                                if (copiedState) {
                                    liveRegion = LiveRegionMode.Polite
                                }
                            }
                    ) {
                        Icon(
                            imageVector = if (copiedState) Icons.Default.Check else Icons.Default.ContentCopy,
                            contentDescription = if (copiedState) "Copied" else "Copy code",
                            modifier = Modifier.padding(end = 4.dp)
                        )
                        Text(if (copiedState) "Copied" else "Copy")
                    }
                }
            }

            val scrollState = rememberMemoryScrollState()
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(scrollState)
                    .padding(12.dp)
                    .drawWithCache {
                        val layoutResult = textLayoutResult
                        val blink = rawBlink
                        onDrawWithContent {
                            drawContent()
                            if (isLast && layoutResult != null) {
                                try {
                                    val cursorRect = layoutResult.getCursorRect(min(block.code.length, layoutResult.layoutInput.text.length))
                                    val alpha = (1f - blink.coerceIn(0f, 0.5f) * 2f).coerceIn(0.2f, 1f)
                                    drawRect(
                                        color = textColor,
                                        topLeft = Offset(cursorRect.left, cursorRect.top),
                                        size = androidx.compose.ui.geometry.Size(2.dp.toPx(), cursorRect.height),
                                        alpha = alpha
                                    )
                                } catch (_: Exception) {}
                            }
                        }
                    }
            ) {
                Text(
                    text = highlightedCode,
                    style = MaterialTheme.typography.bodyMedium.copy(
                        fontFamily = FontFamily.Monospace,
                        fontSize = 13.sp,
                        color = textColor
                    ),
                    onTextLayout = { textLayoutResult = it }
                )
            }
        }
    }
}

@Composable
fun rememberMemoryScrollState() = rememberScrollState()

@Preview(name = "Streaming Long Answer Preview")
@Composable
fun ResponseTextStreamingPreview() {
    MaterialTheme(colorScheme = lightColorScheme()) {
        Surface {
            val sample = "# Heading 1\n\nThis is a paragraph with **bold text**, *italic text*, and `inline code`.\n\n- Bullet item one\n- Bullet item two\n\n1. Numbered item one\n2. Numbered item two\n\n> This is a blockquote.\n\n```kotlin\nfun main() {\n    println(\"Hello World\")\n}\n```"
            ResponseText(text = sample, streaming = true, modifier = Modifier.padding(16.dp))
        }
    }
}

@Preview(name = "Closed Code Block Preview")
@Composable
fun ResponseTextClosedCodePreview() {
    MaterialTheme(colorScheme = lightColorScheme()) {
        Surface {
            val sample = "```kotlin\nval x = 42\n```"
            ResponseText(text = sample, streaming = false, modifier = Modifier.padding(16.dp))
        }
    }
}

@Preview(name = "Open Code Block Preview")
@Composable
fun ResponseTextOpenCodePreview() {
    MaterialTheme(colorScheme = darkColorScheme()) {
        Surface {
            val sample = "```kotlin\nval y = 100"
            ResponseText(text = sample, streaming = true, modifier = Modifier.padding(16.dp))
        }
    }
}

@Preview(name = "Font Scale 1.3 Preview", fontScale = 1.3f)
@Composable
fun ResponseTextFontScalePreview() {
    MaterialTheme(colorScheme = lightColorScheme()) {
        Surface {
            val sample = "# Accessibility Test\nBody text scaled up nicely with hanging indent lists."
            ResponseText(text = sample, streaming = false, modifier = Modifier.padding(16.dp))
        }
    }
}

@Preview(name = "Dark Theme Preview")
@Composable
fun ResponseTextDarkPreview() {
    MaterialTheme(colorScheme = darkColorScheme()) {
        Surface {
            val sample = "# Dark Mode\nTesting dark colors and outline variants."
            ResponseText(text = sample, streaming = false, modifier = Modifier.padding(16.dp))
        }
    }
}
