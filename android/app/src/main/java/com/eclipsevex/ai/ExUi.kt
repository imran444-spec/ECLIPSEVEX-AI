package com.eclipsevex.ai

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.compose.ui.window.DialogWindowProvider
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private val ExCard = Color(0xFFFFFFFF)
private val ExInput = Color(0xFFF3F3F9)
private val ExBorder = Color(0xFFE4E4EE)
private val ExText = Color(0xFF1B1B2F)
private val ExMuted = Color(0xFF6B6B80)
private val ExPurple = Color(0xFF7C3AED)

private val ExIcons: Map<String, List<String>> = mapOf(
    "image" to listOf(
        "M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z",
        "M9 7.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z",
        "m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"
    ),
    "doc" to listOf("M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6M8 13h8M8 17h5"),
    "folder" to listOf("M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"),
    "chevron" to listOf("m9 18 6-6-6-6"),
    "x" to listOf("M18 6 6 18M6 6l12 12")
)

@Composable
private fun ExIcon(name: String, tint: Color, iconSize: Dp) {
    val paths = remember(name) {
        (ExIcons[name] ?: emptyList()).map { PathParser().parsePathString(it).toPath() }
    }
    Canvas(modifier = Modifier.size(iconSize)) {
        val k = size.minDimension / 24f
        withTransform({ scale(k, k, Offset.Zero) }) {
            paths.forEach { p ->
                drawPath(
                    path = p,
                    color = tint,
                    style = Stroke(width = 1.9f, cap = StrokeCap.Round, join = StrokeJoin.Round)
                )
            }
        }
    }
}

@Composable
private fun ExTile(icon: String, from: Color, to: Color, title: String, subtitle: String, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 5.dp)
            .clip(RoundedCornerShape(18.dp))
            .background(ExInput)
            .border(1.dp, ExBorder, RoundedCornerShape(18.dp))
            .clickable { onClick() }
            .padding(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(46.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(Brush.linearGradient(listOf(from, to))),
            contentAlignment = Alignment.Center
        ) { ExIcon(icon, Color.White, 24.dp) }
        Spacer(modifier = Modifier.width(14.dp))
        Column(modifier = Modifier.weight(1f)) {
            BasicText(title, style = TextStyle(color = ExText, fontSize = 15.5.sp, fontWeight = FontWeight.SemiBold))
            BasicText(
                subtitle,
                style = TextStyle(color = ExMuted, fontSize = 12.sp),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
        ExIcon("chevron", ExMuted, 18.dp)
    }
}

@Composable
fun ExAttachmentSheet(
    onClose: () -> Unit,
    onImages: () -> Unit,
    onDocuments: () -> Unit,
    onAllFiles: () -> Unit
) {
    var shown by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    LaunchedEffect(Unit) { shown = true }
    val progress by animateFloatAsState(
        targetValue = if (shown) 1f else 0f,
        animationSpec = tween(durationMillis = 300, easing = FastOutSlowInEasing),
        label = "exSheet"
    )
    val close: () -> Unit = {
        if (shown) {
            shown = false
            scope.launch {
                delay(280)
                onClose()
            }
        }
    }
    val shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp)
    Dialog(
        onDismissRequest = close,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        val view = LocalView.current
        SideEffect {
            (view.parent as? DialogWindowProvider)?.window?.apply {
                setDimAmount(0f)
                setBackgroundDrawableResource(android.R.color.transparent)
            }
        }
        Box(modifier = Modifier.fillMaxSize()) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.Black.copy(alpha = 0.45f * progress))
                    .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { close() }
            )
            Column(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .fillMaxWidth()
                    .graphicsLayer {
                        translationY = (1f - progress) * size.height
                        alpha = progress
                    }
                    .clip(shape)
                    .background(ExCard)
                    .border(1.dp, ExBorder, shape)
                    .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { }
                    .navigationBarsPadding()
                    .padding(start = 18.dp, end = 18.dp, top = 10.dp, bottom = 22.dp)
            ) {
                Box(
                    modifier = Modifier
                        .align(Alignment.CenterHorizontally)
                        .width(42.dp)
                        .height(4.dp)
                        .clip(RoundedCornerShape(4.dp))
                        .background(ExBorder)
                )
                Spacer(modifier = Modifier.height(14.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        BasicText("Add attachment", style = TextStyle(color = ExText, fontSize = 19.sp, fontWeight = FontWeight.Bold))
                        BasicText("Choose what you want to attach", style = TextStyle(color = ExMuted, fontSize = 12.sp))
                    }
                    Box(
                        modifier = Modifier
                            .size(38.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .border(1.dp, ExBorder, RoundedCornerShape(12.dp))
                            .clickable { close() },
                        contentAlignment = Alignment.Center
                    ) { ExIcon("x", ExMuted, 20.dp) }
                }
                Spacer(modifier = Modifier.height(12.dp))
                ExTile("image", Color(0xFF8B5CF6), Color(0xFF6D28D9), "Images", "Photos and image files", onImages)
                ExTile("doc", Color(0xFF3B82F6), Color(0xFF1D4ED8), "Documents", "PDF, text, Word and spreadsheets", onDocuments)
                ExTile("folder", Color(0xFF14B8A6), Color(0xFF0F766E), "All files", "Choose any supported file", onAllFiles)
                Spacer(modifier = Modifier.height(6.dp))
                BasicText(
                    "Up to 10 files per message",
                    style = TextStyle(color = ExMuted, fontSize = 11.sp),
                    modifier = Modifier.align(Alignment.CenterHorizontally)
                )
            }
        }
    }
}

