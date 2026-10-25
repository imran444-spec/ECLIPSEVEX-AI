package com.eclipsevex.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

sealed interface StreamPhase {
    object Connecting : StreamPhase
    object Thinking : StreamPhase
    object Writing : StreamPhase
    data class UsingTool(val toolName: String) : StreamPhase
    data class Reconnecting(val attempt: Int, val max: Int) : StreamPhase
    object Completed : StreamPhase
    data class Error(val message: String) : StreamPhase
}

data class ToolCallUiState(
    val id: String,
    val name: String,
    val argSummary: String,
    val status: ToolStatus = ToolStatus.RUNNING,
    val durationMs: Long? = null,
    val noteOrError: String? = null,
    val isExpanded: Boolean = false
)

enum class ToolStatus {
    RUNNING, SUCCESS, FAILED
}

data class StreamUiState(
    val phase: StreamPhase = StreamPhase.Connecting,
    val text: String = "",
    val toolCalls: List<ToolCallUiState> = emptyList(),
    val isRunning: Boolean = true,
    val errorMessage: String? = null
)

@Composable
fun StreamingResponse(
    state: StreamUiState,
    onStop: () -> Unit,
    onRetry: () -> Unit,
    modifier: Modifier = Modifier
) {
    val listState = rememberLazyListState()
    val textProvider by rememberUpdatedState(state.text)

    LaunchedEffect(state.text, state.toolCalls.size, state.phase) {
        val lastVisibleItemIndex = listState.layoutInfo.visibleItemsInfo.lastOrNull()?.index ?: 0
        val totalItemsCount = listState.layoutInfo.totalItemsCount
        val isAtBottom = lastVisibleItemIndex >= totalItemsCount - 2
        if (isAtBottom && totalItemsCount > 0) {
            listState.animateScrollToItem(totalItemsCount - 1)
        }
    }

    Surface(
        modifier = modifier.fillMaxWidth(),
        color = MaterialTheme.colorScheme.surface,
        tonalElevation = 1.dp
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            StreamStatusHeader(phase = state.phase, isRunning = state.isRunning)
            
            Spacer(modifier = Modifier.height(12.dp))

            LazyColumn(
                state = listState,
                modifier = Modifier
                    .weight(1f, false)
                    .fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(
                    items = state.toolCalls,
                    key = { it.id }
                ) { tool ->
                    ToolCallChip(tool = tool)
                }

                item(key = "response_text") {
                    ResponseTextView(
                        textState = { textProvider },
                        isRunning = state.isRunning,
                        phase = state.phase
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.End,
                verticalAlignment = Alignment.CenterVertically
            ) {
                when (state.phase) {
                    is StreamPhase.Error -> {
                        Button(
                            onClick = onRetry,
                            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error)
                        ) {
                            Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Retry")
                        }
                    }
                    else -> {
                        if (state.isRunning) {
                            OutlinedButton(onClick = onStop) {
                                Icon(Icons.Default.Stop, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(modifier = Modifier.width(8.dp))
                                Text("Stop")
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun StreamStatusHeader(phase: StreamPhase, isRunning: Boolean) {
    val phaseText = when (phase) {
        is StreamPhase.Connecting -> "Connecting…"
        is StreamPhase.Thinking -> "Thinking…"
        is StreamPhase.Writing -> "Writing…"
        is StreamPhase.UsingTool -> "Using ${phase.toolName}…"
        is StreamPhase.Reconnecting -> "Reconnecting, attempt ${phase.attempt} of ${phase.max}…"
        is StreamPhase.Completed -> "Complete"
        is StreamPhase.Error -> "Error encountered"
    }

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .semantics { liveRegion = LiveRegionMode.Polite },
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            if (isRunning) {
                val infiniteTransition = rememberInfiniteTransition(label = "PulseDot")
                val alpha by infiniteTransition.animateFloat(
                    initialValue = 0.2f,
                    targetValue = 1f,
                    animationSpec = infiniteRepeatable(
                        animation = tween(800, easing = FastOutSlowInEasing),
                        repeatMode = RepeatMode.Reverse
                    ),
                    label = "Alpha"
                )
                Box(
                    modifier = Modifier
                        .size(10.dp)
                        .clip(CircleShape)
                        .background(MaterialTheme.colorScheme.primary.copy(alpha = alpha))
                )
            }
            Text(
                text = phaseText,
                style = MaterialTheme.typography.bodyMedium,
                color = if (phase is StreamPhase.Error) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onSurfaceVariant
            )
        }

        if (isRunning) {
            ElapsedTimerBadge()
        }
    }
}

@Composable
fun ElapsedTimerBadge() {
    var seconds by remember { mutableStateOf(0) }
    LaunchedEffect(Unit) {
        while (true) {
            delay(1000)
            seconds++
        }
    }
    val minutes = seconds / 60
    val secs = seconds % 60
    val timeFormatted = String.format("%d:%02d", minutes, secs)

    Text(
        text = timeFormatted,
        style = MaterialTheme.typography.labelSmall,
        color = MaterialTheme.colorScheme.outline,
        fontFamily = FontFamily.Monospace
    )
}

@Composable
fun ToolCallChip(tool: ToolCallUiState) {
    var expanded by remember { mutableStateOf(tool.isExpanded) }

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .animateContentSize()
            .clickable { expanded = !expanded },
        shape = RoundedCornerShape(12.dp),
        color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
        tonalElevation = 0.dp
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    when (tool.status) {
                        ToolStatus.RUNNING -> {
                            CircularProgressIndicator(
                                modifier = Modifier.size(16.dp),
                                strokeWidth = 2.dp,
                                color = MaterialTheme.colorScheme.primary
                            )
                        }
                        ToolStatus.SUCCESS -> {
                            Icon(
                                imageVector = Icons.Default.Check,
                                contentDescription = "Success",
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(16.dp)
                            )
                        }
                        ToolStatus.FAILED -> {
                            Icon(
                                imageVector = Icons.Default.Close,
                                contentDescription = "Failed",
                                tint = MaterialTheme.colorScheme.error,
                                modifier = Modifier.size(16.dp)
                            )
                        }
                    }
                    Text(
                        text = tool.name,
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Text(
                        text = tool.argSummary,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.outline,
                        maxLines = 1
                    )
                    tool.durationMs?.let {
                        Text(
                            text = "${it}ms",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.outline
                        )
                    }
                }
            }

            AnimatedVisibility(visible = expanded && !tool.noteOrError.isNullOrBlank()) {
                Column {
                    Spacer(modifier = Modifier.height(8.dp))
                    Divider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.4f))
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = tool.noteOrError ?: "",
                        style = MaterialTheme.typography.bodySmall,
                        color = if (tool.status == ToolStatus.FAILED) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onSurfaceVariant,
                        fontFamily = FontFamily.Monospace
                    )
                }
            }
        }
    }
}

@Composable
fun ResponseTextView(
    textState: () -> String,
    isRunning: Boolean,
    phase: StreamPhase
) {
    val currentText = textState()
    
    val cursorAlpha = if (isRunning && phase !is StreamPhase.Error && phase !is StreamPhase.Completed) {
        val infiniteTransition = rememberInfiniteTransition(label = "CursorBlink")
        infiniteTransition.animateFloat(
            initialValue = 0f,
            targetValue = 1f,
            animationSpec = infiniteRepeatable(
                animation = tween(500, easing = LinearEasing),
                repeatMode = RepeatMode.Reverse
            ),
            label = "CursorAlpha"
        ).value
    } else {
        0f
    }

    Box(modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp)) {
        Text(
            text = currentText + if (cursorAlpha > 0.5f) "▎" else "",
            style = MaterialTheme.typography.bodyLarge.copy(lineHeight = 24.sp),
            color = MaterialTheme.colorScheme.onSurface
        )
    }
}

