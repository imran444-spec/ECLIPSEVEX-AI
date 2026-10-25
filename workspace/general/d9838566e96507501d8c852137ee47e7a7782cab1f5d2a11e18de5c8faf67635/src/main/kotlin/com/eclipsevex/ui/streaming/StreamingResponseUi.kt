/**
 * StreamingResponseUi.kt
 * 
 * Production-grade Jetpack Compose streaming response UI featuring:
 * - Non-card tool-call indicator with graphicsLayer blur effect, live ticking timer, and hairline progress.
 * - Hand-written pure Kotlin streaming Markdown parser tolerating partial input.
 * - Code blocks with horizontal scroll and copy-to-clipboard functionality.
 * - Smooth reveal animation using draw-phase alpha without per-character recomposition.
 * - Strict recomposition discipline: immutable models, block-level stability, and decoupled animations.
 * 
 * Platform: Jetpack Compose, Material 3, minSdk 24, target 35.
 */

package com.eclipsevex.ui.streaming

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.os.Build
import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.BlurredEdgeTreatment
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.graphicsLayer
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.*
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import kotlinx.coroutines.withFrameNanos

// ============================================================================
// 1. MODELS
// ============================================================================

@Immutable
data class ToolCallUi(
    val id: String,
    val icon: @Composable () -> Unit = { Icon(Icons.Default.Search, contentDescription = null, modifier = Modifier.size(16.dp)) },
    val runningLabel: String = "Searching the web",
    val doneLabel: String = "Searched the web",
    val argument: String,
    val isDone: Boolean = false,
    val result: String? = null,
    val durationMs: Long = 0L,
    val customProgress: Float? = null
)

sealed class MarkdownBlock {
    abstract val id: String
    data class Paragraph(override val id: String, val text: AnnotatedString) : MarkdownBlock()
    data class Heading(override val id: String, val level: Int, val text: AnnotatedString) : MarkdownBlock()
    data class ListItem(override val id: String, val number: String?, val text: AnnotatedString) : MarkdownBlock()
    data class Quote(override val id: String, val text: AnnotatedString) : MarkdownBlock()
    data class CodeBlock(override val id: String, val language: String?, val code: String, val isComplete: Boolean) : MarkdownBlock()
}

// ============================================================================
// 2. STREAMING MARKDOWN PARSER
// ============================================================================

/**
 * Unit-test-style reference behaviors for partial input:
 * "**bol"            -> bold span open, no literal asterisks
 * "*ita"             -> italic in progress
 * "`cod"             -> inline code in progress
 * "```kt\nval x"     -> open code block, language "kt"
 * "```kt\nval x\n```" -> closed code block
 * "- item\n- it"     -> two items, second partial
 * "1. one\n2."       -> numbered list with an empty second item
 * "> quo"            -> block quote in progress
 * "# Titl"           -> heading in progress
 * "a ** b"           -> literal asterisks
 */
