package com.eclipsevex.ai

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.compose.ui.window.DialogWindowProvider

@Composable
fun ExMicIcon() {
    val paths = remember {
        listOf(
            "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z",
            "M19 10v2a7 7 0 0 1-14 0v-2",
            "M12 19v3"
        ).map { PathParser().parsePathString(it).toPath() }
    }
    Box(modifier = Modifier.size(44.dp), contentAlignment = Alignment.Center) {
        Canvas(modifier = Modifier.size(26.dp)) {
            val k = size.minDimension / 24f
            withTransform({ scale(k, k, Offset.Zero) }) {
                paths.forEach { p ->
                    drawPath(
                        path = p,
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
}

private fun speechErrorText(code: Int): String = when (code) {
    SpeechRecognizer.ERROR_NO_MATCH,
    SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "I didn't catch that. Tap the orb to try again."
    SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "Microphone permission is off. Allow it in Settings."
    SpeechRecognizer.ERROR_NETWORK,
    SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "The speech service needs a network connection."
    SpeechRecognizer.ERROR_RECOGNIZER_BUSY -> "The speech service is busy. Tap the orb to try again."
    SpeechRecognizer.ERROR_AUDIO -> "Couldn't read the microphone."
    else -> "Speech error ($code). Tap the orb to try again."
}

@Composable
fun VoiceModeOverlay(onClose: () -> Unit, onHeard: (String) -> Unit = {}) {
    val context = LocalContext.current
    var state by remember { mutableStateOf(VoiceState.Idle) }
    var level by remember { mutableStateOf(0f) }
    var caption by remember { mutableStateOf("Tap the orb and speak") }
    var hasPerm by remember {
        mutableStateOf(
            context.checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
        )
    }
    val heard by rememberUpdatedState(onHeard)
    val recognizer = remember {
        if (SpeechRecognizer.isRecognitionAvailable(context)) SpeechRecognizer.createSpeechRecognizer(context) else null
    }

    val startListening: () -> Unit = {
        val r = recognizer
        if (r == null) {
            caption = "Speech recognition isn't available on this phone. Install or enable the Google app's speech service."
        } else {
            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, context.packageName)
            }
            caption = "Listening…"
            state = VoiceState.Listening
            level = 0f
            r.startListening(intent)
        }
    }

    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        hasPerm = granted
        if (granted) startListening()
        else caption = "Microphone permission is needed to listen. Allow it, then tap the orb."
    }

    DisposableEffect(recognizer) {
        recognizer?.setRecognitionListener(object : RecognitionListener {
            override fun onReadyForSpeech(params: Bundle?) {}
            override fun onBeginningOfSpeech() {}
            override fun onRmsChanged(rmsdB: Float) {
                level = ((rmsdB + 2f) / 12f).coerceIn(0f, 1f)
            }
            override fun onBufferReceived(buffer: ByteArray?) {}
            override fun onEndOfSpeech() {
                level = 0f
                state = VoiceState.Thinking
            }
            override fun onError(error: Int) {
                level = 0f
                state = VoiceState.Idle
                caption = speechErrorText(error)
            }
            override fun onResults(results: Bundle?) {
                val t = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
                level = 0f
                state = VoiceState.Idle
                if (t.isNullOrBlank()) {
                    caption = "I didn't catch that. Tap the orb to try again."
                } else {
                    caption = t
                    heard(t)
                }
            }
            override fun onPartialResults(partialResults: Bundle?) {
                val t = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
                if (!t.isNullOrBlank()) caption = t
            }
            override fun onEvent(eventType: Int, params: Bundle?) {}
        })
        onDispose {
            recognizer?.cancel()
            recognizer?.destroy()
        }
    }

    LaunchedEffect(Unit) {
        if (hasPerm) startListening() else launcher.launch(Manifest.permission.RECORD_AUDIO)
    }

    Dialog(onDismissRequest = onClose, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        val view = LocalView.current
        SideEffect {
            (view.parent as? DialogWindowProvider)?.window?.apply {
                setLayout(
                    android.view.ViewGroup.LayoutParams.MATCH_PARENT,
                    android.view.ViewGroup.LayoutParams.MATCH_PARENT
                )
                setDimAmount(0f)
                setBackgroundDrawableResource(android.R.color.transparent)
                statusBarColor = 0xFF02030A.toInt()
                navigationBarColor = 0xFF02030A.toInt()
            }
        }
        VoiceScreen(
            state = state,
            level = level,
            caption = caption,
            onClose = onClose,
            onOrbTap = {
                when (state) {
                    VoiceState.Listening -> recognizer?.stopListening()
                    VoiceState.Idle ->
                        if (hasPerm) startListening() else launcher.launch(Manifest.permission.RECORD_AUDIO)
                    else -> {}
                }
            }
        )
    }
}