class StreamViewModel : androidx.lifecycle.ViewModel() {
    private val _state = MutableStateFlow(StreamUiState())
    val state: StateFlow<StreamUiState> = _state.asStateFlow()

    fun updateState(newState: StreamUiState) {
        _state.update { newState }
    }

    suspend fun replayDemoSequence() {
        _state.value = StreamUiState(phase = StreamPhase.Connecting, isRunning = true)
        delay(800)

        _state.update { it.copy(phase = StreamPhase.Thinking) }
        delay(1000)

        val toolId = "tool_1"
        _state.update { 
            it.copy(
                phase = StreamPhase.UsingTool("web_search"),
                toolCalls = listOf(
                    ToolCallUiState(
                        id = toolId,
                        name = "web_search",
                        argSummary = "query: 'Jetpack Compose M3'",
                        status = ToolStatus.RUNNING
                    )
                )
            )
        }
        delay(1500)

        _state.update {
            it.copy(
                phase = StreamPhase.Writing,
                toolCalls = listOf(
                    ToolCallUiState(
                        id = toolId,
                        name = "web_search",
                        argSummary = "query: 'Jetpack Compose M3'",
                        status = ToolStatus.SUCCESS,
                        durationMs = 420,
                        noteOrError = "Found 3 relevant sources regarding Material 3 streaming components."
                    )
                )
            )
        }

        val sampleText = "Here is how you build a robust streaming UI in Jetpack Compose using Material 3 guidelines. By isolating state streams and utilizing derived state or lambdas, you prevent unnecessary full-tree recompositions during high-frequency token updates."
        
        for (i in 1..sampleText.length) {
            delay(25)
            _state.update { it.copy(text = sampleText.substring(0, i)) }
        }

        _state.update { it.copy(phase = StreamPhase.Completed, isRunning = false) }
    }
}