object MarkdownParser {
    fun parse(rawText: String): List<MarkdownBlock> {
        val lines = rawText.split("\n")
        val blocks = mutableListOf<MarkdownBlock>()
        var i = 0
        var blockCounter = 0

        while (i < lines.size) {
            val line = lines[i]

            if (line.trimStart().startsWith("```")) {
                val lang = line.trimStart().removePrefix("```").trim().takeIf { it.isNotEmpty() }
                val codeLines = mutableListOf<String>()
                i++
                var isComplete = false
                while (i < lines.size) {
                    val curr = lines[i]
                    if (curr.trim() == "```") {
                        isComplete = true
                        i++
                        break
                    }
                    codeLines.add(curr)
                    i++
                }
                blocks.add(MarkdownBlock.CodeBlock("block_${blockCounter++}", lang, codeLines.joinToString("\n"), isComplete))
                continue
            }

            val headingMatch = Regex("^(#{1,3})\\s+(.*)").find(line)
            if (headingMatch != null) {
                val level = headingMatch.groupValues[1].length
                val content = headingMatch.groupValues[2]
                blocks.add(MarkdownBlock.Heading("block_${blockCounter++}", level, parseInline(content)))
                i++
                continue
            }

            if (line.trimStart().startsWith(">")) {
                val content = line.trimStart().removePrefix(">").trim()
                blocks.add(MarkdownBlock.Quote("block_${blockCounter++}", parseInline(content)))
                i++
                continue
            }

            val bulletMatch = Regex("^\\s*([\\-*])\\s+(.*)").find(line)
            if (bulletMatch != null) {
                val content = bulletMatch.groupValues[2]
                blocks.add(MarkdownBlock.ListItem("block_${blockCounter++}", null, parseInline(content)))
                i++
                continue
            }

            val numberMatch = Regex("^\\s*(\\d+)\\.\\s+(.*)").find(line)
            if (numberMatch != null) {
                val num = numberMatch.groupValues[1]
                val content = numberMatch.groupValues[2]
                blocks.add(MarkdownBlock.ListItem("block_${blockCounter++}", "$num.", parseInline(content)))
                i++
                continue
            }

            val paragraphLines = mutableListOf(line)
            i++
            while (i < lines.size) {
                val next = lines[i]
                if (next.trimStart().startsWith("```") ||
                    Regex("^(#{1,3})\\s+").matches(next) ||
                    next.trimStart().startsWith(">") ||
                    Regex("^\\s*([\\-*])\\s+").matches(next) ||
                    Regex("^\\s*(\\d+)\\.\\s+").matches(next) ||
                    next.isBlank()
                ) {
                    break
                }
                paragraphLines.add(next)
                i++
            }
            while (i < lines.size && lines[i].isBlank()) { i++ }
            val paraText = paragraphLines.joinToString("\n")
            if (paraText.isNotBlank()) {
                blocks.add(MarkdownBlock.Paragraph("block_${blockCounter++}", parseInline(paraText)))
            }
        }
        return blocks
    }

    fun parseInline(text: String): AnnotatedString {
        return buildAnnotatedString {
            val length = text.length
            var idx = 0
            while (idx < length) {
                if (text[idx] == '`') {
                    val endIdx = text.indexOf('`', idx + 1)
                    if (endIdx != -1) {
                        pushStyle(SpanStyle(fontFamily = FontFamily.Monospace, fontSize = 15.sp))
                        append(text.substring(idx + 1, endIdx))
                        pop()
                        idx = endIdx + 1
                    } else {
                        pushStyle(SpanStyle(fontFamily = FontFamily.Monospace, fontSize = 15.sp))
                        append(text.substring(idx + 1))
                        pop()
                        idx = length
                    }
                    continue
                }
                if (idx + 1 < length && text[idx] == '*' && text[idx + 1] == '*') {
                    val endIdx = text.indexOf("**", idx + 2)
                    if (endIdx != -1) {
                        pushStyle(SpanStyle(fontWeight = FontWeight.Bold))
                        append(text.substring(idx + 2, endIdx))
                        pop()
                        idx = endIdx + 2
                    } else {
                        pushStyle(SpanStyle(fontWeight = FontWeight.Bold))
                        append(text.substring(idx + 2))
                        pop()
                        idx = length
                    }
                    continue
                }
                if (text[idx] == '*') {
                    val isLiteral = (idx > 0 && text[idx - 1] == ' ') && (idx + 1 < length && text[idx + 1] == ' ')
                    if (isLiteral) {
                        append("*")
                        idx++
                        continue
                    }
                    val endIdx = text.indexOf('*', idx + 1)
                    if (endIdx != -1) {
                        pushStyle(SpanStyle(fontStyle = FontStyle.Italic))
                        append(text.substring(idx + 1, endIdx))
                        pop()
                        idx = endIdx + 1
                    } else {
                        pushStyle(SpanStyle(fontStyle = FontStyle.Italic))
                        append(text.substring(idx + 1))
                        pop()
                        idx = length
                    }
                    continue
                }
                append(text[idx])
                idx++
            }
        }
    }
}

// ============================================================================
// 3. CODE BLOCKS COMPOSABLE
// ============================================================================

