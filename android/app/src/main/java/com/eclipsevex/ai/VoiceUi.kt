package com.eclipsevex.ai

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin
import kotlin.random.Random

enum class VoiceState { Idle, Listening, Thinking, Speaking }

private class Spark(val a: Float, val d: Float, val s: Float, val p: Float, val w: Float, val warm: Boolean)

private fun DrawScope.blob(p: Offset, r: Float, col: Color, a: Float) {
    drawCircle(
        brush = Brush.radialGradient(colors = listOf(col.copy(alpha = a), Color.Transparent), center = p, radius = r),
        radius = r,
        center = p
    )
}

private fun DrawScope.ribbon(c: Offset, R: Float, rot: Float, start: Float, sweep: Float, col: Color, a: Float, w: Float) {
    rotate(rot, c) {
        drawArc(
            color = col.copy(alpha = a),
            startAngle = start,
            sweepAngle = sweep,
            useCenter = false,
            topLeft = Offset(c.x - R * 0.98f, c.y - R * 0.42f),
            size = Size(R * 1.96f, R * 0.84f),
            style = Stroke(width = w, cap = StrokeCap.Round)
        )
    }
}

@Composable
fun VoiceOrb(state: VoiceState, level: Float, modifier: Modifier = Modifier) {
    val sparks = remember {
        val r = Random(7)
        List(70) {
            val g = (r.nextFloat() + r.nextFloat() + r.nextFloat()) / 3f
            Spark(
                r.nextFloat() * 6.2832f,
                abs(g - 0.5f) * 2f * 0.95f + r.nextFloat() * 0.05f,
                0.6f + r.nextFloat() * 1.4f,
                r.nextFloat() * 6.2832f,
                (0.05f + r.nextFloat() * 0.18f) * (if (r.nextBoolean()) 1f else -1f),
                r.nextBoolean()
            )
        }
    }
    var phase by remember { mutableStateOf(0f) }
    var clock by remember { mutableStateOf(0f) }
    val speed by rememberUpdatedState(
        when (state) {
            VoiceState.Thinking -> 3.2f
            VoiceState.Speaking -> 1.6f
            VoiceState.Listening -> 1.0f
            VoiceState.Idle -> 0.5f
        }
    )
    LaunchedEffect(Unit) {
        var last = 0L
        while (true) {
            withFrameNanos { n ->
                val dt = if (last == 0L) 0f else (n - last) / 1_000_000_000f
                last = n
                phase += dt * speed
                clock += dt
            }
        }
    }
    val lv by animateFloatAsState(level.coerceIn(0f, 1f), tween(90), label = "voiceLevel")
    val awake by animateFloatAsState(if (state == VoiceState.Idle) 0.55f else 1f, tween(400), label = "voiceAwake")

    Canvas(modifier = modifier.size(300.dp)) {
        val c = center
        val pulse = when (state) {
            VoiceState.Listening -> 1f + lv * 0.08f
            VoiceState.Speaking -> 1f + 0.035f * sin(clock * 7f) + 0.02f * sin(clock * 11f)
            VoiceState.Thinking -> 1f + 0.015f * sin(clock * 4f)
            VoiceState.Idle -> 1f + 0.012f * sin(clock * 1.5f)
        }
        val R = size.minDimension * 0.30f * pulse
        val breathe = 0.5f + 0.5f * sin(clock * 1.6f)
        val glowA = (0.22f + 0.12f * breathe +
            (if (state == VoiceState.Listening) lv * 0.25f else 0f) +
            (if (state == VoiceState.Speaking) 0.12f else 0f)) * awake

        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color(0xFF28DCCB).copy(alpha = glowA), Color.Transparent),
                center = c,
                radius = R * 1.9f
            ),
            radius = R * 1.9f,
            center = c
        )

        val inner = Path().apply { addOval(Rect(center = c, radius = R - 2.dp.toPx())) }
        clipPath(inner) {
            drawRect(Color(0xFF03040A))
            blob(Offset(c.x - R * 0.40f + sin(clock * 0.5f) * R * 0.12f, c.y - R * 0.50f + cos(clock * 0.4f) * R * 0.08f), R * 0.95f, Color(0xFF9640E1), 0.55f * awake)
            blob(Offset(c.x + R * 0.55f + cos(clock * 0.45f) * R * 0.10f, c.y - R * 0.02f + sin(clock * 0.5f) * R * 0.12f), R * 0.90f, Color(0xFF3C69F0), 0.42f * awake)
            blob(Offset(c.x - R * 0.10f, c.y + R * 0.70f), R * 0.80f, Color(0xFF1EAABE), 0.30f * awake)

            ribbon(c, R, -30f + phase * 14f, 200f + phase * 18f, 165f, Color(0xFF78DCE6), 0.55f * awake, 2.4.dp.toPx())
            ribbon(c, R, -30f + phase * 14f, 200f + phase * 18f, 165f, Color(0xFF5A78FF), 0.14f * awake, 14.dp.toPx())
            ribbon(c, R, 32f - phase * 10f, 20f + phase * 12f, 190f, Color(0xFFC896FF), 0.50f * awake, 2.dp.toPx())
            ribbon(c, R, 32f - phase * 10f, 20f + phase * 12f, 190f, Color(0xFF9650E6), 0.14f * awake, 12.dp.toPx())

            val cc = Offset(c.x - R * 0.03f, c.y - R * 0.10f)
            sparks.forEach { s ->
                val ang = s.a + clock * s.w * (if (state == VoiceState.Thinking) 3f else 1f)
                val p = Offset(cc.x + cos(ang) * s.d * R, cc.y + sin(ang) * s.d * R * 0.85f)
                val tw = 0.3f + 0.7f * abs(sin(clock * 1.7f + s.p))
                val col = if (s.warm) Color(0xFFFFCDF0) else Color(0xFFE2AAFF)
                drawCircle(col.copy(alpha = 0.18f * tw * awake), s.s.dp.toPx() * 3f, p)
                drawCircle(col.copy(alpha = tw * awake), s.s.dp.toPx() * 0.9f, p)
            }

            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(Color.Transparent, Color(0xFF28C8BE).copy(alpha = 0.22f)),
                    center = c,
                    radius = R
                ),
                radius = R,
                center = c
            )
        }

        drawCircle(
            brush = Brush.linearGradient(
                colors = listOf(Color(0xFF9CFFF2), Color(0xFF32C8C8), Color(0xFF5AE6E6)),
                start = Offset(c.x - R, c.y),
                end = Offset(c.x + R, c.y)
            ),
            radius = R,
            center = c,
            style = Stroke(3.5.dp.toPx()),
            alpha = awake
        )
        drawCircle(Color(0xFF46E6D7).copy(alpha = 0.14f), R - 6.dp.toPx(), c, style = Stroke(8.dp.toPx()))

        val hr = R - 3.dp.toPx()
        fun hl(start: Float, sweep: Float, a: Float, w: Float) {
            drawArc(
                color = Color(0xFFEBFFFC).copy(alpha = a * awake),
                startAngle = start,
                sweepAngle = sweep,
                useCenter = false,
                topLeft = Offset(c.x - hr, c.y - hr),
                size = Size(hr * 2f, hr * 2f),
                style = Stroke(width = w, cap = StrokeCap.Round)
            )
        }
        hl(150f + sin(clock * 0.3f) * 4f, 62f, 0.85f, 6.dp.toPx())
        hl(300f, 40f, 0.50f, 4.dp.toPx())
        hl(25f, 46f, 0.40f, 3.dp.toPx())

        if (state == VoiceState.Thinking) {
            val orr = R + 9.dp.toPx()
            rotate(phase * 70f, c) {
                drawArc(
                    color = Color(0xFFBFFFF6).copy(alpha = 0.9f),
                    startAngle = 0f,
                    sweepAngle = 70f,
                    useCenter = false,
                    topLeft = Offset(c.x - orr, c.y - orr),
                    size = Size(orr * 2f, orr * 2f),
                    style = Stroke(width = 2.5.dp.toPx(), cap = StrokeCap.Round)
                )
            }
        }
    }
}