@Preview(name = "Running State", showBackground = true, backgroundColor = 0xFF121212)
@Composable
fun PreviewStreamingRunning() {
    MaterialTheme(colorScheme = darkColorScheme()) {
        StreamingResponse(
            state = StreamUiState(
                phase = StreamPhase.Writing,
                isRunning = true,
                text = "Streaming response token content in real-time...",
                toolCalls = listOf(
                    ToolCallUiState(
                        id = "1",
                        name = "web_search",
                        argSummary = "query: 'M3 guidelines'",
                        status = ToolStatus.SUCCESS,
                        durationMs = 310,
                        noteOrError = "Fetched results successfully."
                    )
                )
            ),
            onStop = {},
            onRetry = {}
        )
    }
}

@Preview(name = "Tool Failed State", showBackground = true, backgroundColor = 0xFF121212)
@Composable
fun PreviewStreamingToolFailed() {
    MaterialTheme(colorScheme = darkColorScheme()) {
        StreamingResponse(
            state = StreamUiState(
                phase = StreamPhase.Error("Tool execution failed"),
                isRunning = false,
                text = "Processing request...",
                toolCalls = listOf(
                    ToolCallUiState(
                        id = "2",
                        name = "render_html",
                        argSummary = "title: 'App UI'",
                        status = ToolStatus.FAILED,
                        durationMs = 850,
                        noteOrError = "SyntaxError: Unexpected token in HTML template",
                        isExpanded = true
                    )
                ),
                errorMessage = "Tool failed"
            ),
            onStop = {},
            onRetry = {}
        )
    }
}

@Preview(name = "Retrying State", showBackground = true, backgroundColor = 0xFF121212)
@Composable
fun PreviewStreamingRetrying() {
    MaterialTheme(colorScheme = darkColorScheme()) {
        StreamingResponse(
            state = StreamUiState(
                phase = StreamPhase.Reconnecting(attempt = 2, max = 3),
                isRunning = true,
                text = "Partial response preserved..."
            ),
            onStop = {},
            onRetry = {}
        )
    }
}
