package com.eclipsevex.ai.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

// --- Data Models & Stable State ---

enum class BuildStepState {
    PENDING, ACTIVE, DONE, FAILED
}

@Immutable
data class BuildStepItem(
    val id: String,
    val title: String,
    val subtitle: String? = null,
    val state: BuildStepState = BuildStepState.PENDING
)

@Immutable
data class BuildProgressUiState(
    val steps: List<BuildStepItem> = emptyList(),
    val overallProgress: Float = 0f,
    val isFinished: Boolean = false
)

// --- Composable ---

@Composable
fun BuildProgressCard(
    state: BuildProgressUiState,
    onRetry: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier
            .fillMaxWidth()
            .padding(16.dp),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f)
        ),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(20.dp)
        ) {
            // Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Build & Deploy Pipeline",
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onSurface
                )
                val animatedProgress by animateFloatAsState(
                    targetValue = state.overallProgress,
                    animationSpec = tween(durationMillis = 500),
                    label = "overallProgress"
                )
                Text(
                    text = "${(animatedProgress * 100).toInt()}%",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.primary
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Animated Linear Progress Bar
            val animatedBarProgress by animateFloatAsState(
                targetValue = state.overallProgress,
                animationSpec = tween(durationMillis = 500),
                label = "barProgress"
            )
            LinearProgressIndicator(
                progress = { animatedBarProgress },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(8.dp)
                    .clip(CircleShape),
                color = MaterialTheme.colorScheme.primary,
                trackColor = MaterialTheme.colorScheme.surfaceVariant,
            )

            Spacer(modifier = Modifier.height(16.dp))

            // Steps List with Stable Keys
            LazyColumn(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(max = 280.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(
                    items = state.steps,
                    key = { it.id }
                ) { step ->
                    BuildStepRow(step = step, onRetry = { onRetry(step.id) })
                }
            }
        }
    }
}

@Composable
private fun BuildStepRow(
    step: BuildStepItem,
    onRetry: () -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        // Step Indicator Icon / Spinner
        Box(
            modifier = Modifier
                .size(32.dp)
                .clip(CircleShape)
                .background(
                    when (step.state) {
                        BuildStepState.DONE -> MaterialTheme.colorScheme.primaryContainer
                        BuildStepState.ACTIVE -> MaterialTheme.colorScheme.primary.copy(alpha = 0.2f)
                        BuildStepState.FAILED -> MaterialTheme.colorScheme.errorContainer
                        BuildStepState.PENDING -> MaterialTheme.colorScheme.surfaceVariant
                    }
                ),
            contentAlignment = Alignment.Center
        ) {
            when (step.state) {
                BuildStepState.DONE -> {
                    Icon(
                        imageVector = Icons.Default.Check,
                        contentDescription = "Done",
                        tint = MaterialTheme.colorScheme.onPrimaryContainer,
                        modifier = Modifier.size(18.dp)
                    )
                }
                BuildStepState.ACTIVE -> {
                    CircularProgressIndicator(
                        modifier = Modifier.size(18.dp),
                        strokeWidth = 2.dp,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
                BuildStepState.FAILED -> {
                    Icon(
                        imageVector = Icons.Default.Close,
                        contentDescription = "Failed",
                        tint = MaterialTheme.colorScheme.error,
                        modifier = Modifier.size(18.dp)
                    )
                }
                BuildStepState.PENDING -> {
                    Box(
                        modifier = Modifier
                            .size(8.dp)
                            .clip(CircleShape)
                            .background(MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.4f))
                    )
                }
            }
        }

        Spacer(modifier = Modifier.width(12.dp))

        // Step Title and Subtitle
        Column(
            modifier = Modifier.weight(1f)
        ) {
            Text(
                text = step.title,
                style = MaterialTheme.typography.bodyMedium,
                color = when (step.state) {
                    BuildStepState.PENDING -> MaterialTheme.colorScheme.onSurfaceVariant
                    else -> MaterialTheme.colorScheme.onSurface
                }
            )
            if (!step.subtitle.isNullOrBlank()) {
                Text(
                    text = step.subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = if (step.state == BuildStepState.FAILED) {
                        MaterialTheme.colorScheme.error
                    } else {
                        MaterialTheme.colorScheme.onSurfaceVariant
                    }
                )
            }
        }

        // Retry Button if Failed
        if (step.state == BuildStepState.FAILED) {
            IconButton(onClick = onRetry) {
                Icon(
                    imageVector = Icons.Default.Refresh,
                    contentDescription = "Retry",
                    tint = MaterialTheme.colorScheme.error
                )
            }
        }
    }
}

// --- Sample ViewModel ---

class BuildProgressViewModel : ViewModel() {
    private val _uiState = MutableStateFlow(
        BuildProgressUiState(
            steps = listOf(
                BuildStepItem("1", "Planning", "Analyzing requirements & dependencies", BuildStepState.DONE),
                BuildStepItem("2", "Generating", "Writing Kotlin Compose & Node.js code", BuildStepState.ACTIVE),
                BuildStepItem("3", "Installing", "Resolving Gradle packages", BuildStepState.PENDING),
                BuildStepItem("4", "Testing", "Running unit & UI test suites", BuildStepState.PENDING),
                BuildStepItem("5", "Done", "Ready for deployment", BuildStepState.PENDING)
            ),
            overallProgress = 0.35f
        )
    )
    val uiState: StateFlow<BuildProgressUiState> = _uiState.asStateFlow()

    fun retryStep(stepId: String) {
        _uiState.update { current ->
            val updatedSteps = current.steps.map { step ->
                if (step.id == stepId) {
                    step.copy(state = BuildStepState.ACTIVE, subtitle = "Retrying operation...")
                } else {
                    step
                }
            }
            current.copy(steps = updatedSteps)
        }
    }
}

// --- Preview Composable ---

@Preview(showBackground = true)
@Composable
fun BuildProgressCardPreview() {
    MaterialTheme {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(MaterialTheme.colorScheme.background)
                .padding(16.dp)
        ) {
            BuildProgressCard(
                state = BuildProgressUiState(
                    steps = listOf(
                        BuildStepItem("1", "Planning", "Completed successfully", BuildStepState.DONE),
                        BuildStepItem("2", "Generating", "Compiling Jetpack Compose UI", BuildStepState.ACTIVE),
                        BuildStepItem("3", "Installing", "Waiting in queue", BuildStepState.PENDING),
                        BuildStepItem("4", "Testing", "Gradle build error detected", BuildStepState.FAILED),
                        BuildStepItem("5", "Done", "Pending completion", BuildStepState.PENDING)
                    ),
                    overallProgress = 0.6f
                ),
                onRetry = {}
            )
        }
    }
}