@Composable
fun VoiceScreen(
    state: VoiceState,
    level: Float,
    caption: String,
    onClose: () -> Unit,
    onOrbTap: () -> Unit
) {
    val label = when (state) {
        VoiceState.Idle -> "Tap to talk"
        VoiceState.Listening -> "Listening"
        VoiceState.Thinking -> "Thinking"
        VoiceState.Speaking -> "Speaking"
    }
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF02030A))
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        BasicText(
            "ECLIPSEVEX AI",
            style = TextStyle(color = Color(0xFF9CFFF2), fontSize = 13.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 2.sp),
            modifier = Modifier.align(Alignment.TopStart).padding(20.dp)
        )
        Box(
            modifier = Modifier.align(Alignment.TopEnd).padding(12.dp).size(44.dp).clickable { onClose() },
            contentAlignment = Alignment.Center
        ) {
            Canvas(Modifier.size(18.dp)) {
                val w = 2.dp.toPx()
                drawLine(Color(0xFF9FB0C3), Offset(0f, 0f), Offset(size.width, size.height), w, StrokeCap.Round)
                drawLine(Color(0xFF9FB0C3), Offset(size.width, 0f), Offset(0f, size.height), w, StrokeCap.Round)
            }
        }
        Column(
            modifier = Modifier.align(Alignment.Center),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Box(
                modifier = Modifier.clickable(
                    interactionSource = remember { MutableInteractionSource() },
                    indication = null
                ) { onOrbTap() }
            ) { VoiceOrb(state, level) }
            Spacer(Modifier.height(18.dp))
            BasicText(label, style = TextStyle(color = Color(0xFFB8FFF4), fontSize = 20.sp, fontWeight = FontWeight.Medium))
            Spacer(Modifier.height(10.dp))
            BasicText(
                caption,
                style = TextStyle(color = Color(0xFF8A9AAE), fontSize = 14.sp, textAlign = TextAlign.Center),
                maxLines = 4,
                modifier = Modifier.padding(horizontal = 32.dp)
            )
        }
    }
}

@Composable
fun VoiceScreenPreview(onClose: () -> Unit) {
    var st by remember { mutableStateOf(VoiceState.Listening) }
    var lvl by remember { mutableStateOf(0f) }
    LaunchedEffect(st) {
        while (true) {
            lvl = if (st == VoiceState.Listening) 0.3f + 0.5f * abs(sin(System.nanoTime() / 2.2e8f)) else 0f
            delay(60)
        }
    }
    VoiceScreen(
        state = st,
        level = lvl,
        caption = "Preview mode: tap the orb to switch state",
        onClose = onClose,
        onOrbTap = {
            st = when (st) {
                VoiceState.Idle -> VoiceState.Listening
                VoiceState.Listening -> VoiceState.Thinking
                VoiceState.Thinking -> VoiceState.Speaking
                VoiceState.Speaking -> VoiceState.Listening
            }
        }
    )
}