@Composable
fun ExSendOrb(active: Boolean, busy: Boolean) {
    val transition = rememberInfiniteTransition(label = "exGlow")
    val breathe by transition.animateFloat(
        initialValue = 0.4f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = if (busy) 650 else 1700, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "exBreathe"
    )
    val spin by transition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(animation = tween(durationMillis = 1000, easing = LinearEasing)),
        label = "exSpin"
    )
    val level by animateFloatAsState(
        targetValue = if (active) 1f else 0f,
        animationSpec = tween(durationMillis = 300),
        label = "exLevel"
    )
    val plane = remember { PathParser().parsePathString("m22 2-7 20-4-9-9-4z").toPath() }
    val fold = remember { PathParser().parsePathString("M22 2 11 13").toPath() }
    Canvas(modifier = Modifier.requiredSize(48.dp)) {
        val c = center
        val r = size.minDimension / 2f
        val disc = r - 7.dp.toPx()
        if (level > 0f) {
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(ExPurple.copy(alpha = 0.65f * breathe * level), Color.Transparent),
                    center = c,
                    radius = r
                ),
                radius = r,
                center = c
            )
        }
        drawCircle(
            brush = Brush.linearGradient(
                colors = listOf(
                    lerp(Color(0xFFD9D9E6), Color(0xFF8B5CF6), level),
                    lerp(Color(0xFFD9D9E6), Color(0xFF5B21B6), level)
                ),
                start = Offset(c.x - disc, c.y - disc),
                end = Offset(c.x + disc, c.y + disc)
            ),
            radius = disc,
            center = c
        )
        drawCircle(
            color = Color.White.copy(alpha = 0.22f * level),
            radius = disc,
            center = c,
            style = Stroke(width = 1.dp.toPx())
        )
        if (busy) {
            val rr = disc + 4.dp.toPx()
            rotate(spin, c) {
                drawArc(
                    color = Color.White.copy(alpha = 0.95f),
                    startAngle = 0f,
                    sweepAngle = 100f,
                    useCenter = false,
                    topLeft = Offset(c.x - rr, c.y - rr),
                    size = Size(rr * 2f, rr * 2f),
                    style = Stroke(width = 2.dp.toPx(), cap = StrokeCap.Round)
                )
            }
        }
        val iconPx = 18.dp.toPx()
        val k = iconPx / 24f
        val iconColor = lerp(Color(0xFF8A8AA0), Color.White, level).copy(alpha = if (busy) 0.6f else 1f)
        withTransform({
            translate(c.x - iconPx / 2f, c.y - iconPx / 2f)
            scale(k, k, Offset.Zero)
        }) {
            drawPath(path = plane, color = iconColor, style = Fill)
            drawPath(
                path = fold,
                color = lerp(Color(0xFFD9D9E6), Color(0xFF5B21B6), level),
                style = Stroke(width = 1.6f, cap = StrokeCap.Round)
            )
        }
    }
}

@Composable
fun ExClipIconOld() {
    val clip = remember {
        PathParser().parsePathString(
            "m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"
        ).toPath()
    }
    Box(
        modifier = Modifier
            .size(38.dp)
            .clip(RoundedCornerShape(19.dp))
            .background(ExPurple.copy(alpha = 0.10f))
            .border(1.dp, ExPurple.copy(alpha = 0.22f), RoundedCornerShape(19.dp)),
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.size(20.dp)) {
            val k = size.minDimension / 24f
            withTransform({ scale(k, k, Offset.Zero) }) {
                drawPath(
                    path = clip,
                    color = ExPurple,
                    style = Stroke(width = 2f, cap = StrokeCap.Round, join = StrokeJoin.Round)
                )
            }
        }
    }
}

@Composable
fun ExClipIcon() {
    val clip = remember {
        PathParser().parsePathString(
            "m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"
        ).toPath()
    }
    Box(
        modifier = Modifier.size(44.dp),
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.size(28.dp)) {
            val k = size.minDimension / 24f
            withTransform({ scale(k, k, Offset.Zero) }) {
                drawPath(
                    path = clip,
                    brush = Brush.linearGradient(
                        colors = listOf(Color(0xFFA78BFA), Color(0xFF7C3AED), Color(0xFF5B21B6)),
                        start = Offset(2f, 2f),
                        end = Offset(22f, 22f)
                    ),
                    style = Stroke(width = 1.9f, cap = StrokeCap.Round, join = StrokeJoin.Round)
                )
            }
        }
    }
}