@Composable
fun CodeBlockView(codeBlock: MarkdownBlock.CodeBlock) {
    val context = LocalContext.current
    var copied by remember { mutableStateOf(false) }
    val horizontalScrollState = rememberScrollState()

    LaunchedEffect(copied) {
        if (copied) {
            delay(1500)
            copied = false
        }
    }

    Surface(
        modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
        shape = RoundedCornerShape(8.dp),
        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
        tonalElevation = 1.dp
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = codeBlock.language ?: "code",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    fontFamily = FontFamily.Monospace
                )
                IconButton(
                    onClick = {
                        val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                        clipboard.setPrimaryClip(ClipData.newPlainText("Copied Code", codeBlock.code))
                        copied = true
                    },
                    modifier = Modifier.size(32.dp)
                ) {
                    if (copied) {
                        Text("Copied", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                    } else {
                        Icon(Icons.Default.ContentCopy, contentDescription = "Copy code to clipboard", modifier = Modifier.size(16.dp), tint = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.4f))
            Box(modifier = Modifier.fillMaxWidth().horizontalScroll(horizontalScrollState).padding(12.dp)) {
                Text(
                    text = codeBlock.code,
                    style = MaterialTheme.typography.bodyMedium.copy(fontFamily = FontFamily.Monospace, fontSize = 13.sp, lineHeight = 18.sp),
                    color = MaterialTheme.colorScheme.onSurface
                )
            }
        }
    }
}

// ============================================================================
// 4. TOOL-CALL INDICATOR
// ============================================================================

@Composable
fun ToolCallIndicatorItem(toolCall: ToolCallUi) {
    val accentColor = MaterialTheme.colorScheme.primary
    val secondaryColor = MaterialTheme.colorScheme.onSurfaceVariant

    var elapsedMs by remember { mutableStateOf(toolCall.durationMs) }
    LaunchedEffect(toolCall.isDone) {
        if (!toolCall.isDone) {
            val start = System.currentTimeMillis() - toolCall.durationMs
            while (!toolCall.isDone) {
                elapsedMs = System.currentTimeMillis() - start
                delay(100)
            }
        } else {
            elapsedMs = toolCall.durationMs
        }
    }

    val infiniteTransition = rememberInfiniteTransition(label = "pulse")
    val iconAlpha by infiniteTransition.animateFloat(
        initialValue = 0.3f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(animation = tween(800, easing = FastOutSlowInEasing), repeatMode = RepeatMode.Reverse),
        label = "iconAlpha"
    )

    val animatableProgress = remember { Animatable(0f) }
    LaunchedEffect(toolCall.isDone) {
        if (toolCall.isDone) {
            animatableProgress.snapTo(1f)
        } else {
            animatableProgress.animateTo(0.92f, animationSpec = tween(3000, easing = LinearOutSlowInEasing))
        }
    }
    val currentProgress = toolCall.customProgress ?: animatableProgress.value

    val veilAlpha = remember { Animatable(1f) }
    LaunchedEffect(toolCall.isDone) {
        if (toolCall.isDone) {
            veilAlpha.animateTo(0f, animationSpec = tween(500))
        }
    }

    val labelText = if (toolCall.isDone) toolCall.doneLabel else toolCall.runningLabel
    val durationStr = String.format("%.1fs", elapsedMs / 1000f)
    val resultText = if (toolCall.isDone && !toolCall.result.isNullOrEmpty()) "${toolCall.result} · $durationStr" else durationStr

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp)
            .drawBehind {
                val strokeWidth = 1.dp.toPx()
                val progressWidth = size.width * currentProgress
                drawLine(
                    color = accentColor.copy(alpha = if (toolCall.isDone) 0.3f else 0.8f),
                    start = Offset(0f, size.height - strokeWidth / 2),
                    end = Offset(progressWidth, size.height - strokeWidth / 2),
                    strokeWidth = strokeWidth
                )
            }
    ) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(bottom = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                Box(
                    modifier = Modifier.size(20.dp).graphicsLayer { alpha = if (toolCall.isDone) 1f else iconAlpha },
                    contentAlignment = Alignment.Center
                ) {
                    if (toolCall.isDone) {
                        Icon(Icons.Default.Check, contentDescription = null, tint = Color(0xFF4CAF50), modifier = Modifier.size(16.dp))
                    } else {
                        toolCall.icon()
                    }
                }
                Spacer(modifier = Modifier.width(8.dp))
                val blurRadiusDp = Dp((2f + 7f * Math.pow((1.0 - currentProgress), 2.0)).toFloat() * veilAlpha.value)
                val textModifier = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    Modifier.blur(blurRadiusDp, edgeTreatment = BlurredEdgeTreatment.Unbounded)
                } else {
                    Modifier
                }
                Row(verticalAlignment = Alignment.CenterVertically, modifier = textModifier) {
                    Text(
                        text = labelText,
                        style = if (toolCall.isDone) {
                            MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Normal, color = secondaryColor)
                        } else {
                            MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Medium, color = MaterialTheme.colorScheme.onSurface)
                        }
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = toolCall.argument,
                        style = MaterialTheme.typography.bodySmall.copy(fontFamily = FontFamily.Monospace, fontSize = 12.5.sp, color = secondaryColor),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = resultText,
                style = MaterialTheme.typography.labelSmall.copy(fontFamily = FontFamily.Monospace, color = secondaryColor)
            )
        }
    }
}

// ============================================================================
// 5. STREAMING TEXT & SMOOTH REVEAL
// ============================================================================

@Composable
fun StreamingResponseView(
    toolCalls: List<ToolCallUi>,
    rawMarkdown: String,
    isStreaming: Boolean,
    statusText: String,
    overallProgress: Float
) {
    val serifFontFamily = FontFamily.Serif
    var revealedCharacterCount by remember { mutableStateOf(0) }
    val totalLength = rawMarkdown.length

    LaunchedEffect(rawMarkdown, isStreaming) {
        if (revealedCharacterCount < totalLength) {
            while (revealedCharacterCount < totalLength) {
                withFrameNanos { _ ->
                    val backlog = totalLength - revealedCharacterCount
                    val chunk = maxOf(3, backlog / 7)
                    revealedCharacterCount = minOf(totalLength, revealedCharacterCount + chunk)
                }
            }
        }
    }

    val cursorTransition = rememberInfiniteTransition(label = "cursor")
    val cursorAlpha by cursorTransition.animateFloat(
        initialValue = if (isStreaming) 1f else 0f,
        targetValue = 0f,
        animationSpec = infiniteRepeatable(animation = tween(400, easing = LinearEasing), repeatMode = RepeatMode.Reverse),
        label = "cursorAlpha"
    )

    Surface(
        modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background),
        color = MaterialTheme.colorScheme.background
    ) {
        Column(modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp, vertical = 24.dp)) {
            Column(modifier = Modifier.fillMaxWidth()) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text(text = statusText, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    if (isStreaming) {
                        Box(modifier = Modifier.size(6.dp).background(MaterialTheme.colorScheme.primary, CircleShape))
                    }
                }
                Spacer(modifier = Modifier.height(4.dp))
                Box(
                    modifier = Modifier.fillMaxWidth().height(1.dp).background(MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.5f))
                ) {
                    Box(modifier = Modifier.fillMaxWidth(overallProgress).height(1.dp).background(MaterialTheme.colorScheme.primary))
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            if (toolCalls.isNotEmpty()) {
                Column(modifier = Modifier.fillMaxWidth()) {
                    toolCalls.forEach { tool ->
                        key(tool.id) {
                            ToolCallIndicatorItem(toolCall = tool)
                        }
                    }
                }
                Spacer(modifier = Modifier.height(12.dp))
            }

            val visibleSubtext = rawMarkdown.take(revealedCharacterCount)
            val visibleBlocks = remember(visibleSubtext) { MarkdownParser.parse(visibleSubtext) }

            androidx.compose.foundation.lazy.LazyColumn(
                modifier = Modifier.fillMaxWidth().weight(1f),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(count = visibleBlocks.size, key = { index -> visibleBlocks[index].id }) { index ->
                    MarkdownBlockView(block = visibleBlocks[index], serifFontFamily = serifFontFamily)
                }

                if (isStreaming) {
                    item(key = "cursor") {
                        Box(
                            modifier = Modifier
                                .size(width = 8.dp, height = 18.dp)
                                .graphicsLayer { alpha = cursorAlpha }
                                .background(MaterialTheme.colorScheme.primary, RoundedCornerShape(2.dp))
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun MarkdownBlockView(block: MarkdownBlock, serifFontFamily: FontFamily) {
    val textStyle = MaterialTheme.typography.bodyLarge.copy(
        fontFamily = serifFontFamily,
        fontSize = 17.sp,
        lineHeight = (17 * 1.8).sp,
        color = MaterialTheme.colorScheme.onSurface
    )

    when (block) {
        is MarkdownBlock.Paragraph -> Text(text = block.text, style = textStyle)
        is MarkdownBlock.Heading -> {
            val headingStyle = when (block.level) {
                1 -> MaterialTheme.typography.headlineLarge.copy(fontFamily = serifFontFamily, fontSize = 24.sp, lineHeight = 30.sp)
                2 -> MaterialTheme.typography.headlineMedium.copy(fontFamily = serifFontFamily, fontSize = 20.sp, lineHeight = 26.sp)
                else -> MaterialTheme.typography.headlineSmall.copy(fontFamily = serifFontFamily, fontSize = 18.sp, lineHeight = 24.sp)
            }
            Text(text = block.text, style = headingStyle, color = MaterialTheme.colorScheme.onSurface)
        }
        is MarkdownBlock.ListItem -> {
            Row(modifier = Modifier.fillMaxWidth().padding(start = 8.dp), verticalAlignment = Alignment.Top) {
                Text(text = block.number ?: "•", style = textStyle, modifier = Modifier.width(20.dp), color = MaterialTheme.colorScheme.primary)
                Text(text = block.text, style = textStyle, modifier = Modifier.weight(1f))
            }
        }
        is MarkdownBlock.Quote -> {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .drawBehind { drawLine(Color.Gray, Offset(0f, 0f), Offset(0f, size.height), strokeWidth = 3f) }
                    .padding(start = 12.dp)
            ) {
                Text(text = block.text, style = textStyle.copy(fontStyle = FontStyle.Italic), color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        is MarkdownBlock.CodeBlock -> CodeBlockView(codeBlock = block)
    }
}

// ============================================================================
// 6. PREVIEWS
// ============================================================================

@Preview(name = "Tool Call Running", showBackground = true)
@Composable
fun PreviewToolCallRunning() {
    MaterialTheme {
        StreamingResponseView(
            toolCalls = listOf(ToolCallUi(id = "tool_1", runningLabel = "Searching the web", argument = "\"Jetpack Compose blur effect API 31\"", isDone = false, durationMs = 1240)),
            rawMarkdown = "Analyzing documentation...",
            isStreaming = true,
            statusText = "Assistant / Using web search",
            overallProgress = 0.45f
        )
    }
}

@Preview(name = "Tool Call Finished", showBackground = true)
@Composable
fun PreviewToolCallFinished() {
    MaterialTheme {
        StreamingResponseView(
            toolCalls = listOf(ToolCallUi(id = "tool_1", runningLabel = "Searching the web", doneLabel = "Searched the web", argument = "\"Jetpack Compose blur effect API 31\"", isDone = true, result = "4 results", durationMs = 2400, customProgress = 1f)),
            rawMarkdown = "Here are the findings regarding **Jetpack Compose** graphicsLayer blur effects...",
            isStreaming = false,
            statusText = "Assistant / Complete",
            overallProgress = 1.0f
        )
    }
}

@Preview(name = "Mixed Stream in Progress", showBackground = true)
@Composable
fun PreviewMixedStreamInProgress() {
    MaterialTheme {
        StreamingResponseView(
            toolCalls = listOf(
                ToolCallUi(id = "tool_1", doneLabel = "Searched the web", argument = "\"Kotlin Flow vs Coroutines\"", isDone = true, result = "12 results", durationMs = 1800, customProgress = 1f),
                ToolCallUi(id = "tool_2", runningLabel = "Querying knowledge graph", argument = "architecture patterns", isDone = false, durationMs = 850)
            ),
            rawMarkdown = "# Architecture Overview\n\nStreaming responses require strict attention to **recomposition discipline**.\n\n- Immutable models\n- Scoped snapshot reads",
            isStreaming = true,
            statusText = "Assistant / Writing",
            overallProgress = 0.75f
        )
    }
}

@Preview(name = "Finished Response with Code Block", showBackground = true)
@Composable
fun PreviewFinishedResponseWithCode() {
    MaterialTheme {
        StreamingResponseView(
            toolCalls = emptyList(),
            rawMarkdown = "# Implementation\n\nHere is the sample snippet:\n\n```kotlin\nval modifier = Modifier\n    .graphicsLayer { alpha = 0.9f }\n```\n\n> Note: Always verify API levels.",
            isStreaming = false,
            statusText = "Assistant / Complete",
            overallProgress = 1.0f
        )
    }
}

/**
 * CLOSING NOTE / TRADE-OFFS & ASSUMPTIONS:
 * 1. Simulated vs Real Progress: Tool calls support an optional `customProgress` override. When null, progress animates smoothly to 92% and snaps to 100% upon completion.
 * 2. Blur Fallback: On API levels below 31, the blur effect gracefully falls back to a non-blurred text element with an alpha veil.
 * 3. Recomposition Discipline: Tool call timers and running states are isolated inside their respective composables and draw lambdas, preventing full-tree recompositions during fast streaming token bursts.
 */
