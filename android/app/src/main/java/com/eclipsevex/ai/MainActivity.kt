package com.eclipsevex.ai
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.BlurredEdgeTreatment
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.foundation.Canvas
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.window.Dialog
import androidx.compose.material3.Surface
import androidx.compose.material3.AlertDialog
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.text.ClickableText
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.foundation.layout.imePadding

import android.content.Context
import java.io.File
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
import android.net.Uri
import android.provider.OpenableColumns
import android.os.Bundle
import android.webkit.WebView
import androidx.compose.foundation.horizontalScroll
import android.webkit.WebViewClient
import android.content.Intent
import android.util.Patterns
import androidx.activity.ComponentActivity
import androidx.core.view.WindowCompat
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.compose.setContent
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.foundation.gestures.animateScrollBy
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.offset
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.IntOffset
import kotlin.math.roundToInt
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.rememberLazyListState
import kotlinx.coroutines.flow.collectLatest
import androidx.compose.foundation.gestures.scrollBy
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Divider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import android.widget.TextView
import android.widget.Toast
import android.content.ClipboardManager
import android.content.ClipData
import android.view.MotionEvent
import android.text.style.URLSpan
import android.text.Spannable
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.AnnotatedString
import io.noties.markwon.ext.tables.TablePlugin
import io.noties.markwon.linkify.LinkifyPlugin
import io.noties.markwon.ext.latex.JLatexMathPlugin
import io.noties.markwon.inlineparser.MarkwonInlineParserPlugin
import io.noties.markwon.Markwon
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.zip.ZipInputStream

private const val API_BASE_URL = "http://127.0.0.1:3000"

private var EclipseBackground by mutableStateOf(Color(0xFF08070D))
private var EclipseCard by mutableStateOf(Color(0xFF121119))
private var EclipseInput by mutableStateOf(Color(0xFF09080D))
private var EclipseBorder by mutableStateOf(Color(0xFF292733))
private var EclipseText by mutableStateOf(Color(0xFFF7F5FA))
private var EclipseMuted by mutableStateOf(Color(0xFF85818F))
private var EclipsePurple by mutableStateOf(Color(0xFF7138FF))
private var EclipsePink by mutableStateOf(Color(0xFFB14BEB))

private fun applyEclipsePalette(
    mode: EclipseThemeMode,
    systemDark: Boolean
) {
    val actualMode =
        if (mode == EclipseThemeMode.SYSTEM) {
            if (systemDark) {
                EclipseThemeMode.DARK
            } else {
                EclipseThemeMode.LIGHT
            }
        } else {
            mode
        }

    when (actualMode) {
        EclipseThemeMode.LIGHT -> {
            EclipseBackground = Color(0xFFF6F7FB)
            EclipseCard = Color(0xFFFFFFFF)
            EclipseInput = Color(0xFFF0F2F7)
            EclipseBorder = Color(0xFFDDE1EA)
            EclipseText = Color(0xFF151821)
            EclipseMuted = Color(0xFF667085)
            EclipsePurple = Color(0xFF5B3DF5)
            EclipsePink = Color(0xFF9B51E0)
        }

        EclipseThemeMode.DARK -> {
            EclipseBackground = Color(0xFF0A0D12)
            EclipseCard = Color(0xFF131923)
            EclipseInput = Color(0xFF0D1118)
            EclipseBorder = Color(0xFF283142)
            EclipseText = Color(0xFFF4F7FB)
            EclipseMuted = Color(0xFF8C96A8)
            EclipsePurple = Color(0xFF6D7CFF)
            EclipsePink = Color(0xFF9D8CFF)
        }

        EclipseThemeMode.AI -> {
            EclipseBackground = Color(0xFF08070D)
            EclipseCard = Color(0xFF121119)
            EclipseInput = Color(0xFF09080D)
            EclipseBorder = Color(0xFF292733)
            EclipseText = Color(0xFFF7F5FA)
            EclipseMuted = Color(0xFF85818F)
            EclipsePurple = Color(0xFF7138FF)
            EclipsePink = Color(0xFFB14BEB)
        }

        EclipseThemeMode.SYSTEM -> Unit
    }
}

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        eclipseStartCommandApproval(this) // ECLIPSE_CMD_APPROVAL
        // ECLIPSE_CRASH_LOGGER: saves an app crash stack trace to Downloads/ECLIPSEVEX
        run {
            val eclipsePrevHandler = Thread.getDefaultUncaughtExceptionHandler()
            val eclipseAppContext = applicationContext
            Thread.setDefaultUncaughtExceptionHandler { eclipseThread, eclipseError ->
                try {
                    val eclipseTrace = java.io.StringWriter()
                    eclipseError.printStackTrace(java.io.PrintWriter(eclipseTrace))
                    val eclipseReport = "ECLIPSEVEX crash\nTime: " + java.util.Date() +
                        "\nThread: " + eclipseThread.name + "\n\n" +
                        eclipseTrace.toString().take(20000)
                    createEclipseTextArtifactMediaStore(
                        eclipseAppContext,
                        "eclipsevex-crash-" + System.currentTimeMillis() + ".txt",
                        "text/plain",
                        eclipseReport
                    )
                } catch (_: Throwable) {
                }
                eclipsePrevHandler?.uncaughtException(eclipseThread, eclipseError)
            }
        }

        WindowCompat.setDecorFitsSystemWindows(window, false)

        setContent {
            MaterialTheme {
                EclipsevexApp()
            }
        }
    }
}

@Composable
private fun EclipsevexApp() {
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()

    var loggedIn by remember {
        mutableStateOf(loadSession(context) != null)
    }

    if (loggedIn) {
        ChatScreen(
            onLogout = {
                clearSession(context)
                loggedIn = false
            }
        )
    } else {
        LoginScreen(
            onLoginSuccess = {
                loggedIn = true
            },
            scope = scope
        )
    }
}

@Composable
private fun LoginScreen(
    onLoginSuccess: () -> Unit,
    scope: kotlinx.coroutines.CoroutineScope
) {
    val context = androidx.compose.ui.platform.LocalContext.current

    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }

    val credentialManager = remember {
        CredentialManager.create(context)
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(EclipseBackground)
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 12.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Spacer(modifier = Modifier.height(8.dp))

            Box(
                modifier = Modifier
                    .size(76.dp)
                    .clip(RoundedCornerShape(22.dp))
                    .background(
                        Brush.linearGradient(
                            listOf(
                                EclipsePurple,
                                EclipsePink
                            )
                        )
                    ),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "E",
                    color = Color.White,
                    fontSize = 38.sp,
                    fontWeight = FontWeight.Bold
                )
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = "ECLIPSEVEX AI",
                color = EclipseText,
                fontSize = 26.sp,
                fontWeight = FontWeight.Bold
            )

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = "Sign in to your AI workspace",
                color = EclipseMuted,
                fontSize = 15.sp
            )

            Spacer(modifier = Modifier.height(12.dp))

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(22.dp))
                    .background(EclipseCard)
                    .border(
                        width = 1.dp,
                        color = Color(0xFF272530),
                        shape = RoundedCornerShape(22.dp)
                    )
                    .padding(14.dp)
            ) {

                Text(
                    text = "Email",
                    color = EclipseText,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.SemiBold
                )

                Spacer(modifier = Modifier.height(6.dp))

                OutlinedTextField(
                    value = email,
                    onValueChange = {
                        email = it
                        error = null
                    },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    placeholder = {
                        Text(
                            "you@example.com",
                            color = Color(0xFF55515E)
                        )
                    },
                    colors = eclipseTextFieldColors()
                )

                Spacer(modifier = Modifier.height(8.dp))

                Text(
                    text = "Password",
                    color = EclipseText,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.SemiBold
                )

                Spacer(modifier = Modifier.height(6.dp))

                OutlinedTextField(
                    value = password,
                    onValueChange = {
                        password = it
                        error = null
                    },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    visualTransformation = PasswordVisualTransformation(),
                    placeholder = {
                        Text(
                            "At least 8 characters",
                            color = Color(0xFF55515E)
                        )
                    },
                    colors = eclipseTextFieldColors()
                )

                Spacer(modifier = Modifier.height(16.dp))

                Button(
                    onClick = {
                        if (!Patterns.EMAIL_ADDRESS.matcher(email.trim()).matches()) {
                            error = "Enter a valid email address"
                            return@Button
                        }

                        if (password.length < 8) {
                            error = "Password must be at least 8 characters"
                            return@Button
                        }

                        loading = true
                        error = null

                        scope.launch {
                            try {
                                val result = withContext(Dispatchers.IO) {
                                    loginWithEmail(
                                        email = email.trim(),
                                        password = password
                                    )
                                }

                                saveSession(context, result.token)

                                loading = false
                                onLoginSuccess()
                            } catch (e: Exception) {
                                loading = false
                                error = e.message ?: "Sign in failed"
                            }
                        }
                    },
                    enabled = !loading,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = EclipsePurple
                    )
                ) {
                    if (loading) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(23.dp),
                            color = Color.White,
                            strokeWidth = 2.dp
                        )
                    } else {
                        Text(
                            "Sign in",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Divider(
                        modifier = Modifier.weight(1f),
                        color = EclipseBorder
                    )

                    Text(
                        text = "OR",
                        modifier = Modifier.padding(horizontal = 16.dp),
                        color = EclipseMuted,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold
                    )

                    Divider(
                        modifier = Modifier.weight(1f),
                        color = EclipseBorder
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                Button(
                    onClick = {
                        loading = true
                        error = null

                        scope.launch {
                            try {
                                val googleIdToken = getGoogleIdToken(
                                    context = context,
                                    credentialManager = credentialManager
                                )

                                val result = withContext(Dispatchers.IO) {
                                    loginWithGoogle(googleIdToken)
                                }

                                saveSession(context, result.token)

                                loading = false
                                onLoginSuccess()
                            } catch (e: Exception) {
                                loading = false
                                error = "${e::class.java.name}: ${e.message ?: "Google sign-in failed"}"
                            }
                        }
                    },
                    enabled = !loading,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Color(0xFF17161D),
                        contentColor = EclipseText
                    )
                ) {
                    Text(
                        text = "G",
                        color = Color(0xFF4285F4),
                        fontSize = 23.sp,
                        fontWeight = FontWeight.Bold
                    )

                    Spacer(modifier = Modifier.width(10.dp))

                    Text(
                        "Continue with Google",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                if (error != null) {
                    Spacer(modifier = Modifier.height(12.dp))

                    Text(
                        text = error!!,
                        color = Color(0xFFFF7187),
                        fontSize = 14.sp,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth()
                    )
                }

                Spacer(modifier = Modifier.height(16.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        "Don't have an account?",
                        color = EclipseMuted,
                        fontSize = 14.sp
                    )

                    TextButton(
                        onClick = {
                            error = "Account registration will be connected next."
                        }
                    ) {
                        Text(
                            "Create one",
                            color = EclipsePink,
                            fontWeight = FontWeight.Bold,
                            fontSize = 14.sp
                        )
                    }
                }

                Spacer(modifier = Modifier.height(6.dp))

                Text(
                    text = "Your password is never stored by the frontend.",
                    color = Color(0xFF67636F),
                    fontSize = 13.sp,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth()
                )
            }

            Spacer(modifier = Modifier.height(30.dp))
        }
    }
}

@Composable
private fun eclipseTextFieldColors() =
    OutlinedTextFieldDefaults.colors(
        focusedContainerColor = EclipseInput,
        unfocusedContainerColor = EclipseInput,
        disabledContainerColor = EclipseInput,
        focusedBorderColor = EclipsePurple,
        unfocusedBorderColor = EclipseBorder,
        focusedTextColor = EclipseText,
        unfocusedTextColor = EclipseText,
        cursorColor = EclipsePurple
    )



private fun detectEclipseImageAspectRatio(
    request: String
): Pair<Int, Int> {
    val q = request.lowercase()

    val ratios = listOf(
        "16:9" to (1536 to 864),
        "9:16" to (864 to 1536),
        "4:3" to (1280 to 960),
        "3:4" to (960 to 1280),
        "3:2" to (1440 to 960),
        "2:3" to (960 to 1440),
        "1:1" to (1024 to 1024)
    )

    for ((label, size) in ratios) {
        if (q.contains(label)) {
            return size
        }
    }

    return when {
        q.contains("landscape") ||
        q.contains("wide screen") ||
        q.contains("widescreen") ->
            1536 to 864

        q.contains("portrait") ||
        q.contains("vertical") ->
            864 to 1536

        q.contains("square") ->
            1024 to 1024

        else ->
            1024 to 1024
    }
}


private fun isEclipseWorkspaceTask(request: String): Boolean {
    val q = request
        .lowercase()
        .replace(Regex("\\s+"), " ")
        .trim()

    if (q.isBlank()) return false

    // Explicit project/workspace language is always a strong signal.
    val explicitSignals = listOf(
        "workspace",
        "working directory",
        "working folder",
        "project",
        "codebase",
        "repository",
        "repo",
        "write files",
        "write the files",
        "create files",
        "create the files",
        "edit files",
        "edit the files",
        "modify files",
        "modify the files",
        "run the build",
        "run build",
        "production build",
        "build and validate",
        "build and test",
        "run tests",
        "run test",
        "run validation",
        "validate the project",
        "verify the project",
        "inspect the workspace",
        "inspect the current workspace",
        "read the files",
        "read files",
        "fix any errors",
        "fix the errors",
        "fix any issues",
        "fix the issues"
    )

    if (explicitSignals.any { q.contains(it) }) {
        return true
    }

    // Natural-language implementation requests.
    // These are intentionally broad because a selected project gives
    // the request a concrete workspace target.
    val implementationVerbs = listOf(
        "create",
        "build",
        "make",
        "develop",
        "design",
        "implement",
        "modify",
        "update",
        "edit",
        "add",
        "change",
        "fix",
        "improve",
        "redesign",
        "refactor",
        "convert",
        "rewrite"
    )

    val projectTargets = listOf(
        "website",
        "web site",
        "landing page",
        "webpage",
        "web page",
        "frontend",
        "front end",
        "ui",
        "interface",
        "dashboard",
        "web app",
        "web application",
        "application",
        "app",
        "component",
        "page",
        "screen",
        "html",
        "css",
        "javascript",
        "typescript",
        "react",
        "code",
        "feature",
        "functionality"
    )

    val hasImplementationVerb =
        implementationVerbs.any { q.contains(it) }

    val hasProjectTarget =
        projectTargets.any { q.contains(it) }

    if (hasImplementationVerb && hasProjectTarget) {
        return true
    }

    // Direct file-generation requests.
    val fileSignals = listOf(
        "create an html file",
        "make an html file",
        "write an html file",
        "create a css file",
        "make a css file",
        "write a css file",
        "create a javascript file",
        "create a js file",
        "make a javascript file",
        "make a js file",
        "write a javascript file",
        "write a js file",
        "create a json file",
        "make a json file",
        "write a json file",
        "create a csv file",
        "make a csv file",
        "write a csv file",
        "create a text file",
        "make a text file",
        "write a text file"
    )

    return fileSignals.any { q.contains(it) }
}


private fun isEclipseImageEditRequest(request: String): Boolean {
    val q = request.lowercase().replace(Regex("\\s+"), " ").trim()
    if (q.isBlank()) return false

    // Explicit edit intent; require an image-editing action, not just image terminology.
    val editAction = Regex(
        "\\b(edit|modify|change|adjust|alter|transform|replace|remove|add|brighten|darken|recolor|retouch|enhance|make it|turn it|convert it|update the image|update this image|change the image|change this image)\\b",
        RegexOption.IGNORE_CASE
    )
    val imageReference = Regex(
        "\\b(image|picture|photo|photograph|background|colors?|lighting|style|previous|latest|last one|this one|it|that)\\b",
        RegexOption.IGNORE_CASE
    )
    val newImageIntent = Regex(
        "\\b(generate|create|draw|design|render|illustrate|visualize)\\b",
        RegexOption.IGNORE_CASE
    )

    return editAction.containsMatchIn(q) &&
        imageReference.containsMatchIn(q) &&
        !newImageIntent.containsMatchIn(q)
}

private fun isEclipseImageRequest(request: String): Boolean {
    // Explicit slash command always takes priority over semantic classifiers.
    if (Regex("^/image\\s+\\S", RegexOption.IGNORE_CASE)
            .containsMatchIn(request.trim())) {
        return true
    }

    if (isEclipseWorkspaceTask(request)) {
        return false
    }

    val q = request
        .lowercase()
        .replace(Regex("\\s+"), " ")
        .trim()

    /*
     * IMPORTANT:
     * Negative instructions must NEVER trigger image generation.
     *
     * Examples:
     * "Do not generate an image"
     * "Don't create a picture"
     * "Do not draw anything"
     * "Return text only, no image"
     * "Without generating an image"
     */
    val negativeImageIntent =
        Regex(
            "\\b(do not|don't|dont|do not want|no|without|avoid)\\b" +
                ".{0,80}\\b(generate|create|make|draw|design|render|illustrate|visualize)\\b" +
                ".{0,80}\\b(image|images|picture|pictures|photo|photos|illustration|illustrations|poster|wallpaper|logo|artwork|portrait|thumbnail|banner|cover art)\\b",
            RegexOption.IGNORE_CASE
        ).containsMatchIn(q) ||
        Regex(
            "\\b(do not|don't|dont|no|without|avoid)\\b" +
                ".{0,80}\\b(image|images|picture|pictures|photo|photos|illustration|illustrations|poster|wallpaper|logo|artwork|portrait|thumbnail|banner|cover art)\\b",
            RegexOption.IGNORE_CASE
        ).containsMatchIn(q) ||
        q.contains("return text only") ||
        q.contains("text only") ||
        q.contains("no image") ||
        q.contains("no images")

    if (negativeImageIntent) {
        return false
    }

    /*
     * Positive image requests require explicit image terminology.
     */
    val imageType =
        Regex(
            "\\b(image|images|picture|pictures|photo|photos|illustration|illustrations|" +
                "poster|wallpaper|logo|artwork|portrait|thumbnail|banner|cover art)\\b",
            RegexOption.IGNORE_CASE
        ).containsMatchIn(q)

    if (!imageType) {
        return false
    }

    val imageAction =
        Regex(
            "\\b(generate|create|make|draw|design|render|illustrate|visualize)\\b",
            RegexOption.IGNORE_CASE
        ).containsMatchIn(q)

    return imageAction
}

private fun eclipseImagePrompt(request: String): String {
    return request.trim().replace(
        Regex("^/image\\s*", RegexOption.IGNORE_CASE),
        ""
    ).trim()
}

private fun isEclipseArtifactRequest(request: String): Boolean {
    val q = request
        .lowercase()
        .replace(Regex("\\s+"), " ")
        .trim()

    val explicitFileExtension =
        Regex(
            """\b[\w.-]+\.(pdf|md|markdown|txt|csv|json|html?)\b""",
            RegexOption.IGNORE_CASE
        ).containsMatchIn(request)

    val fileIntent =
        q.contains("as a file") ||
        q.contains("as file") ||
        q.contains("into a file") ||
        q.contains("into file") ||
        q.contains("as a document") ||
        q.contains("into a document") ||
        q.contains("give me this file") ||
        q.contains("give this to me as") ||
        q.contains("save this") ||
        q.contains("save it") ||
        q.contains("export this") ||
        q.contains("export it") ||
        q.contains("download this") ||
        q.contains("download it") ||
        q.contains("create a file") ||
        q.contains("create file") ||
        q.contains("make a file") ||
        q.contains("make file") ||
        q.contains("generate a file") ||
        q.contains("generate file") ||
        q.contains("create a document") ||
        q.contains("make a document") ||
        q.contains("generate a document") ||
        q.contains("file with this") ||
        q.contains("document with this") ||
        explicitFileExtension

    if (isEclipseWorkspaceTask(request)) {
        return false
    }

    return fileIntent
}

private fun extractEclipseArtifactFileName(request: String): String? {
    val match = Regex(
        """\b([A-Za-z0-9][A-Za-z0-9._-]*\.(?:pdf|md|markdown|txt|csv|json|html?))\b""",
        RegexOption.IGNORE_CASE
    ).find(request)

    return match?.groupValues?.getOrNull(1)
}

private fun extractEclipseArtifactContent(
    response: String
): String {
    val markdownBlock =
        Regex(
            "```(?:markdown|md)\\s*([\\s\\S]*?)```",
            RegexOption.IGNORE_CASE
        ).find(response)

    if (markdownBlock != null) {
        return markdownBlock
            .groupValues[1]
            .trim()
    }

    val latexBlock =
        Regex(
            "```latex\\s*([\\s\\S]*?)```",
            RegexOption.IGNORE_CASE
        ).find(response)

    if (latexBlock != null) {
        return latexBlock
            .groupValues[1]
            .trim()
    }

    val pythonBlock =
        Regex(
            "```python\\s*([\\s\\S]*?)```",
            RegexOption.IGNORE_CASE
        ).find(response)

    if (pythonBlock != null) {
        return response
            .substringBefore(
                "```python",
                response
            )
            .trim()
    }

    return response
        .substringBefore(
            "###",
            response
        )
        .trim()
}

private fun cleanEclipseArtifactContent(
    content: String
): String {
    return content
        .replace(
            Regex("```[A-Za-z0-9_+#.-]*"),
            ""
        )
        .replace("```", "")
        .trim()
}

private data class EclipseGeneratedArtifact(
    val uri: android.net.Uri,
    val name: String,
    val mimeType: String
)

private fun detectArtifactType(request: String): String? {
    val q = request.lowercase()

    return when {
        q.contains("pdf") -> "pdf"
        q.contains("csv") -> "csv"
        q.contains("json") -> "json"
        q.contains("html") || q.contains("web page") -> "html"
        q.contains("markdown") || q.contains(".md") -> "md"
        q.contains("text file") || q.contains(".txt") -> "txt"
        isEclipseArtifactRequest(request) -> "md"
        else -> null
    }
}

private fun eclipseSafeFileName(name: String): String {
    return name
        .replace(Regex("[^A-Za-z0-9._-]"), "_")
        .trim('_')
        .ifBlank { "eclipsevex_file" }
}

private fun createEclipseTextArtifact(
    context: android.content.Context,
    name: String,
    mimeType: String,
    content: String
): EclipseGeneratedArtifact? {
    createEclipseTextArtifactMediaStore(context, name, mimeType, content)?.let { return it }
    // Public Downloads write failed. Pasted text only needs to be readable by
    // the app itself, so keep it in app-private cache instead of failing.
    if (!mimeType.startsWith("text/plain")) return null
    return try {
        val dir = java.io.File(context.cacheDir, "pasted").apply { mkdirs() }
        val safe = name.replace(Regex("[^A-Za-z0-9._-]"), "_").ifBlank { "pasted.txt" }
        val file = java.io.File(dir, "${System.currentTimeMillis()}-$safe")
        file.writeText(content, Charsets.UTF_8)
        android.util.Log.i(
            "EclipsePasteAttachment",
            "Fallback saved in app cache: name=$name, chars=${content.length}"
        )
        EclipseGeneratedArtifact(
            uri = android.net.Uri.fromFile(file),
            name = name,
            mimeType = mimeType
        )
    } catch (e: Exception) {
        android.util.Log.e("EclipsePasteAttachment", "Fallback save failed", e)
        null
    }
}

private fun createEclipseTextArtifactMediaStore(
    context: android.content.Context,
    name: String,
    mimeType: String,
    content: String
): EclipseGeneratedArtifact? {
    val tag = "EclipsePasteAttachment"

    return try {
        val resolver = context.contentResolver

        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
            val values = android.content.ContentValues().apply {
                put(
                    android.provider.MediaStore.MediaColumns.DISPLAY_NAME,
                    name
                )
                put(
                    android.provider.MediaStore.MediaColumns.MIME_TYPE,
                    mimeType
                )
                put(
                    android.provider.MediaStore.MediaColumns.RELATIVE_PATH,
                    android.os.Environment.DIRECTORY_DOWNLOADS +
                        "/ECLIPSEVEX"
                )
                put(
                    android.provider.MediaStore.MediaColumns.IS_PENDING,
                    1
                )
            }

            val uri = resolver.insert(
                android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                values
            ) ?: throw java.io.IOException(
                "MediaStore insert returned null"
            )

            try {
                val output = resolver.openOutputStream(uri)
                    ?: throw java.io.IOException(
                        "MediaStore output stream returned null"
                    )

                output.use {
                    it.write(content.toByteArray(Charsets.UTF_8))
                    it.flush()
                }

                val completed = android.content.ContentValues().apply {
                    put(
                        android.provider.MediaStore.MediaColumns.IS_PENDING,
                        0
                    )
                }

                val updated = resolver.update(uri, completed, null, null)

                if (updated <= 0) {
                    throw java.io.IOException(
                        "MediaStore could not finalize the saved attachment"
                    )
                }

                android.util.Log.i(
                    tag,
                    "Attachment saved: name=$name, chars=${content.length}, bytes=${content.toByteArray(Charsets.UTF_8).size}"
                )

                EclipseGeneratedArtifact(
                    uri = uri,
                    name = name,
                    mimeType = mimeType
                )
            } catch (e: Exception) {
                try {
                    resolver.delete(uri, null, null)
                } catch (cleanup: Exception) {
                    android.util.Log.w(
                        tag,
                        "Failed to clean up incomplete attachment",
                        cleanup
                    )
                }
                throw e
            }
        } else {
            val directory = context.getExternalFilesDir(
                android.os.Environment.DIRECTORY_DOWNLOADS
            ) ?: throw java.io.IOException(
                "App-specific Downloads directory is unavailable"
            )

            if (!directory.exists() && !directory.mkdirs()) {
                throw java.io.IOException(
                    "Could not create app-specific Downloads directory"
                )
            }

            val file = java.io.File(directory, name)

            file.outputStream().use {
                it.write(content.toByteArray(Charsets.UTF_8))
                it.flush()
            }

            android.util.Log.i(
                tag,
                "Attachment saved: name=$name, chars=${content.length}, bytes=${file.length()}"
            )

            EclipseGeneratedArtifact(
                uri = android.net.Uri.fromFile(file),
                name = name,
                mimeType = mimeType
            )
        }
    } catch (e: Exception) {
        android.util.Log.e(
            "EclipsePasteAttachment",
            "Failed to save pasted attachment: name=$name, chars=${content.length}",
            e
        )
        null
    }
}

private fun detectPastedCodeExtension(content: String): String {
    val trimmed = content.trimStart()

    return when {
        trimmed.startsWith("{") || trimmed.startsWith("[") -> "json"
        Regex("""(?m)^\s*(fun|class|object|data class|val|var|package)\b""").containsMatchIn(content) -> "kt"
        Regex("""(?m)^\s*(public|private|protected)?\s*(class|interface|enum)\s+\w+""").containsMatchIn(content) -> "java"
        Regex("""(?m)^\s*(def|class)\s+\w+|^\s*import\s+\w+""").containsMatchIn(content) -> "py"
        Regex("""(?m)^\s*(const|let|var)\s+\w+|=>|console\.log\s*\(""").containsMatchIn(content) -> "js"
        Regex("""(?is)<(!DOCTYPE|html|head|body|div|script|style)\b""").containsMatchIn(content) -> "html"
        Regex("""(?m)^\s*[.#]?[A-Za-z_-][\w-]*\s*\{[^}]*\}""").containsMatchIn(content) -> "css"
        Regex("""(?i)\b(SELECT|INSERT\s+INTO|UPDATE|DELETE\s+FROM|CREATE\s+TABLE)\b""").containsMatchIn(content) -> "sql"
        else -> "txt"
    }
}

private fun saveEclipsePastedToCache(
    context: android.content.Context,
    name: String,
    mimeType: String,
    content: String
): EclipseGeneratedArtifact? {
    // Pasted text only needs to be readable by this app, so it does not
    // depend on public Downloads access.
    return try {
        val dir = java.io.File(context.cacheDir, "pasted").apply { mkdirs() }
        val safe = name.replace(Regex("[^A-Za-z0-9._-]"), "_").ifBlank { "pasted.txt" }
        val file = java.io.File(dir, "${System.currentTimeMillis()}-$safe")
        file.writeText(content, Charsets.UTF_8)
        android.util.Log.i(
            "EclipsePasteAttachment",
            "Pasted content saved in app cache: name=$name, mime=$mimeType, chars=${content.length}"
        )
        EclipseGeneratedArtifact(
            uri = android.net.Uri.fromFile(file),
            name = name,
            mimeType = mimeType
        )
    } catch (e: Exception) {
        android.util.Log.e("EclipsePasteAttachment", "Cache save failed", e)
        eclipseLastPasteError = "cache: " + e.toString().take(140)
        null
    }
}

private fun createEclipsePastedAttachment(
    context: android.content.Context,
    content: String
): AttachmentDraft? {
    if (content.length > MAX_PASTED_ATTACHMENT_CHARS) {
        return null
    }

    return try {
        val extension = try { detectPastedCodeExtension(content) } catch (_: Exception) { "txt" }
        val name = "pasted_code_${System.currentTimeMillis()}.$extension"
        val mimeType = when (extension) {
            "json" -> "application/json"
            "html" -> "text/html"
            "css" -> "text/css"
            "js" -> "text/javascript"
            else -> "text/plain"
        }
        val artifact = createEclipseTextArtifact(
            context = context,
            name = name,
            mimeType = mimeType,
            content = content
        ) ?: saveEclipsePastedToCache(
            context = context,
            name = name,
            mimeType = mimeType,
            content = content
        ) ?: return null

        AttachmentDraft(
            uri = artifact.uri,
            name = artifact.name,
            mimeType = artifact.mimeType,
            size = content.toByteArray(Charsets.UTF_8).size.toLong(),
            isPastedAttachment = true
        )
    } catch (e: Exception) {
        eclipseLastPasteError = "attach: " + e.toString().take(140)
        android.util.Log.e("EclipsePasteAttachment", "Pasted attachment failed", e)
        null
    }
}

private fun createEclipsePdfArtifact(
    context: android.content.Context,
    name: String,
    content: String
): EclipseGeneratedArtifact? {
    return try {
        val pdf = android.graphics.pdf.PdfDocument()

        val pageWidth = 595
        val pageHeight = 842
        val margin = 42f
        val paint = android.graphics.Paint(
            android.graphics.Paint.ANTI_ALIAS_FLAG
        ).apply {
            color = android.graphics.Color.rgb(25, 25, 30)
            textSize = 11f
        }

        val titlePaint = android.graphics.Paint(
            android.graphics.Paint.ANTI_ALIAS_FLAG
        ).apply {
            color = android.graphics.Color.rgb(25, 25, 30)
            textSize = 20f
            typeface = android.graphics.Typeface.DEFAULT_BOLD
        }

        val lines = mutableListOf<String>()

        content.lines().forEach { original ->
            val line = original.trimEnd()

            if (line.isEmpty()) {
                lines.add("")
                return@forEach
            }

            val words = line.split(Regex("\\s+"))
            var current = ""

            for (word in words) {
                val candidate =
                    if (current.isEmpty()) word
                    else "$current $word"

                if (paint.measureText(candidate) <= pageWidth - margin * 2) {
                    current = candidate
                } else {
                    if (current.isNotEmpty()) {
                        lines.add(current)
                    }
                    current = word
                }
            }

            if (current.isNotEmpty()) {
                lines.add(current)
            }
        }

        if (lines.isEmpty()) {
            lines.add("Generated by ECLIPSEVEX AI")
        }

        var pageNumber = 1
        var lineIndex = 0

        while (lineIndex < lines.size) {
            val pageInfo =
                android.graphics.pdf.PdfDocument.PageInfo.Builder(
                    pageWidth,
                    pageHeight,
                    pageNumber
                ).create()

            val page = pdf.startPage(pageInfo)
            val canvas = page.canvas

            canvas.drawText(
                "ECLIPSEVEX AI",
                margin,
                48f,
                titlePaint
            )

            var y = 78f
            val lineHeight = 17f

            while (
                lineIndex < lines.size &&
                y < pageHeight - 50f
            ) {
                canvas.drawText(
                    lines[lineIndex],
                    margin,
                    y,
                    paint
                )
                y += lineHeight
                lineIndex++
            }

            pdf.finishPage(page)
            pageNumber++
        }

        val resolver = context.contentResolver

        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
            val values = android.content.ContentValues().apply {
                put(
                    android.provider.MediaStore.MediaColumns.DISPLAY_NAME,
                    name
                )
                put(
                    android.provider.MediaStore.MediaColumns.MIME_TYPE,
                    "application/pdf"
                )
                put(
                    android.provider.MediaStore.MediaColumns.RELATIVE_PATH,
                    android.os.Environment.DIRECTORY_DOWNLOADS +
                        "/ECLIPSEVEX"
                )
                put(
                    android.provider.MediaStore.MediaColumns.IS_PENDING,
                    1
                )
            }

            val uri = resolver.insert(
                android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                values
            ) ?: run {
                pdf.close()
                return null
            }

            try {
                resolver.openOutputStream(uri)?.use { output ->
                    pdf.writeTo(output)
                }

                values.clear()
                values.put(
                    android.provider.MediaStore.MediaColumns.IS_PENDING,
                    0
                )
                resolver.update(uri, values, null, null)

                pdf.close()

                EclipseGeneratedArtifact(
                    uri = uri,
                    name = name,
                    mimeType = "application/pdf"
                )
            } catch (e: Exception) {
                try {
                    resolver.delete(uri, null, null)
                } catch (_: Exception) {
                }

                pdf.close()
                null
            }
        } else {
            val directory =
                context.getExternalFilesDir(
                    android.os.Environment.DIRECTORY_DOWNLOADS
                ) ?: run {
                    pdf.close()
                    return null
                }

            if (!directory.exists()) {
                directory.mkdirs()
            }

            val file = java.io.File(directory, name)

            file.outputStream().use {
                pdf.writeTo(it)
            }

            pdf.close()

            EclipseGeneratedArtifact(
                uri = android.net.Uri.fromFile(file),
                name = name,
                mimeType = "application/pdf"
            )
        }
    } catch (_: Exception) {
        null
    }
}

private fun downloadEclipseWorkspaceArtifact(
    context: android.content.Context,
    token: String,
    projectId: String?,
    sourcePath: String
): EclipseGeneratedArtifact? {
    if (sourcePath.isBlank()) return null

    val name = eclipseSafeFileName(
        sourcePath.substringAfterLast('/').substringAfterLast('\\')
    )
    if (name.isBlank()) return null

    val encodedPath = java.net.URLEncoder.encode(sourcePath, "UTF-8")
    val isGeneralWorkspacePath =
        sourcePath.replace('\\', '/').contains("/workspace/general/")
    val downloadUrl = if (projectId.isNullOrBlank() || isGeneralWorkspacePath) {
        "$API_BASE_URL/api/workspace/general/artifacts/download?path=$encodedPath"
    } else {
        val encodedProjectId = java.net.URLEncoder.encode(projectId, "UTF-8")
        "$API_BASE_URL/api/projects/$encodedProjectId/artifacts/download?path=$encodedPath"
    }
    val connection = URL(downloadUrl).openConnection() as HttpURLConnection

    val tempDir = File(context.cacheDir, "ws-${System.nanoTime()}").apply { mkdirs() } // ECLIPSE_REAL_NAME
    val tempFile = File(tempDir, name)

    try {
        connection.requestMethod = "GET"
        connection.connectTimeout = 20000
        connection.readTimeout = 120000
        connection.setRequestProperty("Authorization", "Bearer $token")
        connection.setRequestProperty(
            "Accept",
            "application/octet-stream"
        )

        val code = connection.responseCode
        android.util.Log.i(
            "ECLIPSEVEX_ARTIFACT",
            "Download response: file=$name, http=$code, projectRoute=${!projectId.isNullOrBlank()}"
        )
        if (code !in 200..299) {
            throw Exception("Workspace download failed (HTTP $code): $name")
        }

        connection.inputStream.use { input ->
            tempFile.outputStream().use { output ->
                input.copyTo(output)
            }
        }

        return createEclipseWorkspaceArtifact(
            context = context,
            sourcePath = tempFile.absolutePath
        )?.copy(name = name)
    } finally {
        connection.disconnect()
        tempFile.delete()
        tempDir.delete()
    }
}

private fun createEclipseWorkspaceArtifact(
    context: android.content.Context,
    sourcePath: String
): EclipseGeneratedArtifact? {
    return try {
        val source = java.io.File(sourcePath)

        if (!source.isFile || !source.canRead()) {
            return null
        }

        val safeName = eclipseSafeFileName(source.name)
        val extension =
            safeName.substringAfterLast('.', "").lowercase()

        val mimeType = when (extension) {
            "html", "htm" -> "text/html"
            "css" -> "text/css"
            "js", "mjs" -> "text/javascript"
            "json" -> "application/json"
            "xml" -> "application/xml"
            "csv" -> "text/csv"
            "md", "markdown" -> "text/markdown"
            "txt", "log" -> "text/plain"
                    "zip" -> "application/zip"
            "pdf" -> "application/pdf"
            "docx" ->
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            "xlsx" ->
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            "pptx" ->
                "application/vnd.openxmlformats-officedocument.presentationml.presentation"
            "png" -> "image/png"
            "jpg", "jpeg" -> "image/jpeg"
            "webp" -> "image/webp"
            "gif" -> "image/gif"
            "mp4" -> "video/mp4"
            "webm" -> "video/webm"
            else -> "application/octet-stream"
        }

        val resolver = context.contentResolver

        if (
            android.os.Build.VERSION.SDK_INT >=
                android.os.Build.VERSION_CODES.Q
        ) {
            val values =
                android.content.ContentValues().apply {
                    put(
                        android.provider.MediaStore.MediaColumns.DISPLAY_NAME,
                        safeName
                    )
                    put(
                        android.provider.MediaStore.MediaColumns.MIME_TYPE,
                        mimeType
                    )
                    put(
                        android.provider.MediaStore.MediaColumns.RELATIVE_PATH,
                        android.os.Environment.DIRECTORY_DOWNLOADS +
                            "/ECLIPSEVEX"
                    )
                    put(
                        android.provider.MediaStore.MediaColumns.IS_PENDING,
                        1
                    )
                }

            val uri =
                resolver.insert(
                    android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                    values
                ) ?: return null

            try {
                resolver.openOutputStream(uri)?.use { output ->
                    source.inputStream().use { input ->
                        input.copyTo(output)
                    }
                    output.flush()
                } ?: throw java.io.IOException(
                    "Unable to open destination stream"
                )

                values.clear()
                values.put(
                    android.provider.MediaStore.MediaColumns.IS_PENDING,
                    0
                )

                resolver.update(uri, values, null, null)

                EclipseGeneratedArtifact(
                    uri = uri,
                    name = safeName,
                    mimeType = mimeType
                )
            } catch (_: Exception) {
                try {
                    resolver.delete(uri, null, null)
                } catch (_: Exception) {
                }
                null
            }
        } else {
            val directory =
                context.getExternalFilesDir(
                    android.os.Environment.DIRECTORY_DOWNLOADS
                ) ?: return null

            if (!directory.exists()) {
                directory.mkdirs()
            }

            val destination =
                java.io.File(directory, safeName)

            source.inputStream().use { input ->
                destination.outputStream().use { output ->
                    input.copyTo(output)
                }
            }

            EclipseGeneratedArtifact(
                uri = android.net.Uri.fromFile(destination),
                name = safeName,
                mimeType = mimeType
            )
        }
    } catch (_: Exception) {
        null
    }
}

private fun createEclipseArtifact(
    context: android.content.Context,
    request: String,
    response: String
): EclipseGeneratedArtifact? {
    val type = detectArtifactType(request) ?: return null

    val timestamp =
        java.text.SimpleDateFormat(
            "yyyyMMdd_HHmmss",
            java.util.Locale.US
        ).format(java.util.Date())

    val requestedName =
        extractEclipseArtifactFileName(request)
            ?.let { eclipseSafeFileName(it) }

    return when (type) {
        "pdf" -> {
            createEclipsePdfArtifact(
                context = context,
                name = requestedName ?: "ECLIPSEVEX_$timestamp.pdf",
                content = response
            )
        }

        "txt" -> {
            createEclipseTextArtifact(
                context,
                requestedName ?: "ECLIPSEVEX_$timestamp.txt",
                "text/plain",
                response
            )
        }

        "md" -> {
            createEclipseTextArtifact(
                context,
                requestedName ?: "ECLIPSEVEX_$timestamp.md",
                "text/markdown",
                response
            )
        }

        "csv" -> {
            createEclipseTextArtifact(
                context,
                requestedName ?: "ECLIPSEVEX_$timestamp.csv",
                "text/csv",
                response
            )
        }

        "json" -> {
            val jsonContent =
                org.json.JSONObject()
                    .put("generated_by", "ECLIPSEVEX AI")
                    .put("content", response)
                    .toString(2)

            createEclipseTextArtifact(
                context,
                requestedName ?: "ECLIPSEVEX_$timestamp.json",
                "application/json",
                jsonContent
            )
        }

        "html" -> {
            val escaped =
                response
                    .replace("&", "&amp;")
                    .replace("<", "&lt;")
                    .replace(">", "&gt;")

            val html =
                """
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <title>ECLIPSEVEX AI</title>
                </head>
                <body>
                    <h1>ECLIPSEVEX AI</h1>
                    <pre>$escaped</pre>
                </body>
                </html>
                """.trimIndent()

            createEclipseTextArtifact(
                context,
                requestedName ?: "ECLIPSEVEX_$timestamp.html",
                "text/html",
                html
            )
        }

        else -> null
    }
}


private data class ProjectAgentPanelState(
    val projectId: String,
    val task: String,
    val title: String = "Starting project agent…",
    val detail: String = "Preparing project workspace",
    val status: String = "running",
    val phase: String = "starting",
    val currentFile: String? = null,
    val changedFiles: List<String> = emptyList(),
    val buildPassed: Boolean? = null,
    val previewHtml: String? = null,
    val question: String? = null,
    val error: String? = null
)

@Composable
private fun ChatScreen(
    onLogout: () -> Unit
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()
    val token = loadSession(context)

    var selectedModel by remember {
        mutableStateOf("ECLIPSEVEX Auto")
    }

    var selectedProvider by remember {
        mutableStateOf(
            context.getSharedPreferences(
                "eclipsevex_preferences",
                Context.MODE_PRIVATE
            ).getString("ai_provider", "openjarvis")
                ?.takeIf {
                    it in setOf("openjarvis", "picoclaw", "freellmapi")
                } ?: "openjarvis"
        )
    }

    var input by remember {
        mutableStateOf("")
    }

    var promptActionDismissVersion by remember {
        mutableStateOf(0)
    }

    var conversationId by remember {
        mutableStateOf<String?>(null)
    }

    var isSending by remember {
        mutableStateOf(false)
    }


    var generationType by remember {
        mutableStateOf<String?>(null)
    }

    var errorMessage by remember {
        mutableStateOf<String?>(null)
    }

    var workflowSteps by remember {
        mutableStateOf<List<WorkflowStep>>(emptyList())
    }

    var streamingResponse by remember {
        mutableStateOf("")
    }

    var dashboardOpen by remember {
        mutableStateOf(false)
    }

    // ECLIPSE_VOICE_ENTRY
    var voiceOpen by remember { mutableStateOf(false) }
    if (voiceOpen) {
        VoiceModeOverlay(onClose = { voiceOpen = false })
    }

    var fullScreenImage by remember {
        mutableStateOf<String?>(null)
    }

    var fullScreenImagePrompt by remember {
        mutableStateOf<String?>(null)
    }

    var fullScreenHistoricalImage by remember {
        mutableStateOf<EclipseHistoricalImage?>(null)
    }

    var imageBeingEdited by remember {
        mutableStateOf<String?>(null)
    }
    var imageEditPrompt by remember {
        mutableStateOf("")
    }
    var imageEditDialogOpen by remember {
        mutableStateOf(false)
    }
    var isEditingImage by remember {
        mutableStateOf(false)
    }

    var activePanel by remember {
        mutableStateOf<DashboardPanel?>(null)
    }

    var attachmentChooserOpen by remember {
        mutableStateOf(false)
    }

    var previewAttachment by remember {
        mutableStateOf<AttachmentDraft?>(null)
    }

    var pendingModel by remember {
        mutableStateOf(selectedModel)
    }

    var pendingProvider by remember {
        mutableStateOf(selectedProvider)
    }

    var themeMode by remember {
        mutableStateOf(loadThemeMode(context))
    }

    val systemDark =
        androidx.compose.foundation.isSystemInDarkTheme()

    LaunchedEffect(themeMode, systemDark) {
        applyEclipsePalette(
            mode = themeMode,
            systemDark = systemDark
        )
    }

    val messages = remember {
        mutableStateListOf<ChatMessage>()
    }

    val chatListState = rememberLazyListState()

    // ECLIPSE_INLINE_APPROVAL_V2: bring a new approval card into view.
    LaunchedEffect(eclipseApprovalCards.size) {
        if (eclipseApprovalCards.isNotEmpty()) {
            kotlinx.coroutines.delay(200)
            val total = chatListState.layoutInfo.totalItemsCount
            if (total > 0) chatListState.animateScrollToItem(total - 1)
        }
    }

    var activePromptOverlay by remember {
        mutableStateOf<PromptActionOverlayState?>(null)
    }


    // Scroll to the newest message when a new message is added.
    // Keep manual scrolling completely free.
    // Auto-follow only when the user is already near the bottom.
    // ECLIPSEVEX_SMART_FOLLOW_BEGIN
    // Follow a streaming reply only while the reader is at the bottom. The moment the
    // user drags the list, auto-scroll lets go and never pulls them back. It re-attaches
    // when they settle at the bottom again, or when a new message is added.
    var chatFollow by remember { mutableStateOf(true) }

    // A finger on the list always wins.
    LaunchedEffect(chatListState) {
        chatListState.interactionSource.interactions.collectLatest { interaction ->
            if (interaction is androidx.compose.foundation.interaction.DragInteraction.Start) {
                chatFollow = false
            }
        }
    }

    // Settled at the very bottom -> follow again.
    LaunchedEffect(chatListState) {
        androidx.compose.runtime.snapshotFlow {
            val info = chatListState.layoutInfo
            val tail = info.visibleItemsInfo.lastOrNull()
            tail != null &&
                tail.index == info.totalItemsCount - 1 &&
                (tail.offset + tail.size) - info.viewportEndOffset <= 48 &&
                !chatListState.isScrollInProgress
        }.collectLatest { settledAtBottom ->
            if (settledAtBottom) chatFollow = true
        }
    }

    // Keep the newest text in view, but only while chatFollow is true.
    // The message list is read inside snapshotFlow, not in composition, so every
    // streamed token no longer recomposes the whole screen through this effect.
    LaunchedEffect(chatListState, isSending) {
        if (isSending) chatFollow = true
        var seenCount = messages.size
        androidx.compose.runtime.snapshotFlow {
            Pair(messages.size, messages.lastOrNull()?.text)
        }.collectLatest { (count, _) ->
            if (count != seenCount) {
                seenCount = count
                chatFollow = true
            }
            if (count == 0 || !chatFollow) return@collectLatest

            val before = chatListState.layoutInfo
            val endIndex = before.totalItemsCount - 1
            if (endIndex < 0) return@collectLatest

            val seen = before.visibleItemsInfo.lastOrNull()
            if (seen == null || seen.index != endIndex) {
                chatListState.scrollToItem(endIndex)
                kotlinx.coroutines.android.awaitFrame()
                if (!chatFollow) return@collectLatest
            }

            val after = chatListState.layoutInfo
            val tail = after.visibleItemsInfo.lastOrNull()
            if (tail != null && tail.index == endIndex) {
                val distance = (tail.offset + tail.size) - after.viewportEndOffset
                if (distance > 0) chatListState.scrollBy(distance.toFloat())
            }
        }
    }
    // ECLIPSEVEX_SMART_FOLLOW_END

    val attachments = remember {
        mutableStateListOf<AttachmentDraft>()
    }

    val canSend = !isSending &&
        (input.isNotBlank() || attachments.isNotEmpty())

    val conversations = remember {
        mutableStateListOf<ConversationPreview>()
    }

    val projects = remember {
        mutableStateListOf<ProjectPreview>()
    }

    var selectedProjectId by remember {
        mutableStateOf<String?>(null)
    }

    val images = remember {
        mutableStateListOf<ImagePreview>()
    }

    val researchItems = remember {
        mutableStateListOf<ResearchPreview>()
    }

    var panelLoading by remember {
        mutableStateOf(false)
    }

    var panelError by remember {
        mutableStateOf<String?>(null)
    }

    var productionRuntime by remember {
        mutableStateOf<org.json.JSONObject?>(null)
    }

    var projectAgentState by remember {
        mutableStateOf<ProjectAgentPanelState?>(null)
    }

    var agentPanelOffsetX by remember {
        mutableStateOf(0f)
    }

    var agentPanelOffsetY by remember {
        mutableStateOf(0f)
    }

    var showAgentFiles by remember {
        mutableStateOf(false)
    }

    var showAgentDetails by remember {
        mutableStateOf(false)
    }

    var showAgentPreview by remember {
        mutableStateOf(false)
    }

    var agentProjectFiles by remember {
        mutableStateOf<List<AgentProjectFile>>(emptyList())
    }

    var agentFilesLoading by remember {
        mutableStateOf(false)
    }

    var agentFilesError by remember {
        mutableStateOf<String?>(null)
    }

    var agentPreviewHtml by remember {
        mutableStateOf<String?>(null)
    }

    var agentPreviewLoading by remember {
        mutableStateOf(false)
    }

    var agentPreviewError by remember {
        mutableStateOf<String?>(null)
    }

    var agentPreviewRefreshKey by remember {
        mutableStateOf(0)
    }

    val imagePicker =
        rememberLauncherForActivityResult(
            ActivityResultContracts.OpenMultipleDocuments()
        ) { uris ->
            addSelectedAttachments(
                context = context,
                uris = uris,
                attachments = attachments
            )
        }

    val documentPicker =
        rememberLauncherForActivityResult(
            ActivityResultContracts.OpenMultipleDocuments()
        ) { uris ->
            addSelectedAttachments(
                context = context,
                uris = uris,
                attachments = attachments
            )
        }

    val allFilesPicker =
        rememberLauncherForActivityResult(
            ActivityResultContracts.OpenMultipleDocuments()
        ) { uris ->
            addSelectedAttachments(
                context = context,
                uris = uris,
                attachments = attachments
            )
        }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(EclipseBackground)
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        Column(
            modifier = Modifier.fillMaxSize()
        ) {

            LazyColumn(
                state = chatListState,
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                .padding(top = 44.dp), // ECLIPSEVEX_MENU_GAP
                verticalArrangement = Arrangement.spacedBy(16.dp),
                contentPadding = PaddingValues(
                    start = 14.dp,
                    end = 14.dp,
                    top = 6.dp,
                    bottom = 20.dp
                )
            ) {
                if (messages.isEmpty()) {
                    item {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(
                                    top = 48.dp,
                                    bottom = 48.dp
                                ),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(
                                horizontalAlignment =
                                    Alignment.CenterHorizontally
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(68.dp)
                                        .clip(
                                            RoundedCornerShape(20.dp)
                                        )
                                        .background(
                                            Brush.linearGradient(
                                                listOf(
                                                    EclipsePurple,
                                                    EclipsePink
                                                )
                                            )
                                        ),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = "E",
                                        color = Color.White,
                                        fontSize = 32.sp,
                                        fontWeight = FontWeight.Bold
                                    )
                                }

                                Spacer(
                                    modifier = Modifier.height(12.dp)
                                )

                                Text(
                                    text = "ECLIPSEVEX AI",
                                    color = EclipseText,
                                    fontSize = 20.sp,
                                    fontWeight = FontWeight.Bold
                                )

                                Spacer(
                                    modifier = Modifier.height(6.dp)
                                )

                                Text(
                                    text = "Ask anything to get started.",
                                    color = EclipseMuted,
                                    fontSize = 13.sp
                                )
                            }
                        }
                    }
                }

                val latestLiveProcessIndex = messages.indexOfLast {
                    it.role == "process" && it.processStatus == "running"
                }
                val hasRunningTool = messages.any {
                    it.role == "process" &&
                        it.processStatus == "running" &&
                        it.processId?.startsWith("tool:") == true
                }

                val displayedMessages = messages.filterIndexed { index, message ->
                    if (message.role != "process") {
                        true
                    } else if (message.processStatus != "running") {
                        false
                    } else {
                        val isTool = message.processId?.startsWith("tool:") == true
                        index == latestLiveProcessIndex
                    }
                }

                itemsIndexed(
                    displayedMessages.sortedBy { it.role == "process" },
                    key = { index, m ->
                        if (m.role == "artifact" && !m.artifactId.isNullOrBlank())
                            "artifact-${m.artifactId}"
                        else if (m.role == "process") "process-live" else "msg-$index"
                    }
                ) { _, message ->
                    ChatBubble(
                        message = message,
                        dismissActionsVersion = promptActionDismissVersion,
                        onPromptActionsRequested = { promptText, bounds, onSelectText ->
                            activePromptOverlay = PromptActionOverlayState(
                                text = promptText,
                                bubbleBounds = bounds,
                                onSelectText = onSelectText
                            )
                        },
                        onEditPrompt = { prompt ->
                            input = prompt
                            errorMessage = null
                        },
                        onRegenerate = {
                            if (!isSending) {
                                val authToken = token
                                    ?: run {
                                        errorMessage =
                                            "Your session has expired. Please log in again."
                                        return@ChatBubble
                                    }

                                val assistantIndex =
                                    messages.indexOf(message)

                                val userIndex =
                                    (assistantIndex - 1 downTo 0)
                                        .firstOrNull {
                                            messages[it].role == "user"
                                        }

                                if (
                                    assistantIndex >= 0 &&
                                    userIndex != null
                                ) {
                                    val prompt =
                                        messages[userIndex].text

                                    isSending = true
                                    errorMessage = null

                                    scope.launch {
                                        try {
                                            val result =
                                                withContext(
                                                    Dispatchers.IO
                                                ) {
                                                    if (
                                                        !message.imageData.isNullOrBlank() &&
                                                        !message.imagePrompt.isNullOrBlank()
                                                    ) {
                                                        val imageSize =
                                                            detectEclipseImageAspectRatio(
                                                                message.imagePrompt
                                                            )

                                                        generateEclipseImage(
                                                            token = authToken,
                                                            prompt = message.imagePrompt,
                                                            width = imageSize.first,
                                                            height = imageSize.second
                                                        )
                                                    } else {
                                                        sendChatMessage(
                                                            token = authToken,
                                                            message = prompt,
                                                            model = selectedModel,
                                                            conversationId =
                                                                conversationId,
                                                            context = context
                                                        )
                                                    }
                                                }

                                            conversationId =
                                                result.conversationId
                                                    ?: conversationId

                                            if (
                                                assistantIndex in
                                                messages.indices
                                            ) {
                                                messages[assistantIndex] =
                                                    ChatMessage(
                                                        role = "assistant",
                                                        text = result.response,
                                                        artifactUri =
                                                            result.artifactUri
                                                                ?: message.artifactUri,
                                                        artifactName =
                                                            result.artifactName
                                                                ?: message.artifactName,
                                                        artifactMimeType =
                                                            result.artifactMimeType
                                                                ?: message.artifactMimeType,
                                                        generatedFiles =
                                                            message.generatedFiles,
                                                        imageData =
                                                            result.imageData
                                                                ?: message.imageData,
                                                        imagePrompt =
                                                            message.imagePrompt
                                                    )
                                            }
                                        } catch (e: Exception) {
                                            errorMessage =
                                                e.message
                                                    ?: "Unable to regenerate the response."
                                        } finally {
                                            isSending = false
                                        }
                                    }
                                }
                            }
                        },
                        onOpenImage = { imageData, prompt ->
                            fullScreenImage = imageData
                            fullScreenImagePrompt = prompt
                        },
                        onOpenHistoricalImage = { historicalImage ->
                            fullScreenHistoricalImage = historicalImage
                        }
                    )
                }

                // ECLIPSE_INLINE_APPROVAL: pending command cards sit at the end of the chat.
                eclipseApprovalCards.toList().forEach { approvalCard ->
                    item(key = "approval-" + approvalCard.id) {
                        EclipseApprovalCardView(approvalCard)
                    }
                }

            }

            projectAgentState?.let { agent ->
                ProjectAgentPanel(
                    state = agent,
                    offsetX = agentPanelOffsetX,
                    offsetY = agentPanelOffsetY,
                    onDrag = { dx, dy ->
                        agentPanelOffsetX += dx
                        agentPanelOffsetY += dy
                    },
                    onOpenPreview = {
                        agentPreviewError = null
                        agentPreviewHtml = null
                        agentPreviewLoading = true
                        showAgentPreview = true
                    },
                    onOpenFiles = {
                        agentFilesError = null
                        agentProjectFiles = emptyList()
                        agentFilesLoading = true
                        showAgentFiles = true
                    },
                    onOpenDetails = {
                        showAgentDetails = true
                    }
                )
            }

            LaunchedEffect(
                showAgentFiles,
                projectAgentState?.projectId
            ) {
                if (!showAgentFiles) return@LaunchedEffect

                val agent = projectAgentState
                    ?: return@LaunchedEffect

                val sessionToken = token

                if (sessionToken.isNullOrBlank()) {
                    agentFilesLoading = false
                    agentFilesError =
                        "Session expired. Please sign in again."
                    return@LaunchedEffect
                }

                agentFilesLoading = true
                agentFilesError = null

                try {
                    val files = withContext(Dispatchers.IO) {
                        loadProjectAgentFiles(
                            token = sessionToken,
                            projectId = agent.projectId
                        )
                    }

                    agentProjectFiles = files
                } catch (error: Exception) {
                    agentFilesError =
                        error.message
                            ?: "Unable to load project files."
                } finally {
                    agentFilesLoading = false
                }
            }

            LaunchedEffect(
                showAgentPreview,
                projectAgentState?.projectId
            ) {
                if (!showAgentPreview) return@LaunchedEffect

                val agent = projectAgentState
                    ?: return@LaunchedEffect

                val sessionToken = token

                if (sessionToken.isNullOrBlank()) {
                    agentPreviewLoading = false
                    agentPreviewError =
                        "Session expired. Please sign in again."
                    return@LaunchedEffect
                }

                agentPreviewLoading = true
                agentPreviewError = null

                try {
                    val html = withContext(Dispatchers.IO) {
                        loadProjectAgentPreview(
                            token = sessionToken,
                            projectId = agent.projectId
                        )
                    }

                    agentPreviewHtml = html
                    projectAgentState =
                        projectAgentState?.copy(
                            previewHtml = html
                        )
                } catch (error: Exception) {
                    agentPreviewError =
                        error.message
                            ?: "Unable to load project preview."
                } finally {
                    agentPreviewLoading = false
                }
            }

            LaunchedEffect(agentPreviewRefreshKey) {
                if (agentPreviewRefreshKey == 0) return@LaunchedEffect

                val agent = projectAgentState
                    ?: return@LaunchedEffect

                val sessionToken = token
                if (sessionToken.isNullOrBlank()) {
                    agentPreviewError =
                        "Session expired. Please sign in again."
                    return@LaunchedEffect
                }

                agentPreviewLoading = true
                agentPreviewError = null

                try {
                    val html = withContext(Dispatchers.IO) {
                        loadProjectAgentPreview(
                            token = sessionToken,
                            projectId = agent.projectId
                        )
                    }

                    // Keep the existing preview visible while the new
                    // authenticated preview is fetched, then replace it
                    // with the real project output.
                    agentPreviewHtml = html

                    projectAgentState =
                        projectAgentState?.copy(
                            previewHtml = html
                        )
                } catch (error: Exception) {
                    agentPreviewError =
                        error.message
                            ?: "Unable to refresh project preview."
                } finally {
                    agentPreviewLoading = false
                }
            }

            if (showAgentFiles) {
                AgentProjectFilesDialog(
                    files = agentProjectFiles,
                    loading = agentFilesLoading,
                    error = agentFilesError,
                    onDismiss = {
                        showAgentFiles = false
                    }
                )
            }

            if (showAgentPreview) {
                AgentProjectPreviewDialog(
                    html = agentPreviewHtml,
                    loading = agentPreviewLoading,
                    error = agentPreviewError,
                    onDismiss = {
                        showAgentPreview = false
                    }
                )
            }

            if (showAgentDetails) {
                projectAgentState?.let { agent ->
                    AgentProjectDetailsDialog(
                        state = agent,
                        onDismiss = {
                            showAgentDetails = false
                        }
                    )
                }
            }

            errorMessage?.let { error ->
                Text(
                    text = error,
                    color = Color(0xFFFF7187),
                    fontSize = 12.sp,
                    modifier = Modifier.padding(
                        horizontal = 18.dp,
                        vertical = 4.dp
                    )
                )
            }

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .imePadding()
                    .padding(
                        top = 4.dp,
                        bottom = 8.dp
                    )
                    .clip(
                        RoundedCornerShape(22.dp)
                    )
                    .background(EclipseCard)
                    .border(
                        1.dp,
                        EclipseBorder,
                        RoundedCornerShape(22.dp)
                    )
                    .padding(
                        horizontal = 6.dp,
                        vertical = 6.dp
                    )
            ) {
                TextButton(
                    onClick = {
                        attachmentChooserOpen = true
                    },
                    enabled =
                        !isSending &&
                        attachments.size < 10,
                    modifier = Modifier
                        .size(44.dp)
                        .align(Alignment.BottomStart)
                ) {
                    Box(modifier = Modifier, contentAlignment = Alignment.Center) { ExClipIcon() }
                }

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 44.dp)
                ) {
                    if (attachments.isNotEmpty()) {
                        LazyRow(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(
                                    start = 2.dp,
                                    end = 2.dp,
                                    top = 1.dp,
                                    bottom = 2.dp
                                ),
                            horizontalArrangement =
                                Arrangement.spacedBy(6.dp),
                            contentPadding =
                                PaddingValues(horizontal = 2.dp)
                        ) {
                            items(attachments) { attachment ->
                                AttachmentChip(
                                    attachment = attachment,
                                    onRemove = {
                                        attachments.remove(attachment)
                                    },
                                    onOpen = {
                                        previewAttachment = attachment
                                    }
                                )
                            }
                        }
                    }

                    OutlinedTextField(
                        value = input,
                        onValueChange = { newValue ->
                            // ECLIPSEVEX_LARGE_PASTE_ATTACHMENT_V2:
                            // Convert a large paste into a real attachment.
                            // Keep ordinary typing in the message composer.
                            val insertedChars = newValue.length - input.length

                            if (insertedChars > LARGE_PASTE_THRESHOLD) {
                                when {
                                    newValue.length > MAX_PASTED_ATTACHMENT_CHARS -> {
                                        // Do not silently discard oversized content.
                                        input = newValue
                                        errorMessage =
                                            "Pasted text exceeds the 100,000-character attachment limit. Please paste a smaller section."
                                    }

                                    attachments.size >= 10 -> {
                                        input = newValue
                                        errorMessage =
                                            "Maximum 10 attachments allowed. Remove an attachment before pasting more code."
                                    }

                                    else -> {
                                        val pastedAttachment =
                                            createEclipsePastedAttachment(
                                                context = context,
                                                content = newValue
                                            )

                                        if (pastedAttachment != null) {
                                            attachments.add(pastedAttachment)
                                            input = ""
                                            errorMessage = null
                                        } else {
                                            // Preserve the paste if file creation fails.
                                            input = newValue
                                            errorMessage =
                                                "Could not save the pasted content as an attachment" + (if (eclipseLastPasteError.isNotBlank()) " [" + eclipseLastPasteError + "]" else "") + ". Your text is still in the composer; try again or use the attachment button."
                                        }
                                    }
                                }
                            } else {
                                input = newValue
                                errorMessage = null
                            }
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 48.dp, max = 260.dp)
                            .onFocusChanged { focusState ->
                                if (focusState.isFocused) {
                                    promptActionDismissVersion++
                                }
                            },
                    placeholder = {
                        Text(
                            text = "Message ECLIPSEVEX AI…",
                            color = EclipseMuted,
                            fontSize = 14.sp,
                            maxLines = 1
                        )
                    },
                    textStyle = androidx.compose.ui.text.TextStyle(
                        color = EclipseText,
                        fontSize = 15.sp,
                        lineHeight = 22.sp
                    ),
                    maxLines = 12,
                    shape = RoundedCornerShape(0.dp),
                    
                    colors = eclipseTextFieldColors().copy(
                        focusedContainerColor = Color.Transparent,
                        unfocusedContainerColor = Color.Transparent,
                        disabledContainerColor = Color.Transparent,
                        focusedIndicatorColor = Color.Transparent,
                        unfocusedIndicatorColor = Color.Transparent,
                        disabledIndicatorColor = Color.Transparent
                    )
                    )
                }

                if (!canSend && !isSending) {
                    TextButton(
                        onClick = { voiceOpen = true },
                        modifier = Modifier
                            .align(Alignment.BottomEnd)
                            .padding(end = 48.dp)
                            .size(44.dp)
                    ) {
                        ExMicIcon()
                    }
                }
                TextButton(
                    onClick = {
                        if (!canSend) return@TextButton

                        if (token.isNullOrBlank()) {
                            errorMessage =
                                "Session expired. Please sign in again."
                            return@TextButton
                        }

                        val messageText =
                            input.trim().ifBlank {
                                "Please analyze the attached files."
                            }

                        val filesToSend =
                            attachments.toList()

                        input = ""
                        attachments.clear()
                        errorMessage = null

                        messages.add(
                            ChatMessage(
                                role = "user",
                                text =
                                    if (filesToSend.isEmpty()) {
                                        messageText
                                    } else {
                                        buildString {
                                            append(messageText)
                                            append("\n\nAttachments:")
                                            filesToSend.forEach {
                                                append("\n• ")
                                                append(it.name)
                                            }
                                        }
                                    }
                            )
                        )

                        isSending = true

                        /*
                         * Video intent is classified by Haystack on the
                         * ECLIPSEVEX backend. Android must not make a
                         * competing semantic video decision here.
                         *
                         * Artifact/image handling remains local for now.
                         */
                        // Explicit /image commands must bypass artifact and
                        // workspace classification, regardless of prompt wording.
                        val explicitImageCommand =
                            Regex("^/image\\s+\\S", RegexOption.IGNORE_CASE)
                                .containsMatchIn(messageText.trim())

                        val hasPreviousImage =
                            messages.any {
                                it.role == "assistant" &&
                                    !it.imageData.isNullOrBlank()
                            }

                        val conversationalImageEdit =
                            filesToSend.isEmpty() &&
                                hasPreviousImage &&
                                isEclipseImageEditRequest(messageText)

                        val imageRequest =
                            !conversationalImageEdit &&
                                (explicitImageCommand ||
                                    isEclipseImageRequest(messageText))

                        val artifactRequest =
                            !imageRequest &&
                                isEclipseArtifactRequest(messageText)

                        generationType =
                            when {
                                artifactRequest -> {
                                    detectArtifactType(messageText)
                                }
                                imageRequest -> {
                                    "image"
                                }
                                else -> null
                            }

                        val agentProjectId =
                            selectedProjectId

                        val shouldRunProjectAgent =
                            !artifactRequest &&
                                !imageRequest &&
                                !agentProjectId.isNullOrBlank() &&
                                isEclipseWorkspaceTask(messageText)

                        if (shouldRunProjectAgent) {
                            val projectIdForAgent =
                                agentProjectId!!

                            val generatedProjectPaths =
                                linkedSetOf<String>()

                            scope.launch {
                                try {
                                    withContext(
                                        Dispatchers.IO
                                    ) {
                                        runProjectAgent(
                                            token = token,
                                            projectId = projectIdForAgent,
                                            task = messageText
                                        ) { event ->
                                            withContext(
                                                Dispatchers.Main
                                            ) {
                                                val type =
                                                    event.optString(
                                                        "type"
                                                    )

                                                if (
                                                    type == "implementation_generated" ||
                                                    type == "repair_generated"
                                                ) {
                                                    val files =
                                                        event.optJSONArray("files")

                                                    if (files != null) {
                                                        for (i in 0 until files.length()) {
                                                            val path =
                                                                files.optString(i, "").trim()
                                                            val normalized =
                                                                path.replace('\\', '/')
                                                            val parts =
                                                                normalized.split('/')

                                                            if (
                                                                normalized.isNotBlank() &&
                                                                !normalized.startsWith("/") &&
                                                                !normalized.contains("://") &&
                                                                parts.none {
                                                                    it == ".." || it.isBlank()
                                                                }
                                                            ) {
                                                                generatedProjectPaths.add(
                                                                    normalized
                                                                )
                                                            }
                                                        }
                                                    }
                                                }

                                                val processId: String
                                                val title: String
                                                val status: String

                                                when (type) {
                                                    "agent_start" -> {
                                                        processId =
                                                            "agent:start"
                                                        title =
                                                            "Starting project agent…"
                                                        status =
                                                            "running"
                                                    }

                                                    "workspace_created" -> {
                                                        processId =
                                                            "agent:workspace"
                                                        title =
                                                            "Project workspace ready"
                                                        status =
                                                            "completed"
                                                    }

                                                    "session_started" -> {
                                                        processId =
                                                            "agent:session"
                                                        title =
                                                            "Project session started"
                                                        status =
                                                            "completed"
                                                    }

                                                    "planning" -> {
                                                        processId =
                                                            "agent:planning"
                                                        title =
                                                            "Planning implementation…"
                                                        status =
                                                            "running"
                                                    }

                                                    "file_read" -> {
                                                        val path =
                                                            event.optString(
                                                                "path"
                                                            ).ifBlank {
                                                                "project files"
                                                            }

                                                        processId =
                                                            "agent:read:$path"
                                                        title =
                                                            "Inspecting $path"
                                                        status =
                                                            "completed"
                                                    }

                                                    "file_write",
                                                    "file_modified" -> {
                                                        val path =
                                                            event.optString(
                                                                "path"
                                                            ).ifBlank {
                                                                "project file"
                                                            }

                                                        processId =
                                                            "agent:write:$path"
                                                        title =
                                                            "Updated $path"
                                                        status =
                                                            "completed"
                                                    }

                                                    "implementation_generated" -> {
                                                        processId =
                                                            "agent:implementation"
                                                        title =
                                                            "Implementation prepared"
                                                        status =
                                                            "completed"
                                                    }

                                                    "build_started" -> {
                                                        processId =
                                                            "agent:build"
                                                        title =
                                                            "Validating project…"
                                                        status =
                                                            "running"
                                                    }

                                                    "build_failed" -> {
                                                        processId =
                                                            "agent:build"
                                                        title =
                                                            "Project validation failed"
                                                        status =
                                                            "failed"
                                                    }

                                                    "repair_started" -> {
                                                        processId =
                                                            "agent:repair"
                                                        title =
                                                            "Repairing project…"
                                                        status =
                                                            "running"
                                                    }

                                                    "repair_generated" -> {
                                                        processId =
                                                            "agent:repair"
                                                        title =
                                                            "Repair applied"
                                                        status =
                                                            "completed"
                                                    }

                                                    "build_passed" -> {
                                                        processId =
                                                            "agent:build"
                                                        title =
                                                            "Project validation passed"
                                                        status =
                                                            "completed"

                                                        // The backend has finished a real build.
                                                        // Trigger a fresh authenticated preview fetch.
                                                        agentPreviewRefreshKey += 1
                                                    }

                                                    "completed" -> {
                                                        processId =
                                                            "agent:complete"
                                                        title =
                                                            "Project implementation complete"
                                                        status =
                                                            "completed"
                                                    }

                                                    "agent_complete" -> {
                                                        processId =
                                                            "agent:complete"

                                                        val success =
                                                            event.optBoolean(
                                                                "success",
                                                                false
                                                            )

                                                        title =
                                                            if (success) {
                                                                "Project agent completed successfully"
                                                            } else {
                                                                "Project agent finished with issues"
                                                            }

                                                        status =
                                                            if (success) {
                                                                "completed"
                                                            } else {
                                                                "failed"
                                                            }
                                                    }

                                                    "error" -> {
                                                        processId =
                                                            "agent:error"
                                                        title =
                                                            "Project agent encountered an error"
                                                        status =
                                                            "failed"
                                                    }

                                                    "done" -> {
                                                        return@withContext
                                                    }

                                                    "activity" -> {
                                                        val phase =
                                                            event.optString(
                                                                "phase"
                                                            )

                                                        processId =
                                                            when {
                                                                phase.equals(
                                                                    "reading",
                                                                    true
                                                                ) ->
                                                                    "agent:activity:reading"

                                                                phase.equals(
                                                                    "writing",
                                                                    true
                                                                ) ->
                                                                    "agent:activity:writing"

                                                                phase.equals(
                                                                    "building",
                                                                    true
                                                                ) ||
                                                                    phase.equals(
                                                                        "running",
                                                                        true
                                                                    ) ->
                                                                    "agent:activity:building"

                                                                phase.equals(
                                                                    "repairing",
                                                                    true
                                                                ) ->
                                                                    "agent:activity:repairing"

                                                                else ->
                                                                    "agent:activity"
                                                            }

                                                        title =
                                                            when {
                                                                phase.equals(
                                                                    "reading",
                                                                    true
                                                                ) ->
                                                                    "Inspecting project files…"

                                                                phase.equals(
                                                                    "writing",
                                                                    true
                                                                ) ->
                                                                    "Writing project files…"

                                                                phase.equals(
                                                                    "building",
                                                                    true
                                                                ) ||
                                                                    phase.equals(
                                                                        "running",
                                                                        true
                                                                    ) ->
                                                                    "Running project validation…"

                                                                phase.equals(
                                                                    "repairing",
                                                                    true
                                                                ) ->
                                                                    "Repairing project…"

                                                                else ->
                                                                    "Working on project…"
                                                            }

                                                        status =
                                                            "running"
                                                    }

                                                    else -> {
                                                        return@withContext
                                                    }
                                                }

                                                val existingIndex =
                                                    messages.indexOfLast {
                                                        it.role == "process" &&
                                                            it.processId == processId
                                                    }

                                                val processMessage =
                                                    ChatMessage(
                                                        role = "process",
                                                        text = title,
                                                        processId = processId,
                                                        processStatus = status
                                                    )

                                                if (existingIndex >= 0) {
                                                    messages[existingIndex] =
                                                        messages[existingIndex]
                                                            .copy(
                                                                text = title,
                                                                processStatus = status
                                                            )
                                                } else {
                                                    messages.add(
                                                        processMessage
                                                    )
                                                }
                                            }
                                        }
                                    }

                                    val downloadedProjectArtifacts =
                                        generatedProjectPaths.mapNotNull { sourcePath ->
                                            runCatching {
                                                downloadEclipseWorkspaceArtifact(
                                                    context = context,
                                                    token = token,
                                                    projectId = projectIdForAgent,
                                                    sourcePath = sourcePath
                                                )
                                            }.getOrElse { error ->
                                                android.util.Log.e(
                                                    "ECLIPSEVEX",
                                                    "Agent artifact download failed: $sourcePath",
                                                    error
                                                )
                                                null
                                            }
                                        }

                                    if (downloadedProjectArtifacts.isNotEmpty()) {
                                        withContext(Dispatchers.Main) {
                                            messages.add(
                                                ChatMessage(
                                                    role = "assistant",
                                                    text = "Project files are ready.",
                                                    generatedFiles =
                                                        downloadedProjectArtifacts
                                                )
                                            )
                                        }
                                    }
                                } catch (e: Exception) {
                                    withContext(
                                        Dispatchers.Main
                                    ) {
                                        val processId =
                                            "agent:error"

                                        val existingIndex =
                                            messages.indexOfLast {
                                                it.role == "process" &&
                                                    it.processId == processId
                                            }

                                        val errorMessage =
                                            ChatMessage(
                                                role = "process",
                                                text =
                                                    "Project agent failed",
                                                processId = processId,
                                                processStatus = "failed"
                                            )

                                        if (existingIndex >= 0) {
                                            messages[existingIndex] =
                                                errorMessage
                                        } else {
                                            messages.add(
                                                errorMessage
                                            )
                                        }
                                    }
                                } finally {
                                    withContext(Dispatchers.Main) {
                                        if (imageRequest && filesToSend.isEmpty()) {
                                            messages.removeAll {
                                                it.role == "process" &&
                                                    it.processId == "image_generation"
                                            }
                                        }
                                        isSending = false
                                        generationType = null
                                    }
                                }
                            }
                        }

                        if (!shouldRunProjectAgent) {
                            // ECLIPSEVEX_IMAGE_LIVE_STATUS_V1
                            // Show the live indicator while the image API is working.
                            if (
                                (imageRequest || conversationalImageEdit) &&
                                filesToSend.isEmpty()
                            ) {
                                messages.removeAll { it.role == "process" }
                                messages.add(
                                    ChatMessage(
                                        role = "process",
                                        text = if (conversationalImageEdit)
                                            "Editing previous image…"
                                        else
                                            "Generating image…",
                                        processId = if (conversationalImageEdit)
                                            "image_edit"
                                        else
                                            "image_generation",
                                        processStatus = "running"
                                    )
                                )
                            }

                            scope.launch {
                            try {
                                val result =
                                    withContext(
                                        Dispatchers.IO
                                    ) {
                                        if (
                                            conversationalImageEdit &&
                                            filesToSend.isEmpty()
                                        ) {
                                            val previousImage =
                                                messages.lastOrNull {
                                                    it.role == "assistant" &&
                                                        !it.imageData.isNullOrBlank()
                                                }?.imageData
                                                    ?: throw Exception(
                                                        "No previous image was found to edit."
                                                    )

                                            val imageSize =
                                                detectEclipseImageAspectRatio(
                                                    messageText
                                                )

                                            editEclipseImage(
                                                context = context,
                                                token = token,
                                                imageData = previousImage,
                                                prompt = messageText,
                                                width = imageSize.first,
                                                height = imageSize.second
                                            )
                                        } else if (
                                            imageRequest &&
                                            filesToSend.isEmpty()
                                        ) {
                                            val imageSize =
                                                detectEclipseImageAspectRatio(
                                                    messageText
                                                )

                                            generateEclipseImage(
                                                token = token,
                                                prompt = eclipseImagePrompt(messageText),
                                                width = imageSize.first,
                                                height = imageSize.second
                                            )
                                        } else {
                                            sendChatMessageStream(
                                                token = token,
                                                message = messageText,
                                                model = selectedModel,
                                                provider = selectedProvider,
                                                conversationId =
                                                    conversationId,
                                                projectId = selectedProjectId,
                                                context = context,
                                                attachments =
                                                    filesToSend
                                            ) { event ->

                                                withContext(
                                                    Dispatchers.Main
                                                ) {
                                                    when (
                                                        event.optString("type")
                                                    ) {
                                                        "start" -> {
                                                            conversationId =
                                                                event.optString(
                                                                    "conversationId"
                                                                ).takeIf {
                                                                    it.isNotBlank()
                                                                } ?: conversationId

                                                            streamingResponse = ""

                                                            // Start one continuous activity timer for this request.
                                                            val requestStartedAtMs = System.currentTimeMillis()

                                                            messages.removeAll {
                                                                it.role == "process"
                                                            }

                                                            messages.add(
                                                                ChatMessage(
                                                                    role = "process",
                                                                    text = "Thinking…",
                                                                    processId = "thinking",
                                                                    processStatus = "running",
                                                                    processStartedAtMs = requestStartedAtMs
                                                                )
                                                            )
                                                        }

                                                         "artifact" -> {
    val nested = event.optJSONObject("artifact")
    val id = event.optString("id").takeIf { it.isNotBlank() }
        ?: nested?.optString("id").orEmpty()
    val title = event.optString("title").takeIf { it.isNotBlank() }
        ?: nested?.optString("title").orEmpty()
    val kind = event.optString("kind").takeIf { it.isNotBlank() }
        ?: nested?.optString("kind")?.takeIf { it.isNotBlank() }
        ?: "html"
    val html = event.optString("html").takeIf { it.isNotBlank() }
        ?: nested?.optString("html").orEmpty()
    val url = event.optString("url").takeIf { it.isNotBlank() }
        ?: nested?.optString("url")?.takeIf { it.isNotBlank() }
    val mode = event.optString("mode").takeIf { it.isNotBlank() }
        ?: nested?.optString("mode")?.takeIf { it.isNotBlank() }
    val language = event.optString("language").takeIf { it.isNotBlank() }
        ?: nested?.optString("language")?.takeIf { it.isNotBlank() }
    val resultValue = event.opt("result") ?: nested?.opt("result")
    val result = resultValue?.takeIf { it.toString() != "null" }?.toString()

    if (kind == "html" &&
        id.matches(Regex("[a-fA-F0-9]{32}")) &&
        title.isNotBlank() &&
        html.isNotBlank() &&
        html.toByteArray(Charsets.UTF_8).size <= 200_000
    ) {
        val updatedMessage = ChatMessage(
            role = "artifact",
            text = title.take(160),
            artifactKind = kind,
            artifactUrl = url,
            artifactMode = mode,
            artifactLanguage = language,
            artifactResult = result,
            artifactId = id,
            artifactHtml = html,
            artifactName = title.take(120),
            artifactMimeType = "text/html"
        )
        val existingIndex = messages.indexOfFirst {
            it.role == "artifact" && it.artifactId == id
        }
        if (existingIndex >= 0) {
            messages[existingIndex] = updatedMessage
            android.util.Log.i(
                "ECLIPSEVEX_ARTIFACT",
                "Updated live HTML artifact: $id"
            )
        } else {
            messages.add(updatedMessage)
            android.util.Log.i(
                "ECLIPSEVEX_ARTIFACT",
                "Received live HTML artifact: $id"
            )
        }
    } else {
        android.util.Log.w(
            "ECLIPSEVEX_ARTIFACT",
            "Ignored invalid, unsupported, or oversized artifact event"
        )
    }
}

"tool_call_start" -> {
    val tool = event.optString("tool").takeIf { it.isNotBlank() }

    val categoryPhase = when (tool) {
        "file_read", "pdf_extract" -> "reading"
        "file_write", "apply_patch", "git_commit" -> "writing"
        "code_interpreter", "code_interpreter_docker",
        "repl", "shell_exec", "docker_shell_exec" -> "running"
        "web_search", "http_request", "retrieval",
        "scan_chunks", "digest_collect" -> "research"
        "think", "calculator", "llm" -> "thinking"
        "image_generate", "text_to_speech", "audio_transcribe" -> "generating"
        else -> tool ?: "working"
    }

    val normalizedPhase = if (tool != null) "tool:$tool" else categoryPhase

    val title = event.optString("status")
        .takeIf { it.isNotBlank() }
        ?: tool?.let { "Working with $it…" }
        ?: "Working…"

    // Carry the original request timer through tool changes.
    val toolStartedAtMs = messages.firstOrNull {
        it.role == "process" &&
            it.processStatus == "running" &&
            it.processStartedAtMs > 0L
    }?.processStartedAtMs ?: System.currentTimeMillis()

    val toolMessage = ChatMessage(
        role = "process",
        text = title,
        processId = normalizedPhase,
        processStatus = "running",
        processStartedAtMs = toolStartedAtMs,
        toolStartMs = System.currentTimeMillis()
    )

    val existingToolIndex = messages.indexOfLast {
        it.role == "process" && it.processId == normalizedPhase
    }

    if (existingToolIndex >= 0) {
        messages[existingToolIndex] = toolMessage
    } else {
        messages.add(toolMessage)
    }
}
"tool_call_end" -> {
    val tool = event.optString("tool").takeIf { it.isNotBlank() }

    val categoryPhase = when (tool) {
        "file_read", "pdf_extract" -> "reading"
        "file_write", "apply_patch", "git_commit" -> "writing"
        "code_interpreter", "code_interpreter_docker",
        "repl", "shell_exec", "docker_shell_exec" -> "running"
        "web_search", "http_request", "retrieval",
        "scan_chunks", "digest_collect" -> "research"
        "think", "calculator", "llm" -> "thinking"
        "image_generate", "text_to_speech", "audio_transcribe" -> "generating"
        else -> tool ?: "working"
    }

    // Clear only the exact tool indicator; don't remove another tool.
    if (tool != null) {
        val matchingId = "tool:$tool"
        messages.removeAll {
            it.role == "process" && it.processId == matchingId
        }
    }
}
 "activity" -> {
    val phase = event.optString("phase", "agent")
    val tool = event.optString("tool").takeIf { it.isNotBlank() }
    val statusText = event.optString("status").takeIf { it.isNotBlank() }

    /*
     * Preserve established workflow phases. For generic tool activities,
     * use the actual tool name so different tools do not share process IDs.
     */
    val categoryPhase = when {
        phase.equals("thinking", true) -> "thinking"
        phase.equals("reading_attachment", true) -> "reading_attachment"
        phase.equals("reading", true) || tool == "file_read" -> "reading"
        phase.equals("writing", true) || tool == "file_write" -> "writing"
        phase.equals("execution", true) ||
            phase.equals("running", true) ||
            tool in setOf(
                "code_interpreter", "code_interpreter_docker",
                "repl", "shell_exec", "docker_shell_exec"
            ) -> "running"
        phase.equals("research", true) ||
            tool in setOf(
                "web_search", "http_request", "retrieval",
                "scan_chunks", "digest_collect"
            ) -> "research"
        phase.equals("generating", true) ||
            tool in setOf("image_generate", "text_to_speech", "audio_transcribe") ->
            "generating"
        phase.equals("creating_file", true) -> "creating_file"
        phase.equals("analyzing_image", true) -> "analyzing_image"
        phase.equals("analyzing_video", true) -> "analyzing_video"
        phase.equals("verification", true) -> "verification"
        phase.equals("tool", true) && tool != null -> "tool:$tool"
        phase.equals("completed", true) || phase.equals("planning", true) -> ""
        else -> phase.trim().lowercase().replace(Regex("\\s+"), "_")
    }

    // Tool IDs are unique. Workflow activities retain their existing phases.
    val normalizedPhase = if (tool != null) "tool:$tool" else categoryPhase

    if (normalizedPhase.isBlank()) {
        return@withContext
    }

    val title = when {
        statusText != null -> statusText
        categoryPhase == "thinking" -> "Thinking…"
        categoryPhase == "reading_attachment" -> "Reading file…"
        categoryPhase == "reading" -> "Reading files…"
        categoryPhase == "writing" -> "Writing files…"
        categoryPhase == "running" -> "Running code…"
        categoryPhase == "research" -> "Researching…"
        categoryPhase == "generating" -> "Generating…"
        categoryPhase == "creating_file" -> "Creating file…"
        categoryPhase == "analyzing_image" -> "Analyzing your image…"
        categoryPhase == "analyzing_video" -> "Analyzing your video…"
        categoryPhase == "verification" -> "Verifying the result…"
        else -> tool?.let { "Working with $it…" } ?: phase
    }

    // Never let generic thinking updates erase active tool indicators.
    val hasActiveTool = messages.any {
        it.role == "process" &&
            it.processStatus == "running" &&
            it.processId?.startsWith("tool:") == true
    }

    if (categoryPhase == "thinking" && hasActiveTool && tool == null) {
        return@withContext
    }

    // Reuse the active request timer rather than restarting it per activity.
    val activityStartedAtMs = messages.firstOrNull {
        it.role == "process" &&
            it.processStatus == "running" &&
            it.processStartedAtMs > 0L
    }?.processStartedAtMs ?: System.currentTimeMillis()

    val activityMessage = ChatMessage(
        role = "process",
        text = title,
        processId = normalizedPhase,
        processStatus = "running",
        processStartedAtMs = activityStartedAtMs
    )

    if (tool != null) {
        // Update only this tool and preserve the other running tools.
        val existingToolIndex = messages.indexOfLast {
            it.role == "process" && it.processId == normalizedPhase
        }

        if (existingToolIndex >= 0) {
            messages[existingToolIndex] = activityMessage
        } else {
            messages.add(activityMessage)
        }
    } else {
        // Generic activity must not replace an active tool's status.
        if (hasActiveTool) return@withContext

        messages.removeAll { it.role == "process" }
        messages.add(activityMessage)
    }
}
"tool_result" -> { // ECLIPSE_INLINE_TOOLS
    val tool = event.optString("tool").takeIf { it.isNotBlank() && it != "null" }
    if (tool != null) {
        val matchingId = "tool:$tool"
        val ok = if (event.has("success")) event.optBoolean("success", true) else true
        val latencySec = event.optDouble("latency", -1.0)
        val rowIndex = messages.indexOfLast {
            it.role == "process" && it.processId == matchingId
        }
        val running = if (rowIndex >= 0) messages[rowIndex] else null
        val measuredMs = if (running != null && running.toolStartMs > 0L) {
            System.currentTimeMillis() - running.toolStartMs
        } else {
            -1L
        }
        val durationMs = when {
            !latencySec.isNaN() && latencySec >= 0.0 -> (latencySec * 1000.0).toLong()
            measuredMs >= 0L -> measuredMs
            else -> -1L
        }
        val row = ChatMessage(
            role = "toolrow",
            text = tool,
            processStartedAtMs = running?.processStartedAtMs ?: 0L,
            toolName = tool,
            toolDetail = eclipseToolDetail(event),
            toolDurationMs = durationMs,
            toolOk = ok,
            toolDoneAtMs = System.currentTimeMillis(),
            toolStartMs = running?.toolStartMs ?: 0L
        )
        if (rowIndex >= 0) {
            messages[rowIndex] = row
        } else {
            messages.add(row)
        }
        if (rowIndex >= 0 &&
            messages.none { it.role == "process" && it.processStatus == "running" }
        ) {
            val resumedStartedAtMs = messages.firstOrNull {
                it.role == "process" && it.processStartedAtMs > 0L
            }?.processStartedAtMs
                ?: running?.processStartedAtMs?.takeIf { it > 0L }
                ?: System.currentTimeMillis()
            messages.add(
                ChatMessage(
                    role = "process",
                    text = "Thinking…",
                    processId = "thinking",
                    processStatus = "running",
                    processStartedAtMs = resumedStartedAtMs
                )
            )
        }
    }
}

"content" -> {
                                                            val chunk =
                                                                event.optString("content")

                                                            if (chunk.isNotEmpty()) {

                                                                /*
                                                                 * Assistant output has now started.
                                                                 *
                                                                 * Remove Thinking completely before
                                                                 * displaying the response.
                                                                 */
                                                                messages.removeAll {
                                                                    it.role == "process"
                                                                }

                                                                streamingResponse += chunk

                                                                /*
                                                                 * Continue updating the SAME assistant
                                                                 * message instead of creating another
                                                                 * assistant bubble for every chunk.
                                                                 */
                                                                val eclipseLast = messages.lastOrNull()
                        val eclipseAfterTool = eclipseLast != null && (
                            eclipseLast.role == "toolrow" ||
                            (eclipseLast.role == "process" &&
                                eclipseLast.processId?.startsWith("tool:") == true)
                        )
                        var assistantIndex = messages.indexOfLast {
                            it.role == "assistant" && it.streaming
                        }
                        var eclipseContinuation = false
                        if (eclipseAfterTool && assistantIndex >= 0) {
                            // ECLIPSE_SEGMENTS: text after a tool call starts a new block below it
                            messages[assistantIndex] = messages[assistantIndex].copy(streaming = false)
                            assistantIndex = -1
                            eclipseContinuation = true
                        }
                        if (assistantIndex >= 0) {
                            messages[assistantIndex] = messages[assistantIndex].copy(
                                text = messages[assistantIndex].text + chunk
                            )
                        } else {
                            messages.add(
                                ChatMessage(
                                    role = "assistant",
                                    text = chunk,
                                    streaming = true,
                                    continuation = eclipseContinuation
                                )
                            )
                        }
                                                            }
                                                        }
"done" -> {
                                                            conversationId =
                                                                event.optString(
                                                                    "conversationId"
                                                                ).takeIf {
                                                                    it.isNotBlank()
                                                                } ?: conversationId

                                                            val finalText =
                                                                event.optString(
                                                                    "response",
                                                                    streamingResponse
                                                                )

                                                            streamingResponse =
                                                                finalText

                                                            val assistantIndex =
                                                                messages.indexOfLast {
                                                                    it.role == "assistant" &&
                                                                    it.streaming
                                                                }

                                                            if (assistantIndex >= 0) {
                                                                messages[assistantIndex] =
                                                                    messages[assistantIndex].copy(
                                                                        text = eclipseSegmentText(messages, assistantIndex, finalText),
                                                                        streaming = false
                                                                    )
                                                            } else if (finalText.isNotBlank()) {
                                                                messages.add(
                                                                    ChatMessage(
                                                                        role = "assistant",
                                                                        text = finalText,
                                                                        streaming = false
                                                                    )
                                                                )
                                                            }

                                                            /*
                                                             * The backend has delivered the actual
                                                             * final response/result. Complete every
                                                             * remaining workflow phase now.
                                                             */
                                                            messages.removeAll {
                                                                it.role == "process"
                                                            }

                                                            /*
                                                             * Do not add a visible "Completed"
                                                             * process row. The final assistant output
                                                             * is the end of the workflow.
                                                             */
                                                        }
"error" -> {
                                                            errorMessage =
                                                                event.optString(
                                                                    "error",
                                                                    "AI streaming provider failed"
                                                                )

                                                            messages.removeAll {
                                                                it.role == "process"
                                                            }
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }

                                conversationId =
                                    result.conversationId

                                if (imageRequest && filesToSend.isEmpty()) {
                                    messages.removeAll {
                                        it.role == "process" &&
                                            it.processId == "image_generation"
                                    }
                                }

                                android.util.Log.i(
                                    "ECLIPSEVEX_ARTIFACT",
                                    "Chat completed: toolResults=${result.toolResults.size}, " +
                                        "fileWrites=${result.toolResults.count { it.tool == "file_write" }}, " +
                                        "selectedProject=${!selectedProjectId.isNullOrBlank()}"
                                )
                                val workspaceArtifacts =
                                    result.toolResults
                                        .filter {
                                            it.tool == "file_write" &&
                                                it.success &&
                                                !it.path.isNullOrBlank()
                                        }
                                        .mapNotNull { it.path }
                                        .distinct()
                                        .mapNotNull { sourcePath ->
                                            try {
                                                withContext(Dispatchers.IO) { downloadEclipseWorkspaceArtifact(
                                                    context = context,
                                                    token = token,
                                                    projectId = selectedProjectId,
                                                    sourcePath = sourcePath
                                                ) }.also { if (it == null) eclipseDebugToast(context, "Download or save returned nothing: " + sourcePath.substringAfterLast('/')) }
                                            } catch (fileError: Exception) {
 eclipseDebugToast(context, "Download failed: " + fileError.javaClass.simpleName + ": " + (fileError.message ?: ""))
                                                android.util.Log.e(
                                                    "ECLIPSEVEX",
                                                    "Project artifact download failed: $sourcePath",
                                                    fileError
                                                )
                                                null
                                            }
                                        }

                                val workspaceArtifact = workspaceArtifacts.lastOrNull()

                                val generatedArtifact =
                                    workspaceArtifact
                                        ?: if (artifactRequest && workspaceArtifacts.isEmpty() &&
                                    result.toolResults.none { it.tool == "file_write" && it.success }) { // ECLIPSE_NO_FAKE
                                            createEclipseArtifact(
                                                context = context,
                                                request = messageText,
                                                response = cleanEclipseArtifactContent(
                                                    extractEclipseArtifactContent(result.response)
                                                )
                                            )
                                        } else {
                                            null
                                        }

                                /*
                                 * Video generation is classified by Haystack on the
                                 * backend. When OpenMontage returns a video, download
                                 * the authenticated MP4 and expose it as the same
                                 * FileProvider artifact used by the existing UI.
                                 */
                                val backendVideoArtifact =
                                    if (
                                        result.intent == "video_generation" &&
                                        result.video != null
                                    ) {
                                        downloadBackendVideoArtifact(
                                            context = context,
                                            token = token,
                                            video = result.video
                                        )
                                    } else {
                                        null
                                    }

                                val resultArtifactUri =
                                    backendVideoArtifact?.first
                                        ?: result.artifactUri

                                val resultArtifactName =
                                    backendVideoArtifact?.second
                                        ?: result.artifactName

                                val resultArtifactMimeType =
                                    backendVideoArtifact?.third
                                        ?: result.artifactMimeType


                                val finalResponse =
                                    if (workspaceArtifact != null) {
                                        result.response
                                    } else if (generatedArtifact != null) {
                                        "Your file is ready."
                                    } else {
                                        result.response
                                    }
                                val historicalImageTrigger =
                                    !imageRequest &&
                                    filesToSend.isEmpty() &&
                                    eclipseRequestsHistoricalImages(messageText)

                                android.util.Log.i(
                                    "ECLIPSEVEX_HISTORY_IMAGES",
                                    "trigger=$historicalImageTrigger"
                                )

                                val historicalImages =
                                    if (historicalImageTrigger) {
                                        try {
                                            val found = withContext(Dispatchers.IO) {
                                                searchEclipseHistoricalImages(
                                                    token,
                                                    eclipseHistoricalImageQuery(messageText),
                                                    6
                                                )
                                            }
                                            android.util.Log.i(
                                                "ECLIPSEVEX_HISTORY_IMAGES",
                                                "parsed_images=${found.size}"
                                            )
                                            found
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


                                if (
                                    (imageRequest || conversationalImageEdit) &&
                                    filesToSend.isEmpty()
                                ) {
                                    /*
                                 * Image generation and editing return an image directly.
                                 * Append a new assistant message so prior versions remain
                                 * available in the conversation history.
                                 */
                                    messages.add(
                                        ChatMessage(
                                            role = "assistant",
                                            text = if (conversationalImageEdit)
                                                "Here is the edited image."
                                            else
                                                finalResponse,
                                            responseWarning = if (result.incompleteResponse) "This response may be incomplete because the AI reached its output limit. Ask it to continue." else null,
                                            artifactUri =
                                                generatedArtifact?.uri?.toString()
                                                    ?: resultArtifactUri,
                                            artifactName =
                                                generatedArtifact?.name
                                                    ?: resultArtifactName,
                                            artifactMimeType =
                                                generatedArtifact?.mimeType
                                                    ?: resultArtifactMimeType,
                                            imageData = result.imageData,
                                            imagePrompt =
                                                if (result.imageData != null) {
                                                    messageText
                                                } else {
                                                    null
                                                }
                                        )
                                    )
                                } else {
                                    /*
                                     * Text streaming already created the
                                     * assistant message.
                                     *
                                     * Update the existing row instead of
                                     * creating a duplicate.
                                     */
                                    val assistantIndex =
                                        messages.indexOfLast {
                                            it.role == "assistant"
                                        }

                                    if (assistantIndex >= 0) {
                                        messages[assistantIndex] =
                                            messages[assistantIndex].copy(
                                                text = finalResponse,
                                                diagnosticStreamedChars = result.diagnosticStreamedChars,
                                                diagnosticDoneChars = result.diagnosticDoneChars,
                                                diagnosticSelectedChars = finalResponse.length,
                                                diagnosticUsedDoneResponse = result.diagnosticUsedDoneResponse,
                                                diagnosticFinishReason = result.finishReason,
                                                diagnosticIncomplete = result.incompleteResponse,
                                                diagnosticEnding = result.diagnosticEnding,
                                                streaming = false,
                                                responseWarning = if (result.incompleteResponse) "This response may be incomplete because the AI reached its output limit. Ask it to continue." else null,
                                                artifactUri =
                                                    generatedArtifact?.uri?.toString()
                                                        ?: resultArtifactUri,
                                                artifactName =
                                                    generatedArtifact?.name
                                                        ?: resultArtifactName,
                                                artifactMimeType =
                                                    generatedArtifact?.mimeType
                                                        ?: resultArtifactMimeType,
                                                generatedFiles = workspaceArtifacts,
                                                historicalImages = historicalImages
                                            )
                                    } else if (finalResponse.isNotBlank()) {
                                        messages.add(
                                            ChatMessage(
                                                role = "assistant",
                                                text = finalResponse,
                                                diagnosticStreamedChars = result.diagnosticStreamedChars,
                                                diagnosticDoneChars = result.diagnosticDoneChars,
                                                diagnosticSelectedChars = finalResponse.length,
                                                diagnosticUsedDoneResponse = result.diagnosticUsedDoneResponse,
                                                diagnosticFinishReason = result.finishReason,
                                                diagnosticIncomplete = result.incompleteResponse,
                                                diagnosticEnding = result.diagnosticEnding,
                                                artifactUri =
                                                    generatedArtifact?.uri?.toString()
                                                        ?: resultArtifactUri,
                                                artifactName =
                                                    generatedArtifact?.name
                                                        ?: resultArtifactName,
                                                artifactMimeType =
                                                    generatedArtifact?.mimeType
                                                        ?: resultArtifactMimeType,
                                                generatedFiles = workspaceArtifacts,
                                                historicalImages = historicalImages
                                            )
                                        )
                                    }
                                }

                            } catch (e: Exception) {
                                errorMessage =
                                    e.message
                                        ?: "Unable to contact ECLIPSEVEX AI."
                            } finally {
                                isSending = false
                                generationType = null
                            }
                            }
                        }
                    },
                    enabled = canSend,
                    modifier = Modifier
                        .size(44.dp)
                        .align(Alignment.BottomEnd)
                ) {
                    ExSendOrb(active = canSend || isSending, busy = isSending)
                }
            }
        }

        TextButton(
            onClick = {
                dashboardOpen = true
                activePanel = null
            },
            enabled = !isSending,
            modifier = Modifier
                .align(Alignment.TopEnd)
            .zIndex(100f)
                .padding(
                    top = 2.dp,
                    end = 6.dp
                )
        ) {
            Text(
                text = "☰",
                color = EclipseText,
                fontSize = 25.sp,
                fontWeight = FontWeight.Bold
            )
        }

        /*
         * Premium dashboard launcher.
         *
         * This is intentionally NOT full-screen.
         */
        if (dashboardOpen) {
            PremiumSidePanel(
                title = "ECLIPSEVEX",
                subtitle = "Workspace",
                onClose = {
                    dashboardOpen = false
                }
            ) {
                PremiumDashboardItem(
                    icon = "+",
                    title = "New chat",
                    subtitle = "Start a fresh conversation",
                    onClick = {
                        if (!isSending) {
                            messages.clear()
                            attachments.clear()
                            input = ""
                            conversationId = null
                            errorMessage = null
                            generationType = null
                            fullScreenImage = null
                            fullScreenImagePrompt = null
                            previewAttachment = null
                            activePanel = null
                            dashboardOpen = false
                        }
                    }
                )

                Spacer(
                    modifier = Modifier.height(10.dp)
                )

                Text(
                    text = "AI MODEL",
                    color = EclipseMuted,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold
                )

                Spacer(
                    modifier = Modifier.height(7.dp)
                )

                PremiumDashboardItem(
                    icon = "✦",
                    title = "AI Model",
                    subtitle = selectedModel,
                    onClick = {
                        pendingModel = selectedModel
                        pendingProvider = selectedProvider
                        activePanel = DashboardPanel.MODEL
                    }
                )

                PanelSectionLabel("WORKSPACE")
                PremiumDashboardItem(
                    icon = "◷",
                    title = "Chat History",
                    subtitle = "Open and manage conversations",
                    onClick = {
                        activePanel = DashboardPanel.HISTORY
                        panelError = null
                        panelLoading = true

                        scope.launch {
                            try {
                                val result =
                                    withContext(
                                        Dispatchers.IO
                                    ) {
                                        loadConversations(token)
                                    }

                                conversations.clear()
                                conversations.addAll(result)
                            } catch (e: Exception) {
                                panelError =
                                    e.message
                                        ?: "Unable to load history."
                            } finally {
                                panelLoading = false
                            }
                        }
                    }
                )

                PremiumDashboardItem(
                    icon = "▣",
                    title = "Projects",
                    subtitle = "Your workspace projects",
                    onClick = {
                        activePanel = DashboardPanel.PROJECTS
                        panelError = null
                        panelLoading = true

                        scope.launch {
                            try {
                                val result =
                                    withContext(
                                        Dispatchers.IO
                                    ) {
                                        loadProjects(token)
                                    }

                                projects.clear()
                                projects.addAll(result)
                            } catch (e: Exception) {
                                panelError =
                                    e.message
                                        ?: "Unable to load projects."
                            } finally {
                                panelLoading = false
                            }
                        }
                    }
                )

                PanelSectionLabel("CREATE")
                PremiumDashboardItem(
                    icon = "⌘",
                    title = "Coding Lab",
                    subtitle = "Build and work with code",
                    onClick = {
                        activePanel = DashboardPanel.CODING
                    }
                )

                PremiumDashboardItem(
                    icon = "▶",
                    title = "Production",
                    subtitle = "OpenMontage video production",
                    onClick = {
                        activePanel = DashboardPanel.PRODUCTION
                        panelError = null
                        panelLoading = true

                        scope.launch {
                            try {
                                val result =
                                    withContext(
                                        Dispatchers.IO
                                    ) {
                                        authorizedGet(
                                            token,
                                            "/api/production/runtime"
                                        )
                                    }

                                productionRuntime = result
                            } catch (e: Exception) {
                                productionRuntime = null
                                panelError =
                                    e.message
                                        ?: "Unable to connect to OpenMontage."
                            } finally {
                                panelLoading = false
                            }
                        }
                    }
                )

                PremiumDashboardItem(
                    icon = "▧",
                    title = "Images",
                    subtitle = "Image workspace",
                    onClick = {
                        activePanel = DashboardPanel.IMAGES
                        panelError = null
                        panelLoading = true

                        scope.launch {
                            try {
                                val result =
                                    withContext(
                                        Dispatchers.IO
                                    ) {
                                        loadImages(token)
                                    }

                                images.clear()
                                images.addAll(result)
                            } catch (e: Exception) {
                                panelError =
                                    e.message
                                        ?: "Unable to load images."
                            } finally {
                                panelLoading = false
                            }
                        }
                    }
                )

                PanelSectionLabel("LIBRARY")
                PremiumDashboardItem(
                    icon = "□",
                    title = "Files",
                    subtitle = "Uploaded workspace files",
                    onClick = {
                        activePanel = DashboardPanel.FILES
                    }
                )

                PremiumDashboardItem(
                    icon = "⌕",
                    title = "Research",
                    subtitle = "Saved research workspace",
                    onClick = {
                        activePanel = DashboardPanel.RESEARCH
                        panelError = null
                        panelLoading = true

                        scope.launch {
                            try {
                                val result =
                                    withContext(
                                        Dispatchers.IO
                                    ) {
                                        loadResearch(token)
                                    }

                                researchItems.clear()
                                researchItems.addAll(result)
                            } catch (e: Exception) {
                                panelError =
                                    e.message
                                        ?: "Unable to load research."
                            } finally {
                                panelLoading = false
                            }
                        }
                    }
                )

                PanelSectionLabel("ACCOUNT")
                PremiumDashboardItem(
                    icon = "◉",
                    title = "Profile",
                    subtitle = "Account and session",
                    onClick = {
                        activePanel = DashboardPanel.PROFILE
                    }
                )

                PremiumDashboardItem(
                    icon = "◐",
                    title = "Theme",
                    subtitle = themeMode.label,
                    onClick = {
                        activePanel = DashboardPanel.THEME
                    }
                )

                Spacer(
                    modifier = Modifier.height(8.dp)
                )

                TextButton(
                    onClick = {
                        dashboardOpen = false
                        onLogout()
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "↪  Sign out",
                        color = EclipsePink,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
        }

        /*
         * Feature panels.
         *
         * These are medium-sized right-side previews.
         * They do not replace the entire chat screen.
         */
        activePanel?.let { panel ->
            PremiumFeaturePanel(
                panel = panel,
                onClose = {
                    activePanel = null
                }
            ) {
                when (panel) {

                    DashboardPanel.HISTORY -> {
                        PanelSubtitle("Your recent ECLIPSEVEX conversations")

                        if (panelLoading) {
                            PanelLoading()
                        } else if (panelError != null) {
                            PanelError(panelError!!)
                        } else if (conversations.isEmpty()) {
                            EmptyPanelState(
                                icon = "◷",
                                text = "No conversations yet."
                            )
                        } else {
                            Column(
                                verticalArrangement =
                                    Arrangement.spacedBy(8.dp)
                            ) {
                                conversations.forEach { conversation ->
                                    ConversationRow(
                                        conversation =
                                            conversation,
                                        onOpen = {
                                            scope.launch {
                                                try {
                                                    val detail =
                                                        withContext(
                                                            Dispatchers.IO
                                                        ) {
                                                            loadConversation(
                                                                token,
                                                                conversation.id
                                                            )
                                                        }

                                                    messages.clear()

                                                    detail.messages.forEach {
                                                        messages.add(
                                                            ChatMessage(
                            role = it.role,
                            text = it.content,
                            artifactKind = "html",
                            artifactId = it.artifactId,
                            artifactHtml = it.artifactHtml,
                            artifactName = it.artifactTitle,
                            artifactMimeType = if (it.artifactHtml != null) "text/html" else null
                        )
                                                        )
                                                    }

                                                    conversationId =
                                                        conversation.id

                                                    activePanel = null
                                                } catch (e: Exception) {
                                                    panelError =
                                                        e.message
                                                            ?: "Unable to open conversation."
                                                }
                                            }
                                        },
                                        onDelete = {
                                            scope.launch {
                                                try {
                                                    withContext(
                                                        Dispatchers.IO
                                                    ) {
                                                        deleteConversation(
                                                            token,
                                                            conversation.id
                                                        )
                                                    }

                                                    conversations.remove(
                                                        conversation
                                                    )

                                                    if (
                                                        conversationId ==
                                                        conversation.id
                                                    ) {
                                                        messages.clear()
                                                        conversationId = null
                                                    }
                                                } catch (e: Exception) {
                                                    panelError =
                                                        e.message
                                                            ?: "Unable to delete conversation."
                                                }
                                            }
                                        }
                                    )
                                }
                            }
                        }
                    }

                    DashboardPanel.MODEL -> {
                        PanelSubtitle("Choose the model before applying")

                        ModelSelectionCard(
                            title = "ECLIPSEVEX Auto",
                            description =
                                "Balanced routing for general conversations.",
                            selected =
                                pendingModel ==
                                    "ECLIPSEVEX Auto",
                            onClick = {
                                pendingModel =
                                    "ECLIPSEVEX Auto"
                            }
                        )

                        ModelSelectionCard(
                            title = "ECLIPSEVEX Fast",
                            description =
                                "Optimized for faster everyday responses.",
                            selected =
                                pendingModel ==
                                    "ECLIPSEVEX Fast",
                            onClick = {
                                pendingModel =
                                    "ECLIPSEVEX Fast"
                            }
                        )

                        Spacer(
                            modifier = Modifier.height(12.dp)
                        )

                        PanelSubtitle("Choose the engine for your chat")

                        ModelSelectionCard(
                            title = "OpenJarvis",
                            description = "Default provider for your existing AI workflow.",
                            selected = pendingProvider == "openjarvis",
                            onClick = {
                                pendingProvider = "openjarvis"
                            }
                        )

                        ModelSelectionCard(
                            title = "PicoClaw",
                            description = "Use the PicoClaw agent through your backend.",
                            selected = pendingProvider == "picoclaw",
                            onClick = {
                                pendingProvider = "picoclaw"
                            }
                        )

                        Spacer(
                            modifier = Modifier.height(12.dp)
                        )

                        Button(
                            onClick = {
                                selectedModel = pendingModel
                                selectedProvider = pendingProvider
                                context.getSharedPreferences(
                                    "eclipsevex_preferences",
                                    Context.MODE_PRIVATE
                                ).edit()
                                    .putString("ai_provider", pendingProvider)
                                    .apply()
                                activePanel = null
                                dashboardOpen = true
                            },
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(14.dp),
                            colors =
                                ButtonDefaults.buttonColors(
                                    containerColor =
                                        EclipsePurple
                                )
                        ) {
                            Text(
                                "Apply model",
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }

                    DashboardPanel.THEME -> {
                        PanelSubtitle("Personalize your ECLIPSEVEX workspace")

                        ThemeOption(
                            title = "System",
                            description =
                                "Follow your Android system theme.",
                            selected =
                                themeMode ==
                                    EclipseThemeMode.SYSTEM,
                            onClick = {
                                themeMode =
                                    EclipseThemeMode.SYSTEM
                                saveThemeMode(
                                    context,
                                    themeMode
                                )
                            }
                        )

                        ThemeOption(
                            title = "AI",
                            description =
                                "ECLIPSEVEX signature dark workspace.",
                            selected =
                                themeMode ==
                                    EclipseThemeMode.AI,
                            onClick = {
                                themeMode =
                                    EclipseThemeMode.AI
                                saveThemeMode(
                                    context,
                                    themeMode
                                )
                            }
                        )

                        ThemeOption(
                            title = "Light",
                            description =
                                "Bright workspace appearance.",
                            selected =
                                themeMode ==
                                    EclipseThemeMode.LIGHT,
                            onClick = {
                                themeMode =
                                    EclipseThemeMode.LIGHT
                                saveThemeMode(
                                    context,
                                    themeMode
                                )
                            }
                        )

                        ThemeOption(
                            title = "Dark",
                            description =
                                "Classic dark workspace.",
                            selected =
                                themeMode ==
                                    EclipseThemeMode.DARK,
                            onClick = {
                                themeMode =
                                    EclipseThemeMode.DARK
                                saveThemeMode(
                                    context,
                                    themeMode
                                )
                            }
                        )
                    }

                    DashboardPanel.PROJECTS -> {
                        PanelSubtitle("Workspace projects")

                        if (panelLoading) {
                            PanelLoading()
                        } else if (projects.isEmpty()) {
                            EmptyPanelState(
                                icon = "▣",
                                text = "No projects yet."
                            )
                        } else {
                            Column(
                                verticalArrangement =
                                    Arrangement.spacedBy(8.dp)
                            ) {
                                projects.forEach { project ->
                                    PremiumListCard(
                                        icon =
                                            if (selectedProjectId == project.id) {
                                                "✓"
                                            } else {
                                                "▣"
                                            },
                                        title = project.name,
                                        subtitle =
                                            if (selectedProjectId == project.id) {
                                                "Selected project"
                                            } else {
                                                project.description
                                                    .ifBlank {
                                                        "Project workspace"
                                                    }
                                            },
                                        onClick = {
                                            selectedProjectId = project.id
                                        }
                                    )
                                }
                            }
                        }
                    }

                    DashboardPanel.IMAGES -> {
                        PanelSubtitle("Saved image workspace")

                        if (panelLoading) {
                            PanelLoading()
                        } else if (images.isEmpty()) {
                            EmptyPanelState(
                                icon = "▧",
                                text = "No saved images yet."
                            )
                        } else {
                            Column(
                                verticalArrangement =
                                    Arrangement.spacedBy(8.dp)
                            ) {
                                images.forEach { image ->
                                    PremiumListCard(
                                        icon = "▧",
                                        title =
                                            image.prompt
                                                .ifBlank {
                                                    "Generated image"
                                                },
                                        subtitle =
                                            image.createdAt
                                    )
                                }
                            }
                        }
                    }

                    DashboardPanel.RESEARCH -> {
                        PanelSubtitle("Saved research queries")

                        if (panelLoading) {
                            PanelLoading()
                        } else if (researchItems.isEmpty()) {
                            EmptyPanelState(
                                icon = "⌕",
                                text = "No research saved yet."
                            )
                        } else {
                            Column(
                                verticalArrangement =
                                    Arrangement.spacedBy(8.dp)
                            ) {
                                researchItems.forEach { item ->
                                    PremiumListCard(
                                        icon = "⌕",
                                        title = item.query,
                                        subtitle = item.status
                                    )
                                }
                            }
                        }
                    }

                    DashboardPanel.CODING -> {
                        PanelSubtitle("Developer workspace")

                        EmptyPanelState(
                            icon = "⌘",
                            text =
                                "Coding Lab workspace is ready for backend file integration."
                        )
                    }

                    DashboardPanel.PRODUCTION -> {
                        PanelSubtitle("OpenMontage video production")

                        if (panelLoading) {
                            PanelLoading()
                        } else if (panelError != null) {
                            PanelError(panelError!!)
                        } else {
                            val runtime = productionRuntime

                            if (runtime == null) {
                                EmptyPanelState(
                                    icon = "▶",
                                    text = "OpenMontage runtime information is unavailable."
                                )
                            } else {
                                val pipelines =
                                    runtime.optJSONArray("pipelines")

                                PremiumListCard(
                                    icon = "✓",
                                    title = "OpenMontage connected",
                                    subtitle =
                                        "Python " +
                                            runtime.optString(
                                                "python",
                                                "unknown"
                                            )
                                )

                                Spacer(
                                    modifier = Modifier.height(10.dp)
                                )

                                Text(
                                    text = "VIDEO PIPELINES",
                                    color = EclipseMuted,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold
                                )

                                Spacer(
                                    modifier = Modifier.height(7.dp)
                                )

                                if (
                                    pipelines == null ||
                                    pipelines.length() == 0
                                ) {
                                    EmptyPanelState(
                                        icon = "▶",
                                        text = "No OpenMontage pipelines available."
                                    )
                                } else {
                                    Column(
                                        verticalArrangement =
                                            Arrangement.spacedBy(8.dp)
                                    ) {
                                        repeat(pipelines.length()) { index ->
                                            val pipeline =
                                                pipelines.optString(
                                                    index
                                                )

                                            PremiumListCard(
                                                icon = "▶",
                                                title = pipeline,
                                                subtitle =
                                                    "OpenMontage production pipeline"
                                            )
                                        }
                                    }
                                }

                                Spacer(
                                    modifier = Modifier.height(10.dp)
                                )

                                TextButton(
                                    onClick = {
                                        panelError = null
                                        panelLoading = true

                                        scope.launch {
                                            try {
                                                val result =
                                                    withContext(
                                                        Dispatchers.IO
                                                    ) {
                                                        authorizedGet(
                                                            token,
                                                            "/api/production/runtime"
                                                        )
                                                    }

                                                productionRuntime = result
                                            } catch (e: Exception) {
                                                panelError =
                                                    e.message
                                                        ?: "Unable to refresh OpenMontage."
                                            } finally {
                                                panelLoading = false
                                            }
                                        }
                                    },
                                    modifier =
                                        Modifier.fillMaxWidth()
                                ) {
                                    Text(
                                        text = "Refresh OpenMontage",
                                        color = EclipsePink,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }
                        }
                    }

                    DashboardPanel.FILES -> {
                        WorkspaceFilesPanel(token = token, projectId = selectedProjectId)
                    }

                    DashboardPanel.PROFILE -> {
                        PanelSubtitle("ECLIPSEVEX account")

                        // ECLIPSEVEX_THEME_AWARE
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(18.dp))
                        .background(EclipseInput)
                        .border(1.dp, EclipseBorder, RoundedCornerShape(18.dp))
                        .padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(52.dp)
                            .clip(RoundedCornerShape(26.dp))
                            .background(androidx.compose.ui.graphics.Brush.linearGradient(listOf(EclipsePurple, EclipsePink))),
                        contentAlignment = Alignment.Center
                    ) {
                        EclipseNavIcon("profile", Color.White)
                    }
                    Spacer(modifier = Modifier.width(12.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Signed-in account", color = EclipseText, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                        Text("Authenticated ECLIPSEVEX session", color = EclipseMuted, fontSize = 12.sp)
                    }
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(10.dp))
                            .background(Color(0xFF22C55E).copy(alpha = 0.16f))
                            .padding(horizontal = 9.dp, vertical = 4.dp)
                    ) {
                        Text("Active", color = Color(0xFF22C55E), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                }

                        Spacer(
                            modifier = Modifier.height(10.dp)
                        )

                        Button(
                            onClick = {
                                activePanel = null
                                dashboardOpen = false
                                onLogout()
                            },
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(14.dp),
                            colors =
                                ButtonDefaults.buttonColors(
                                    containerColor =
                                        Color(0xFFFF7187).copy(alpha = 0.14f),
                                    contentColor =
                                        Color(0xFFE5484D)
                                )
                        ) {
                            Text(
                                "Sign out",
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            }
        }

        previewAttachment?.let { attachment ->
            AttachmentPreviewPanel(
                attachment = attachment,
                onClose = {
                    previewAttachment = null
                }
            )
        }

        if (attachmentChooserOpen) {
            ExAttachmentSheet(
                onClose = {
                    attachmentChooserOpen = false
                },
                onImages = {
                    attachmentChooserOpen = false
                    imagePicker.launch(
                        arrayOf("image/*")
                    )
                },
                onDocuments = {
                    attachmentChooserOpen = false
                    documentPicker.launch(
                        arrayOf(
                            "application/pdf",
                            "text/plain",
                            "text/csv",
                            "application/msword",
                            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                            "application/vnd.ms-excel",
                            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                        )
                    )
                },
                onAllFiles = {
                    attachmentChooserOpen = false
                    allFilesPicker.launch(
                        arrayOf("*/*")
                    )
                }
            )
        }

        if (imageEditDialogOpen) {
            AlertDialog(
                onDismissRequest = {
                    if (!isEditingImage) imageEditDialogOpen = false
                },
                title = { Text("Edit image") },
                text = {
                    Column {
                        Text("Describe the changes you want to make.")
                        OutlinedTextField(
                            value = imageEditPrompt,
                            onValueChange = { imageEditPrompt = it },
                            label = { Text("Editing instructions") },
                            placeholder = {
                                Text("Example: change the background to a sunset")
                            },
                            enabled = !isEditingImage,
                            minLines = 3,
                            maxLines = 6
                        )
                        if (isEditingImage) {
                            Text(
                                "Editing image… This may take a few minutes.",
                                modifier = Modifier.padding(top = 8.dp)
                            )
                        }
                    }
                },
                confirmButton = {
                    TextButton(
                        enabled = !isEditingImage &&
                            imageEditPrompt.isNotBlank() &&
                            imageBeingEdited != null,
                        onClick = {
                            val sessionToken = token
                            val sourceImage = imageBeingEdited
                            val instruction = imageEditPrompt.trim()

                            if (sessionToken.isNullOrBlank()) {
                                errorMessage = "Please sign in before editing images."
                            } else if (sourceImage != null) {
                                isEditingImage = true
                                errorMessage = null

                                scope.launch {
                                    try {
                                        val result = editEclipseImage(
                                            context = context,
                                            token = sessionToken,
                                            imageData = sourceImage,
                                            prompt = instruction
                                        )
                                        fullScreenImage = result.imageData
                                        fullScreenImagePrompt = instruction
                                        imageEditDialogOpen = false
                                        imageBeingEdited = null
                                    } catch (e: Exception) {
                                        errorMessage = e.message
                                            ?: "Image editing failed."
                                    } finally {
                                        isEditingImage = false
                                    }
                                }
                            }
                        }
                    ) {
                        Text(if (isEditingImage) "Editing…" else "Edit image")
                    }
                },
                dismissButton = {
                    TextButton(
                        enabled = !isEditingImage,
                        onClick = { imageEditDialogOpen = false }
                    ) {
                        Text("Cancel")
                    }
                }
            )
        }


        activePromptOverlay?.let { overlay ->
            PromptActionOverlay(
                state = overlay,
                onDismiss = { activePromptOverlay = null },
                onCopy = { text ->
                    val clipboard = context.getSystemService(
                        Context.CLIPBOARD_SERVICE
                    ) as ClipboardManager
                    clipboard.setPrimaryClip(
                        ClipData.newPlainText("Prompt", text)
                    )
                    Toast.makeText(
                        context,
                        "Prompt copied",
                        Toast.LENGTH_SHORT
                    ).show()
                    activePromptOverlay = null
                },
                onSelectText = {
                    activePromptOverlay = null
                    overlay.onSelectText()
                },
                onEdit = { text ->
                    input = text
                    errorMessage = null
                    activePromptOverlay = null
                },
                onShare = { text ->
                    activePromptOverlay = null
                    try {
                        val shareIntent = Intent(Intent.ACTION_SEND).apply {
                            type = "text/plain"
                            putExtra(Intent.EXTRA_TEXT, text)
                        }
                        context.startActivity(
                            Intent.createChooser(shareIntent, "Share prompt")
                        )
                    } catch (e: Exception) {
                        Toast.makeText(
                            context,
                            "Unable to open sharing",
                            Toast.LENGTH_SHORT
                        ).show()
                    }
                }
            )
        }

        EclipseImageViewerHost(
            imageData = fullScreenImage,
            prompt = fullScreenImagePrompt,
            onClose = {
                fullScreenImage = null
                fullScreenImagePrompt = null
            },
            onEdit = { sourceImage ->
                imageBeingEdited = sourceImage
                imageEditPrompt = fullScreenImagePrompt.orEmpty()
                imageEditDialogOpen = true
            }
        )

        val histImg = fullScreenHistoricalImage
        if (histImg != null) {
            EclipseHistoricalImageViewer(
                image = histImg,
                onClose = { fullScreenHistoricalImage = null }
            )
        }
    }
}

private data class PromptActionOverlayState(
    val text: String,
    val bubbleBounds: Rect,
    val onSelectText: () -> Unit
)

private enum class DashboardPanel {
    HISTORY,
    MODEL,
    THEME,
    PROJECTS,
    CODING,
    PRODUCTION,
    IMAGES,
    FILES,
    RESEARCH,
    PROFILE
}

private enum class EclipseThemeMode(
    val label: String
) {
    SYSTEM("System"),
    AI("AI"),
    LIGHT("Light"),
    DARK("Dark")
}

private data class ConversationPreview(
    val id: String,
    val title: String,
    val preview: String,
    val updatedAt: String,
    val messageCount: Int
)

private data class ConversationMessage(
    val role: String,
    val content: String,
    val artifactId: String? = null,
    val artifactTitle: String? = null,
    val artifactHtml: String? = null
)


@Composable
private fun EclipseFullScreenImageViewer(
    imageData: String,
    prompt: String?,
    onClose: () -> Unit,
    onEdit: (String) -> Unit
) {
    val context = androidx.compose.ui.platform.LocalContext.current

    var bitmap by remember(imageData) {
        mutableStateOf<android.graphics.Bitmap?>(null)
    }
    var imageLoading by remember(imageData) {
        mutableStateOf(true)
    }

    LaunchedEffect(imageData) {
        imageLoading = true
        bitmap = decodeEclipseImage(imageData)
        imageLoading = false
    }

    androidx.compose.ui.window.Dialog(
        onDismissRequest = onClose,
        properties = androidx.compose.ui.window.DialogProperties(
            usePlatformDefaultWidth = false,
            dismissOnBackPress = true,
            dismissOnClickOutside = false
        )
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color.Black)
        ) {
            val previewBitmap = bitmap
            if (previewBitmap != null) {
                Image(
                    bitmap = previewBitmap.asImageBitmap(),
                    contentDescription = "Generated image preview",
                    contentScale = ContentScale.Fit,
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(
                            start = 12.dp,
                            end = 12.dp,
                            top = 72.dp,
                            bottom = 88.dp
                        )
                )
            } else {
                Text(
                    text = if (imageLoading) {
                        "Loading image…"
                    } else {
                        "Unable to display generated image."
                    },
                    color = Color.White,
                    fontSize = 14.sp,
                    modifier = Modifier.align(Alignment.Center)
                )
            }

            Row(
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(
                        horizontal = 12.dp,
                        vertical = 8.dp
                    ),
                horizontalArrangement =
                    Arrangement.SpaceBetween,
                verticalAlignment =
                    Alignment.CenterVertically
            ) {
                TextButton(
                    onClick = onClose,
                    modifier = Modifier.size(46.dp),
                    contentPadding = PaddingValues(0.dp)
                ) {
                    Text(
                        text = "×",
                        color = Color.White,
                        fontSize = 28.sp
                    )
                }

                Text(
                    text = "IMAGE PREVIEW",
                    color = Color.White,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    letterSpacing = 1.sp
                )

                Spacer(
                    modifier = Modifier.size(46.dp)
                )
            }

            Row(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .navigationBarsPadding()
                    .padding(bottom = 14.dp),
                horizontalArrangement =
                    Arrangement.spacedBy(10.dp)
            ) {
                TextButton(
                    onClick = {
                        if (bitmap == null) return@TextButton

                        try {
                            val resolver =
                                context.contentResolver

                            val values =
                                android.content.ContentValues().apply {
                                    put(
                                        android.provider.MediaStore.Downloads.DISPLAY_NAME,
                                        "ECLIPSEVEX_Image_${System.currentTimeMillis()}.png"
                                    )
                                    put(
                                        android.provider.MediaStore.Downloads.MIME_TYPE,
                                        "image/png"
                                    )
                                    put(
                                        android.provider.MediaStore.Downloads.RELATIVE_PATH,
                                        android.os.Environment.DIRECTORY_DOWNLOADS +
                                            "/ECLIPSEVEX AI"
                                    )
                                    put(
                                        android.provider.MediaStore.Downloads.IS_PENDING,
                                        1
                                    )
                                }

                            val uri =
                                resolver.insert(
                                    android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                                    values
                                )

                            val bitmapToSave = bitmap
                            if (uri != null && bitmapToSave != null) {
                                resolver.openOutputStream(uri)
                                    ?.use { output ->
                                        bitmapToSave.compress(
                                            Bitmap.CompressFormat.PNG,
                                            100,
                                            output
                                        )
                                    }

                                values.clear()
                                values.put(
                                    android.provider.MediaStore.Downloads.IS_PENDING,
                                    0
                                )

                                resolver.update(
                                    uri,
                                    values,
                                    null,
                                    null
                                )

                                android.widget.Toast
                                    .makeText(
                                        context,
                                        "Image saved to Downloads/ECLIPSEVEX AI",
                                        android.widget.Toast.LENGTH_SHORT
                                    )
                                    .show()
                            }
                        } catch (_: Exception) {
                            android.widget.Toast
                                .makeText(
                                    context,
                                    "Unable to save image.",
                                    android.widget.Toast.LENGTH_SHORT
                                )
                                .show()
                        }
                    },
                    modifier = Modifier
                        .clip(
                            RoundedCornerShape(18.dp)
                        )
                        .background(
                            Color.White.copy(alpha = 0.12f)
                        )
                ) {
                    Text(
                        text = "↓  Download",
                        color = Color.White,
                        fontSize = 14.sp
                    )
                }

                TextButton(
                    onClick = {
                        onEdit(imageData)
                        onClose()
                    },
                    enabled = imageData.isNotBlank(),
                    modifier = Modifier
                        .clip(
                            RoundedCornerShape(18.dp)
                        )
                        .background(
                            Color.White.copy(alpha = 0.12f)
                        )
                ) {
                    Text(
                        text = "✎  Edit",
                        color = Color.White,
                        fontSize = 14.sp
                    )
                }
            }
        }
    }
}

@Composable
private fun EclipseImageViewerHost(
    imageData: String?,
    prompt: String?,
    onClose: () -> Unit,
    onEdit: (String) -> Unit
) {
    if (!imageData.isNullOrBlank()) {
        EclipseFullScreenImageViewer(
            imageData = imageData,
            prompt = prompt,
            onClose = onClose,
            onEdit = onEdit
        )
    }
}

private data class ConversationDetail(
    val id: String,
    val messages: List<ConversationMessage>
)

private data class ProjectPreview(
    val id: String,
    val name: String,
    val description: String
)


private data class AgentProjectFile(
    val name: String,
    val type: String,
    val path: String
)

private data class ImagePreview(
    val id: String,
    val prompt: String,
    val createdAt: String
)

private data class ResearchPreview(
    val id: String,
    val query: String,
    val status: String
)

// ECLIPSEVEX_PREMIUM_PANEL
@Composable
private fun PanelSectionLabel(text: String) {
    Text(
        text = text,
        color = EclipseMuted,
        fontSize = 11.sp,
        fontWeight = FontWeight.Bold,
        letterSpacing = 1.sp,
        modifier = Modifier.padding(start = 4.dp, top = 14.dp, bottom = 2.dp)
    )
}

@Composable
private fun PanelSubtitle(text: String) {
    Text(
        text = text,
        color = EclipseMuted,
        fontSize = 13.sp,
        modifier = Modifier.padding(start = 2.dp, bottom = 6.dp)
    )
}

@Composable
private fun PremiumSidePanel(
    title: String,
    subtitle: String,
    onClose: () -> Unit,
    content: @Composable ColumnScope.() -> Unit
) {
    Box(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier
                .align(Alignment.TopEnd)
                .zIndex(100f)
                .padding(top = 56.dp, end = 8.dp)
                .widthIn(min = 280.dp, max = 380.dp)
                .fillMaxWidth(0.92f)
                .fillMaxHeight(0.82f)
                .clip(RoundedCornerShape(28.dp))
                .background(EclipseCard)
                .border(1.dp, EclipseBorder, RoundedCornerShape(28.dp))
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(start = 18.dp, end = 14.dp, top = 16.dp, bottom = 14.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(42.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(
                            androidx.compose.ui.graphics.Brush.linearGradient(
                                listOf(EclipsePurple, EclipsePink)
                            )
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Text("E", color = EclipseCard, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                }
                Spacer(modifier = Modifier.width(12.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(title, color = EclipseText, fontSize = 18.sp, fontWeight = FontWeight.Bold, maxLines = 1)
                    Text(subtitle, color = EclipseMuted, fontSize = 12.sp, maxLines = 1)
                }
                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(RoundedCornerShape(18.dp))
                        .background(EclipseBackground)
                        .clickable(onClick = onClose)
                        .semantics { contentDescription = "Close" },
                    contentAlignment = Alignment.Center
                ) {
                    EclipseGlyph("close", EclipseText, 14.dp)
                }
            }
            Box(modifier = Modifier.fillMaxWidth().height(1.dp).background(EclipseBorder))
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 14.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
                content = content
            )
        }
    }
}

@Composable
private fun PremiumFeaturePanel(
    panel: DashboardPanel,
    onClose: () -> Unit,
    content: @Composable ColumnScope.() -> Unit
) {
    val title =
        when (panel) {
            DashboardPanel.HISTORY -> "Chat History"
            DashboardPanel.MODEL -> "AI Model"
            DashboardPanel.THEME -> "Theme"
            DashboardPanel.PROJECTS -> "Projects"
            DashboardPanel.CODING -> "Coding Lab"
            DashboardPanel.PRODUCTION -> "Production"
            DashboardPanel.IMAGES -> "Images"
            DashboardPanel.FILES -> "Files"
            DashboardPanel.RESEARCH -> "Research"
            DashboardPanel.PROFILE -> "Profile"
        }

    Box(
        modifier = Modifier.fillMaxSize()
    ) {
        Column(
            modifier = Modifier
                .align(Alignment.TopEnd)
            .zIndex(100f)
                .padding(
                    top = 56.dp,
                    end = 8.dp
                )
                .widthIn(
                    min = 280.dp,
                    max = 390.dp
                )
                .fillMaxWidth(0.92f)
                .fillMaxHeight(0.82f) // ECLIPSEVEX_PANEL_FIX
                .clip(
                    RoundedCornerShape(
                        topStart = 28.dp,
                        bottomStart = 28.dp
                    )
                )
                .background(EclipseBackground)
                .border(
                    1.dp,
                    EclipseBorder,
                    RoundedCornerShape(
                        topStart = 28.dp,
                        bottomStart = 28.dp
                    )
                )
                .padding(18.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement =
                    Arrangement.SpaceBetween,
                verticalAlignment =
                    Alignment.CenterVertically
            ) {
                Text(
                    title,
                    color = EclipseText,
                    fontSize = 19.sp,
                    fontWeight = FontWeight.Bold
                )

                TextButton(
                    onClick = onClose
                ) {
                    Text(
                        "×",
                        color = EclipseMuted,
                        fontSize = 24.sp
                    )
                }
            }

            Spacer(
                modifier = Modifier.height(8.dp)
            )

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .verticalScroll(rememberScrollState()),
                verticalArrangement =
                    Arrangement.spacedBy(8.dp),
                content = content
            )
        }
    }
}

@Composable
private fun PremiumDashboardItem(
    icon: String,
    title: String,
    subtitle: String,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .background(EclipseInput)
            .border(1.dp, EclipseBorder, RoundedCornerShape(18.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 11.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(42.dp)
                .clip(RoundedCornerShape(13.dp))
                .background(EclipsePurple.copy(alpha = 0.12f)),
            contentAlignment = Alignment.Center
        ) {
            EclipseNavIcon(title, EclipsePurple)
        }
        Spacer(modifier = Modifier.width(12.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                color = EclipseText,
                fontSize = 15.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1
            )
            Text(
                text = subtitle,
                color = EclipseMuted,
                fontSize = 12.sp,
                maxLines = 1,
                overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
            )
        }
        androidx.compose.foundation.Canvas(modifier = Modifier.size(16.dp)) {
            val w = this.size.width
            val sw = 1.8f.dp.toPx()
            val cap = androidx.compose.ui.graphics.StrokeCap.Round
            drawLine(EclipseMuted, androidx.compose.ui.geometry.Offset(w * 0.35f, w * 0.2f), androidx.compose.ui.geometry.Offset(w * 0.65f, w * 0.5f), sw, cap)
            drawLine(EclipseMuted, androidx.compose.ui.geometry.Offset(w * 0.65f, w * 0.5f), androidx.compose.ui.geometry.Offset(w * 0.35f, w * 0.8f), sw, cap)
        }
    }
}

@Composable
private fun EclipseNavIcon(title: String, tint: Color) {
    val key = title.lowercase()
    androidx.compose.foundation.Canvas(modifier = Modifier.size(22.dp)) {
        val w = this.size.width
        val sw = 1.9f.dp.toPx()
        val cap = androidx.compose.ui.graphics.StrokeCap.Round
        val outline = androidx.compose.ui.graphics.drawscope.Stroke(
            width = sw,
            cap = cap,
            join = androidx.compose.ui.graphics.StrokeJoin.Round
        )
        fun pt(x: Float, y: Float) = androidx.compose.ui.geometry.Offset(x / 24f * w, y / 24f * w)
        fun sz(a: Float, b: Float) = androidx.compose.ui.geometry.Size(a / 24f * w, b / 24f * w)
        fun seg(x1: Float, y1: Float, x2: Float, y2: Float) {
            drawLine(color = tint, start = pt(x1, y1), end = pt(x2, y2), strokeWidth = sw, cap = cap)
        }
        fun poly(vararg p: Float) {
            val path = androidx.compose.ui.graphics.Path()
            path.moveTo(p[0] / 24f * w, p[1] / 24f * w)
            var i = 2
            while (i < p.size) {
                path.lineTo(p[i] / 24f * w, p[i + 1] / 24f * w)
                i += 2
            }
            path.close()
            drawPath(path, tint, style = outline)
        }
        when {
            key.contains("new") -> {
                seg(12f, 5f, 12f, 19f)
                seg(5f, 12f, 19f, 12f)
            }
            key.contains("history") || key.contains("conversation") -> {
                drawCircle(tint, radius = 8f / 24f * w, center = pt(12f, 12f), style = outline)
                seg(12f, 7.5f, 12f, 12f)
                seg(12f, 12f, 15.5f, 14f)
            }
            key.contains("model") -> {
                poly(12f, 3f, 14f, 10f, 21f, 12f, 14f, 14f, 12f, 21f, 10f, 14f, 3f, 12f, 10f, 10f)
            }
            key.contains("project") -> {
                drawRoundRect(tint, topLeft = pt(4f, 5f), size = sz(16f, 14f),
                    cornerRadius = androidx.compose.ui.geometry.CornerRadius(3f / 24f * w), style = outline)
                seg(4f, 10f, 20f, 10f)
            }
            key.contains("cod") -> {
                seg(8f, 7f, 3f, 12f); seg(3f, 12f, 8f, 17f)
                seg(16f, 7f, 21f, 12f); seg(21f, 12f, 16f, 17f)
                seg(14f, 5f, 10f, 19f)
            }
            key.contains("product") -> {
                poly(8f, 5f, 19f, 12f, 8f, 19f)
            }
            key.contains("image") -> {
                drawRoundRect(tint, topLeft = pt(3f, 4f), size = sz(18f, 16f),
                    cornerRadius = androidx.compose.ui.geometry.CornerRadius(3f / 24f * w), style = outline)
                drawCircle(tint, radius = 1.8f / 24f * w, center = pt(8.5f, 9.5f), style = outline)
                seg(3f, 17f, 9f, 12f); seg(9f, 12f, 13f, 15f)
                seg(13f, 15f, 16f, 12f); seg(16f, 12f, 21f, 17f)
            }
            key.contains("file") -> {
                poly(6f, 3f, 14f, 3f, 19f, 8f, 19f, 21f, 6f, 21f)
                seg(14f, 3f, 14f, 8f); seg(14f, 8f, 19f, 8f)
            }
            key.contains("research") || key.contains("search") -> {
                drawCircle(tint, radius = 6.5f / 24f * w, center = pt(10.5f, 10.5f), style = outline)
                seg(15.5f, 15.5f, 20f, 20f)
            }
            key.contains("profile") || key.contains("account") -> {
                drawCircle(tint, radius = 3.5f / 24f * w, center = pt(12f, 8f), style = outline)
                drawArc(tint, startAngle = 180f, sweepAngle = 180f, useCenter = false,
                    topLeft = pt(5f, 14f), size = sz(14f, 12f), style = outline)
            }
            key.contains("theme") -> {
                drawCircle(tint, radius = 8f / 24f * w, center = pt(12f, 12f), style = outline)
                drawArc(tint, startAngle = 270f, sweepAngle = 180f, useCenter = true,
                    topLeft = pt(4f, 4f), size = sz(16f, 16f))
            }
            else -> {
                drawCircle(tint, radius = 3f / 24f * w, center = pt(12f, 12f))
            }
        }
    }
}

@Composable
private fun PanelHeader(
    title: String,
    subtitle: String
) {
    Text(
        title,
        color = EclipseText,
        fontSize = 18.sp,
        fontWeight = FontWeight.Bold
    )

    Text(
        subtitle,
        color = EclipseMuted,
        fontSize = 12.sp
    )

    Spacer(
        modifier = Modifier.height(8.dp)
    )
}

@Composable
private fun PanelLoading() {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(160.dp),
        contentAlignment = Alignment.Center
    ) {
        CircularProgressIndicator(
            color = EclipsePurple,
            strokeWidth = 2.dp
        )
    }
}

@Composable
private fun PanelError(message: String) {
    Text(
        text = message,
        color = Color(0xFFFF7187),
        fontSize = 13.sp,
        modifier = Modifier.fillMaxWidth()
    )
}

@Composable
private fun EmptyPanelState(
    icon: String,
    text: String
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(160.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment =
                Alignment.CenterHorizontally
        ) {
            Text(
                icon,
                color = EclipsePurple,
                fontSize = 28.sp
            )

            Spacer(
                modifier = Modifier.height(8.dp)
            )

            Text(
                text,
                color = EclipseMuted,
                fontSize = 13.sp,
                textAlign = TextAlign.Center
            )
        }
    }
}

@Composable
private fun ConversationRow(
    conversation: ConversationPreview,
    onOpen: () -> Unit,
    onDelete: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(15.dp))
            .background(EclipseInput)
            .border(
                1.dp,
                EclipseBorder,
                RoundedCornerShape(15.dp)
            )
            .clickable(onClick = onOpen)
            .padding(
                start = 12.dp,
                top = 11.dp,
                bottom = 8.dp,
                end = 6.dp
            ),
        verticalAlignment =
            Alignment.Top
    ) {
        Column(
            modifier = Modifier.weight(1f)
        ) {
            Text(
                conversation.title,
                color = EclipseText,
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 2
            )

            Spacer(
                modifier = Modifier.height(3.dp)
            )

            Text(
                conversation.preview,
                color = EclipseMuted,
                fontSize = 11.sp,
                maxLines = 2
            )

            Spacer(
                modifier = Modifier.height(4.dp)
            )

            Text(
                "${conversation.messageCount} messages",
                color = EclipsePurple,
                fontSize = 10.sp
            )
        }

        TextButton(
            onClick = onDelete
        ) {
            Text(
                "×",
                color = EclipsePink,
                fontSize = 19.sp
            )
        }
    }
}

@Composable
private fun ModelSelectionCard(
    title: String,
    description: String,
    selected: Boolean,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(
                if (selected)
                    EclipsePurple.copy(alpha = 0.16f)
                else
                    EclipseInput
            )
            .border(
                1.dp,
                if (selected)
                    EclipsePurple
                else
                    EclipseBorder,
                RoundedCornerShape(16.dp)
            )
            .clickable(onClick = onClick)
            .padding(13.dp),
        verticalAlignment =
            Alignment.CenterVertically
    ) {
        // ECLIPSEVEX_INNER_CARDS
                androidx.compose.foundation.Canvas(modifier = Modifier.size(22.dp)) {
                    val r = this.size.width / 2f
                    val c = androidx.compose.ui.geometry.Offset(r, r)
                    if (selected) {
                        drawCircle(EclipsePurple, radius = r, center = c)
                        val sw = 2.dp.toPx()
                        val cap = androidx.compose.ui.graphics.StrokeCap.Round
                        drawLine(EclipseInput, androidx.compose.ui.geometry.Offset(r * 0.5f, r * 1.05f), androidx.compose.ui.geometry.Offset(r * 0.9f, r * 1.4f), sw, cap)
                        drawLine(EclipseInput, androidx.compose.ui.geometry.Offset(r * 0.9f, r * 1.4f), androidx.compose.ui.geometry.Offset(r * 1.5f, r * 0.7f), sw, cap)
                    } else {
                        drawCircle(EclipseMuted, radius = r - 1.dp.toPx(), center = c,
                            style = androidx.compose.ui.graphics.drawscope.Stroke(width = 1.6f.dp.toPx()))
                    }
                }

        Spacer(
            modifier = Modifier.width(10.dp)
        )

        Column(
            modifier = Modifier.weight(1f)
        ) {
            Text(
                title,
                color = EclipseText,
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold
            )

            Text(
                description,
                color = EclipseMuted,
                fontSize = 11.sp
            )
        }
    }
}

@Composable
private fun ThemeOption(
    title: String,
    description: String,
    selected: Boolean,
    onClick: () -> Unit
) {
    ModelSelectionCard(
        title = title,
        description = description,
        selected = selected,
        onClick = onClick
    )
}

@Composable
private fun PremiumListCard(
    icon: String,
    title: String,
    subtitle: String,
    onClick: (() -> Unit)? = null
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(15.dp))
            .background(EclipseInput)
            .border(
                1.dp,
                EclipseBorder,
                RoundedCornerShape(15.dp)
            )
            .then(
                if (onClick != null) {
                    Modifier.clickable { onClick() }
                } else {
                    Modifier
                }
            )
            .padding(13.dp),
        verticalAlignment =
            Alignment.CenterVertically
    ) {
        Text(
            icon,
            color = EclipsePurple,
            fontSize = 20.sp
        )

        Spacer(
            modifier = Modifier.width(10.dp)
        )

        Column {
            Text(
                title,
                color = EclipseText,
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 2
            )

            Text(
                subtitle,
                color = EclipseMuted,
                fontSize = 12.sp,
                maxLines = 2
            )
        }
    }
}

@Composable
private fun AttachmentChooserPanelOld(
    onClose: () -> Unit,
    onImages: () -> Unit,
    onDocuments: () -> Unit,
    onAllFiles: () -> Unit
) {
    Box(
        modifier = Modifier.fillMaxSize()
    ) {
        Column(
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .imePadding()
                .widthIn(min = 300.dp, max = 360.dp)
                .fillMaxWidth(0.88f)
                .clip(
                    RoundedCornerShape(
                        topStart = 26.dp,
                        topEnd = 26.dp
                    )
                )
                .background(EclipseCard)
                .border(
                    1.dp,
                    EclipseBorder,
                    RoundedCornerShape(
                        topStart = 26.dp,
                        topEnd = 26.dp
                    )
                )
                .padding(18.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement =
                    Arrangement.SpaceBetween
            ) {
                Column {
                    Text(
                        "Add attachment",
                        color = EclipseText,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold
                    )

                    Text(
                        "Choose what you want to attach",
                        color = EclipseMuted,
                        fontSize = 11.sp
                    )
                }

                TextButton(onClick = onClose) {
                    Text(
                        "×",
                        color = EclipseText,
                        fontSize = 23.sp
                    )
                }
            }

            Spacer(
                modifier = Modifier.height(10.dp)
            )

            PremiumDashboardItem(
                icon = "▧",
                title = "Images",
                subtitle = "Photos and image files",
                onClick = onImages
            )

            PremiumDashboardItem(
                icon = "□",
                title = "Documents",
                subtitle = "PDF, text, Word and spreadsheet files",
                onClick = onDocuments
            )

            PremiumDashboardItem(
                icon = "📁",
                title = "All files",
                subtitle = "Choose any supported file",
                onClick = onAllFiles
            )
        }
    }
}

// ECLIPSE_SEND_GLOW
@Composable
private fun EclipseSendOrbOld(active: Boolean, busy: Boolean) {
    val transition = rememberInfiniteTransition(label = "sendGlow")
    val breathe by transition.animateFloat(
        initialValue = 0.35f,
        targetValue = 0.9f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = if (busy) 700 else 1800, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "sendBreathe"
    )
    val spin by transition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1100, easing = LinearEasing)
        ),
        label = "sendSpin"
    )
    val plane = remember {
        androidx.compose.ui.graphics.vector.PathParser()
            .parsePathString("m22 2-7 20-4-9-9-4z M22 2 11 13")
            .toPath()
    }
    val iconColor = if (active) Color.White else EclipseMuted
    Box(
        modifier = Modifier
            .size(44.dp)
            .drawBehind {
                if (active) {
                    drawCircle(
                        brush = androidx.compose.ui.graphics.Brush.radialGradient(
                            colors = listOf(
                                EclipsePurple.copy(alpha = 0.55f * breathe),
                                Color.Transparent
                            ),
                            center = center,
                            radius = size.minDimension / 2f
                        )
                    )
                }
            }
            .padding(6.dp)
            .clip(androidx.compose.foundation.shape.CircleShape)
            .background(
                if (active)
                    androidx.compose.ui.graphics.Brush.linearGradient(
                        listOf(Color(0xFF8B5CF6), Color(0xFF5B21B6))
                    )
                else
                    androidx.compose.ui.graphics.Brush.linearGradient(
                        listOf(EclipseBorder, EclipseBorder)
                    )
            ),
        contentAlignment = Alignment.Center
    ) {
        if (busy) {
            androidx.compose.foundation.Canvas(
                modifier = Modifier.fillMaxSize().padding(4.dp)
            ) {
                drawArc(
                    color = Color.White.copy(alpha = 0.92f),
                    startAngle = spin,
                    sweepAngle = 90f,
                    useCenter = false,
                    style = androidx.compose.ui.graphics.drawscope.Stroke(
                        width = 2.dp.toPx(),
                        cap = androidx.compose.ui.graphics.StrokeCap.Round
                    )
                )
            }
        } else {
            androidx.compose.foundation.Canvas(modifier = Modifier.size(20.dp)) {
                val k = size.minDimension / 24f
                scale(scale = k, pivot = androidx.compose.ui.geometry.Offset.Zero) {
                    drawPath(
                        path = plane,
                        color = iconColor,
                        style = androidx.compose.ui.graphics.drawscope.Stroke(
                            width = 1.9f,
                            cap = androidx.compose.ui.graphics.StrokeCap.Round,
                            join = androidx.compose.ui.graphics.StrokeJoin.Round
                        )
                    )
                }
            }
        }
    }
}

private fun addSelectedAttachments(
    context: Context,
    uris: List<Uri>,
    attachments: MutableList<AttachmentDraft>
) {
    val remaining = 10 - attachments.size

    uris.take(remaining).forEach { uri ->
        try {
            context.contentResolver.takePersistableUriPermission(
                uri,
                android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION
            )
        } catch (_: Exception) {
        }

        attachments.add(
            AttachmentDraft(
                uri = uri,
                name = getDisplayName(context, uri),
                mimeType =
                    context.contentResolver.getType(uri)
                        ?: "application/octet-stream",
                size = getFileSize(context, uri)
            )
        )
    }
}

private fun loadThemeMode(
    context: Context
): EclipseThemeMode {
    return try {
        EclipseThemeMode.valueOf(
            context
                .getSharedPreferences(
                    "eclipsevex_preferences",
                    Context.MODE_PRIVATE
                )
                .getString(
                    "theme_mode",
                    EclipseThemeMode.AI.name
                )!!
        )
    } catch (_: Exception) {
        EclipseThemeMode.AI
    }
}

private fun saveThemeMode(
    context: Context,
    mode: EclipseThemeMode
) {
    context
        .getSharedPreferences(
            "eclipsevex_preferences",
            Context.MODE_PRIVATE
        )
        .edit()
        .putString(
            "theme_mode",
            mode.name
        )
        .apply()
}

private fun loadConversations(
    token: String?
): List<ConversationPreview> {
    val json = authorizedGet(
        token,
        "/api/conversations"
    )

    val result = mutableListOf<ConversationPreview>()
    val array = json.optJSONArray("conversations")
        ?: return result

    for (i in 0 until array.length()) {
        val item = array.optJSONObject(i)
            ?: continue

        result.add(
            ConversationPreview(
                id = item.optString("id"),
                title =
                    item.optString(
                        "title",
                        "New conversation"
                    ),
                preview =
                    item.optString(
                        "preview",
                        ""
                    ),
                updatedAt =
                    item.optString(
                        "updatedAt",
                        ""
                    ),
                messageCount =
                    item.optInt(
                        "messageCount",
                        0
                    )
            )
        )
    }

    return result
}

private fun loadConversation(
    token: String?,
    id: String
): ConversationDetail {
    val json = authorizedGet(
        token,
        "/api/conversations/$id"
    )

    val conversation =
        json.optJSONObject("conversation")
            ?: throw Exception(
                "Conversation not found"
            )

    val messages = mutableListOf<ConversationMessage>()
    val array =
        conversation.optJSONArray("messages")

    if (array != null) {
        for (i in 0 until array.length()) {
            val item = array.optJSONObject(i)
                ?: continue

            messages.add(
                ConversationMessage(
                    role =
                        item.optString(
                            "role",
                            "assistant"
                        ),
                    content =
                        item.optString(
                            "content",
                            ""
                        ),
                        artifactId = item.optJSONObject("artifact")?.optString("id")?.takeIf { it.isNotBlank() },
                        artifactTitle = item.optJSONObject("artifact")?.optString("title")?.takeIf { it.isNotBlank() },
                        artifactHtml = item.optJSONObject("artifact")?.optString("html")?.takeIf { it.isNotBlank() }
                )
            )
        }
    }

    val lastArtifactAt = HashMap<String, Int>()
        messages.forEachIndexed { i, m -> m.artifactId?.let { lastArtifactAt[it] = i } }
        val dedupedMessages = messages.filterIndexed { i, m ->
            m.artifactId?.let { lastArtifactAt[it] == i } ?: true
        }

        return ConversationDetail(
        id = conversation.optString(
            "id",
            id
        ),
        messages = dedupedMessages
    )
}

private fun deleteConversation(
    token: String?,
    id: String
) {
    authorizedDelete(
        token,
        "/api/conversations/$id"
    )
}

private fun loadProjects(
    token: String?
): List<ProjectPreview> {
    val json = authorizedGet(
        token,
        "/api/projects"
    )

    val result = mutableListOf<ProjectPreview>()
    val array =
        json.optJSONArray("projects")
            ?: return result

    for (i in 0 until array.length()) {
        val item = array.optJSONObject(i)
            ?: continue

        result.add(
            ProjectPreview(
                id = item.optString("id"),
                name =
                    item.optString(
                        "name",
                        "Project"
                    ),
                description =
                    item.optString(
                        "description",
                        ""
                    )
            )
        )
    }

    return result
}

private fun loadImages(
    token: String?
): List<ImagePreview> {
    val json = authorizedGet(
        token,
        "/api/images"
    )

    val result = mutableListOf<ImagePreview>()
    val array =
        json.optJSONArray("images")
            ?: return result

    for (i in 0 until array.length()) {
        val item = array.optJSONObject(i)
            ?: continue

        result.add(
            ImagePreview(
                id = item.optString("id"),
                prompt =
                    item.optString(
                        "prompt",
                        ""
                    ),
                createdAt =
                    item.optString(
                        "createdAt",
                        ""
                    )
            )
        )
    }

    return result
}

private fun loadResearch(
    token: String?
): List<ResearchPreview> {
    val json = authorizedGet(
        token,
        "/api/research"
    )

    val result = mutableListOf<ResearchPreview>()
    val array =
        json.optJSONArray("research")
            ?: return result

    for (i in 0 until array.length()) {
        val item = array.optJSONObject(i)
            ?: continue

        result.add(
            ResearchPreview(
                id = item.optString("id"),
                query =
                    item.optString(
                        "query",
                        ""
                    ),
                status =
                    item.optString(
                        "status",
                        "created"
                    )
            )
        )
    }

    return result
}

private fun loadProjectAgentFiles(
    token: String,
    projectId: String
): List<AgentProjectFile> {
    val json = authorizedGet(
        token,
        "/api/workspace/files?path=projects/$projectId"
    )

    val array = json.optJSONArray("files") ?: return emptyList()
    val result = mutableListOf<AgentProjectFile>()

    for (i in 0 until array.length()) {
        val item = array.optJSONObject(i) ?: continue

        result.add(
            AgentProjectFile(
                name = item.optString("name", "Unknown"),
                type = item.optString("type", "file"),
                path = item.optString("path", "")
            )
        )
    }

    return result
}

private fun loadProjectAgentPreview(
    token: String,
    projectId: String
): String {
    val json = authorizedGet(
        token,
        "/api/projects/$projectId/preview"
    )

    return json.optString("html")
        .takeIf { it.isNotBlank() }
        ?: throw Exception("Project preview did not return HTML.")
}

private fun authorizedGet(
    token: String?,
    path: String
): JSONObject {
    if (token.isNullOrBlank()) {
        throw Exception(
            "Session expired. Please sign in again."
        )
    }

    val connection =
        URL("$API_BASE_URL$path")
            .openConnection() as HttpURLConnection

    try {
        connection.requestMethod = "GET"
        connection.connectTimeout = 15000
        connection.readTimeout = 20000

        connection.setRequestProperty(
            "Authorization",
            "Bearer $token"
        )

        connection.setRequestProperty(
            "Accept",
            "application/json"
        )

        val code = connection.responseCode

        val stream =
            if (code in 200..299)
                connection.inputStream
            else
                connection.errorStream

        val body =
            stream?.bufferedReader()
                ?.use { it.readText() }
                ?: ""

        val json =
            try {
                JSONObject(body)
            } catch (_: Exception) {
                JSONObject()
            }

        if (code !in 200..299 ||
            !json.optBoolean(
                "success",
                false
            )
        ) {
            throw Exception(
                json.optString(
                    "error",
                    "Request failed"
                )
            )
        }

        return json
    } finally {
        connection.disconnect()
    }
}



private fun eclipseRequestsHistoricalImages(message: String): Boolean {
    val q = message.lowercase()
    val imageWord = listOf(
        "photo", "photos", "picture", "pictures", "image", "images",
        "chobi", "chhobi", "chhabi", "ছবি"
    ).any { q.contains(it) }
    return imageWord
}

private fun eclipseHistoricalImageQuery(message: String): String {
    return message
        .replace(
            Regex(
                """(?i)\b(tell me about|show me|with images?|with pictures?|with photos?|include images?|include pictures?|include photos?|dekhao|dekha|chai|dao|photo|photos|picture|pictures|image|images|chobi|chhobi|chhabi|er|এর|দেখাও|ছবি)\b"""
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
                originalUrl = item.optString("originalUrl").trim(),
                artist = item.optString("artist"),
                license = item.optString("license"),
                attribution = item.optString("attribution"),
                credit = item.optString("credit")
            )
        )
    }

    return results
}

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

private fun authorizedDelete(
    token: String?,
    path: String
) {
    if (token.isNullOrBlank()) {
        throw Exception(
            "Session expired. Please sign in again."
        )
    }

    val connection =
        URL("$API_BASE_URL$path")
            .openConnection() as HttpURLConnection

    try {
        connection.requestMethod = "DELETE"
        connection.connectTimeout = 15000
        connection.readTimeout = 20000

        connection.setRequestProperty(
            "Authorization",
            "Bearer $token"
        )

        connection.setRequestProperty(
            "Accept",
            "application/json"
        )

        val code = connection.responseCode

        val stream =
            if (code in 200..299)
                connection.inputStream
            else
                connection.errorStream

        val body =
            stream?.bufferedReader()
                ?.use { it.readText() }
                ?: ""

        val json =
            try {
                JSONObject(body)
            } catch (_: Exception) {
                JSONObject()
            }

        if (code !in 200..299 ||
            !json.optBoolean(
                "success",
                false
            )
        ) {
            throw Exception(
                json.optString(
                    "error",
                    "Delete failed"
                )
            )
        }
    } finally {
        connection.disconnect()
    }
}

private data class EclipseHistoricalImage(
    val title: String,
    val thumbnailUrl: String,
    val sourceUrl: String,
    val originalUrl: String = "",
    val artist: String = "",
    val license: String = "",
    val attribution: String = "",
    val credit: String = ""
)

private data class ChatMessage(
    val role: String,
    val text: String,
    val artifactKind: String = "html",
    val artifactUrl: String? = null,
    val artifactMode: String? = null,
    val artifactLanguage: String? = null,
    val artifactResult: String? = null,
    val diagnosticStreamedChars: Int? = null,
    val diagnosticDoneChars: Int? = null,
    val diagnosticSelectedChars: Int? = null,
    val diagnosticUsedDoneResponse: Boolean? = null,
    val diagnosticFinishReason: String? = null,
    val diagnosticIncomplete: Boolean? = null,
    val diagnosticEnding: String? = null,
    val artifactUri: String? = null,
    val artifactName: String? = null,
    val artifactMimeType: String? = null,
    val artifactId: String? = null,
    val artifactHtml: String? = null,
    val generatedFiles: List<EclipseGeneratedArtifact> = emptyList(),
    val imageData: String? = null,
    val imagePrompt: String? = null,
    val historicalImages: List<EclipseHistoricalImage> = emptyList(),
    val processId: String? = null,
    val processStatus: String? = null,
    val processStartedAtMs: Long = 0L,
    val toolName: String? = null,
    val toolDetail: String? = null,
    val toolDurationMs: Long = -1L,
    val toolOk: Boolean = true,
    val toolStartMs: Long = 0L,
    val toolDoneAtMs: Long = 0L,
    val streaming: Boolean = false,
    val continuation: Boolean = false,
    val responseWarning: String? = null
)


// ECLIPSE_SEGMENTS
private fun eclipseSegmentText(
    messages: List<ChatMessage>,
    index: Int,
    finalText: String
): String {
    var lastUser = -1
    for (i in index - 1 downTo 0) {
        if (messages[i].role == "user") { lastUser = i; break }
    }
    val earlier = messages.subList(lastUser + 1, index).filter { it.role == "assistant" }
    if (earlier.isEmpty()) return finalText
    val committed = earlier.joinToString("") { it.text }
    return if (finalText.startsWith(committed)) finalText.substring(committed.length) else messages[index].text
}

private data class WorkflowStep(
    val id: String,
    val title: String,
    val phase: String,
    val detail: String,
    val status: String = "running",
    val tool: String? = null
)



@Composable
private fun EclipseInlineProcess(
    steps: List<WorkflowStep>
) {
    if (steps.isEmpty()) return

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(
                start = 2.dp,
                end = 2.dp
            ),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        steps.forEach { step ->

            val icon =
                when (step.status) {
                    "completed" -> "✓"
                    "failed" -> "⚠"
                    else -> "⟳"
                }

            val iconColor =
                when (step.status) {
                    "completed" -> Color(0xFF61DDAA)
                    "failed" -> Color(0xFFFF7187)
                    else -> EclipsePurple
                }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(7.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = icon,
                    color = iconColor,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold
                )

                Text(
                    text = step.title,
                    color = EclipseText,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Medium
                )
            }
        }
    }
}

@Composable
private fun EclipseStreamingAssistant(
    text: String
) {
    if (text.isBlank()) return

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(
                start = 2.dp,
                end = 2.dp
            ),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Text(
            text = "ECLIPSEVEX AI",
            color = EclipsePurple,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = 0.7.sp
        )

        RenderAssistantContent(
            text = text,
            onCopy = {
                // Streaming text becomes copyable once finalized.
            }
        )
    }
}


@Composable
private fun EclipseActionIcon(
    kind: String,
    label: String,
    tint: androidx.compose.ui.graphics.Color,
    onClick: () -> Unit
) {
    Box(
        modifier = Modifier
            .size(36.dp)
            .clip(RoundedCornerShape(10.dp))
            .clickable(onClick = onClick)
            .semantics { contentDescription = label },
        contentAlignment = Alignment.Center
    ) {
        androidx.compose.foundation.Canvas(modifier = Modifier.size(18.dp)) {
            val w = size.width
            val sw = 1.8f.dp.toPx()
            val cap = androidx.compose.ui.graphics.StrokeCap.Round
            val outline = androidx.compose.ui.graphics.drawscope.Stroke(
                width = sw,
                cap = cap,
                join = androidx.compose.ui.graphics.StrokeJoin.Round
            )
            fun pt(x: Float, y: Float) =
                androidx.compose.ui.geometry.Offset(x / 24f * w, y / 24f * w)
            fun seg(x1: Float, y1: Float, x2: Float, y2: Float) {
                drawLine(
                    color = tint,
                    start = pt(x1, y1),
                    end = pt(x2, y2),
                    strokeWidth = sw,
                    cap = cap
                )
            }
            when (kind) {
                "copy" -> {
                    drawRoundRect(
                        color = tint,
                        topLeft = pt(8f, 8f),
                        size = androidx.compose.ui.geometry.Size(12f / 24f * w, 12f / 24f * w),
                        cornerRadius = androidx.compose.ui.geometry.CornerRadius(2.5f / 24f * w),
                        style = outline
                    )
                    seg(8f, 16f, 4f, 16f); seg(4f, 16f, 4f, 4f)
                    seg(4f, 4f, 16f, 4f); seg(16f, 4f, 16f, 8f)
                }
                "check" -> {
                    seg(5f, 12.5f, 10f, 17.5f)
                    seg(10f, 17.5f, 19f, 7f)
                }
                "refresh" -> {
                    drawArc(
                        color = tint,
                        startAngle = -50f,
                        sweepAngle = 280f,
                        useCenter = false,
                        topLeft = pt(4f, 4f),
                        size = androidx.compose.ui.geometry.Size(16f / 24f * w, 16f / 24f * w),
                        style = outline
                    )
                    seg(6.9f, 5.9f, 2.9f, 5.9f)
                    seg(6.9f, 5.9f, 6.2f, 9.8f)
                }
            }
        }
    }
}

@Composable
private fun EclipsePanelIcon(
    kind: String,
    label: String,
    tint: androidx.compose.ui.graphics.Color,
    onClick: () -> Unit
) {
    Box(
        modifier = Modifier
            .size(38.dp)
            .clip(RoundedCornerShape(11.dp))
            .clickable(onClick = onClick)
            .semantics { contentDescription = label },
        contentAlignment = Alignment.Center
    ) {
        androidx.compose.foundation.Canvas(modifier = Modifier.size(19.dp)) {
            val w = size.width
            val sw = 2.dp.toPx()
            val cap = androidx.compose.ui.graphics.StrokeCap.Round
            val outline = androidx.compose.ui.graphics.drawscope.Stroke(
                width = sw,
                cap = cap,
                join = androidx.compose.ui.graphics.StrokeJoin.Round
            )
            fun pt(x: Float, y: Float) =
                androidx.compose.ui.geometry.Offset(x / 24f * w, y / 24f * w)
            fun seg(x1: Float, y1: Float, x2: Float, y2: Float) {
                drawLine(
                    color = tint,
                    start = pt(x1, y1),
                    end = pt(x2, y2),
                    strokeWidth = sw,
                    cap = cap
                )
            }
            when (kind) {
                "expand" -> {
                    seg(16f, 4f, 20f, 4f); seg(20f, 4f, 20f, 8f); seg(14f, 10f, 20f, 4f)
                    seg(8f, 20f, 4f, 20f); seg(4f, 20f, 4f, 16f); seg(4f, 20f, 10f, 14f)
                }
                "close" -> {
                    seg(6f, 6f, 18f, 18f); seg(18f, 6f, 6f, 18f)
                }
                "copy" -> {
                    drawRoundRect(
                        color = tint,
                        topLeft = pt(8f, 8f),
                        size = androidx.compose.ui.geometry.Size(12f / 24f * w, 12f / 24f * w),
                        cornerRadius = androidx.compose.ui.geometry.CornerRadius(2f / 24f * w),
                        style = outline
                    )
                    seg(8f, 16f, 4f, 16f); seg(4f, 16f, 4f, 4f)
                    seg(4f, 4f, 16f, 4f); seg(16f, 4f, 16f, 8f)
                }
                "save" -> {
                    seg(12f, 4f, 12f, 16f); seg(7f, 11f, 12f, 16f); seg(17f, 11f, 12f, 16f)
                    seg(4f, 17f, 4f, 20f); seg(4f, 20f, 20f, 20f); seg(20f, 20f, 20f, 17f)
                }
                else -> {
                    drawCircle(color = tint, radius = 3f / 24f * w, center = pt(6f, 12f), style = outline)
                    drawCircle(color = tint, radius = 3f / 24f * w, center = pt(18f, 6f), style = outline)
                    drawCircle(color = tint, radius = 3f / 24f * w, center = pt(18f, 18f), style = outline)
                    seg(8.7f, 10.7f, 15.3f, 7.3f); seg(8.7f, 13.3f, 15.3f, 16.7f)
                }
            }
        }
    }
}

@Composable
private fun EclipsePanelHeader(
    title: String,
    ping: androidx.compose.runtime.State<Float>,
    isFullscreen: Boolean,
    onFullscreen: () -> Unit,
    onCopy: () -> Unit,
    onSave: () -> Unit,
    onShare: () -> Unit
) {
    val accent = MaterialTheme.colorScheme.primary
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 14.dp, end = 10.dp, top = 12.dp, bottom = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        Box(modifier = Modifier.size(24.dp), contentAlignment = Alignment.Center) {
            androidx.compose.foundation.Canvas(modifier = Modifier.size(24.dp)) {
                drawCircle(
                    color = accent.copy(alpha = 0.5f * (1f - ping.value)),
                    radius = (5f + 7f * ping.value).dp.toPx()
                )
                drawCircle(color = accent, radius = 5.dp.toPx())
            }
        }
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                color = EclipseText,
                style = MaterialTheme.typography.titleMedium,
                maxLines = 1,
                overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
            )
            Text(
                text = "Live preview",
                color = EclipseText.copy(alpha = 0.6f),
                style = MaterialTheme.typography.bodySmall
            )
        }
        Row(
            modifier = Modifier
                .border(0.5.dp, EclipseBorder, RoundedCornerShape(14.dp))
                .padding(3.dp),
            horizontalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            EclipsePanelIcon(
                if (isFullscreen) "close" else "expand",
                if (isFullscreen) "Exit full screen" else "Full screen",
                accent,
                onFullscreen
            )
            EclipsePanelIcon("copy", "Copy code", accent, onCopy)
            EclipsePanelIcon("save", "Save HTML", accent, onSave)
            EclipsePanelIcon("share", "Share", accent, onShare)
        }
    }
}

@Composable
private fun EclipseLivePanelLoading(title: String) {
    val accent = MaterialTheme.colorScheme.primary
    val transition = rememberInfiniteTransition(label = "panelLoading")
    val shimmer by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 900, easing = LinearEasing),
            repeatMode = androidx.compose.animation.core.RepeatMode.Reverse
        ),
        label = "panelLoadingShimmer"
    )
    val bar = accent.copy(alpha = 0.08f + 0.16f * shimmer)

    androidx.compose.material3.Surface(
        modifier = Modifier.fillMaxWidth(),
        color = EclipseCard,
        shape = RoundedCornerShape(20.dp),
        border = androidx.compose.foundation.BorderStroke(1.dp, EclipseBorder)
    ) {
        Column {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(3.dp)
                    .background(accent)
            )
            Column(modifier = Modifier.padding(16.dp)) {
                androidx.compose.material3.Text(
                    text = title.ifBlank { "Building live preview…" },
                    style = MaterialTheme.typography.titleSmall
                )
                androidx.compose.foundation.layout.Spacer(Modifier.height(4.dp))
                androidx.compose.material3.Text(
                    text = "Live preview",
                    style = MaterialTheme.typography.bodySmall,
                    color = accent.copy(alpha = 0.5f + 0.5f * shimmer)
                )
                androidx.compose.foundation.layout.Spacer(Modifier.height(16.dp))
                Box(Modifier.fillMaxWidth(0.55f).height(22.dp).background(bar, RoundedCornerShape(8.dp)))
                androidx.compose.foundation.layout.Spacer(Modifier.height(14.dp))
                Box(Modifier.fillMaxWidth().height(110.dp).background(bar, RoundedCornerShape(14.dp)))
                androidx.compose.foundation.layout.Spacer(Modifier.height(12.dp))
                Box(Modifier.fillMaxWidth(0.85f).height(16.dp).background(bar, RoundedCornerShape(8.dp)))
                androidx.compose.foundation.layout.Spacer(Modifier.height(10.dp))
                Box(Modifier.fillMaxWidth(0.65f).height(16.dp).background(bar, RoundedCornerShape(8.dp)))
                androidx.compose.foundation.layout.Spacer(Modifier.height(10.dp))
                Box(Modifier.fillMaxWidth(0.75f).height(16.dp).background(bar, RoundedCornerShape(8.dp)))
                androidx.compose.foundation.layout.Spacer(Modifier.height(16.dp))
            }
        }
    }
}

@Composable
private fun EclipseLivePanel(
    title: String,
    html: String,
    suggestedName: String
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    var fullscreen by remember { mutableStateOf(false) }
    val accent = MaterialTheme.colorScheme.primary

    val transition = rememberInfiniteTransition(label = "livePanelPing")
    val pingState = transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2000, easing = LinearEasing)
        ),
        label = "livePanelPingValue"
    )

    fun say(message: String) {
        android.widget.Toast.makeText(
            context,
            message,
            android.widget.Toast.LENGTH_SHORT
        ).show()
    }

    fun saveHtml(): EclipseGeneratedArtifact? {
        val baseName = eclipseSafeFileName(suggestedName)
            .removeSuffix(".html")
            .ifBlank { "eclipsevex_design" }
        return createEclipseTextArtifact(
            context,
            "$baseName.html",
            "text/html",
            html
        )
    }

    fun copyHtml() {
        val clipboard = context.getSystemService(
            android.content.Context.CLIPBOARD_SERVICE
        ) as android.content.ClipboardManager
        clipboard.setPrimaryClip(
            android.content.ClipData.newPlainText(title, html)
        )
        say("Code copied")
    }

    fun saveAndNotify() {
        say(
            if (saveHtml() != null) "Saved to Downloads/ECLIPSEVEX"
            else "Could not save HTML"
        )
    }

    fun shareHtml() {
        val saved = saveHtml()
        if (saved == null) {
            say("Could not save HTML for sharing")
            return
        }
        val intent = android.content.Intent(android.content.Intent.ACTION_SEND).apply {
            type = "text/html"
            putExtra(android.content.Intent.EXTRA_STREAM, saved.uri)
            putExtra(android.content.Intent.EXTRA_SUBJECT, title)
            addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
            clipData = android.content.ClipData.newUri(
                context.contentResolver,
                saved.name,
                saved.uri
            )
        }
        context.startActivity(
            android.content.Intent.createChooser(intent, "Share HTML design")
        )
    }

    androidx.compose.material3.Surface(
        modifier = Modifier.fillMaxWidth(),
        color = EclipseCard,
        shape = RoundedCornerShape(20.dp),
        border = androidx.compose.foundation.BorderStroke(1.dp, EclipseBorder)
    ) {
        Column {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(3.dp)
                    .background(accent)
            )
            EclipsePanelHeader(
                title = title,
                ping = pingState,
                isFullscreen = false,
                onFullscreen = { fullscreen = true },
                onCopy = { copyHtml() },
                onSave = { saveAndNotify() },
                onShare = { shareHtml() }
            )
            EclipseHtmlWebPreview(
                html = html,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(360.dp)
            )
        }
    }

    if (fullscreen) {
        androidx.compose.ui.window.Dialog(
            onDismissRequest = { fullscreen = false },
            properties = androidx.compose.ui.window.DialogProperties(
                usePlatformDefaultWidth = false
            )
        ) {
            androidx.compose.material3.Surface(
                modifier = Modifier.fillMaxSize(),
                color = EclipseBackground
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .statusBarsPadding()
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(3.dp)
                            .background(accent)
                    )
                    EclipsePanelHeader(
                        title = title,
                        ping = pingState,
                        isFullscreen = true,
                        onFullscreen = { fullscreen = false },
                        onCopy = { copyHtml() },
                        onSave = { saveAndNotify() },
                        onShare = { shareHtml() }
                    )
                    EclipseHtmlWebPreview(
                        html = html,
                        modifier = Modifier
                            .fillMaxWidth()
                            .weight(1f)
                    )
                }
            }
        }
    }
}

@Composable
private fun EclipseHtmlWebPreview(
    html: String,
    modifier: Modifier = Modifier
) {
    AndroidView(
        modifier = modifier,
        factory = { context ->
            WebView(context).apply {
                setBackgroundColor(android.graphics.Color.TRANSPARENT)
                settings.javaScriptEnabled = true
                settings.useWideViewPort = true
                settings.loadWithOverviewMode = false
                settings.domStorageEnabled = true
                settings.allowFileAccess = false
                settings.allowContentAccess = false
                settings.blockNetworkLoads = true
                // ECLIPSEVEX_JS_TOAST
                webChromeClient = object : android.webkit.WebChromeClient() {
                    override fun onConsoleMessage(m: android.webkit.ConsoleMessage?): Boolean {
                        if (m != null && m.messageLevel() == android.webkit.ConsoleMessage.MessageLevel.ERROR) {
                            android.widget.Toast.makeText(
                                context,
                                "JS error: " + m.message().take(140),
                                android.widget.Toast.LENGTH_LONG
                            ).show()
                        }
                        return true
                    }
                }
                settings.mixedContentMode =
                    android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW

                webViewClient = object : WebViewClient() {
                    override fun shouldOverrideUrlLoading(
                        view: WebView?,
                        request: android.webkit.WebResourceRequest?
                    ): Boolean = true

                    override fun shouldInterceptRequest(
                        view: WebView?,
                        request: android.webkit.WebResourceRequest?
                    ): android.webkit.WebResourceResponse? {
                        val url = request?.url?.toString().orEmpty()
                        return if (url.startsWith("https://eclipsevex.local/")) {
                            null
                        } else {
                            android.webkit.WebResourceResponse(
                                "text/plain",
                                "UTF-8",
                                java.io.ByteArrayInputStream(ByteArray(0))
                            )
                        }
                    }
                }
                tag = null
            }
        },
        update = { webView ->
            if (webView.tag != html) {
                webView.tag = html
                webView.loadDataWithBaseURL(
                    "https://eclipsevex.local/",
                    eclipsePrepareHtml(html),
                    "text/html",
                    "UTF-8",
                    null
                )
            }
        }
    )
}

private fun eclipsePrepareHtml(rawHtml: String?): String {
    if (rawHtml == null) return ""
    // ECLIPSEVEX_VH_FIX: vh units collapse in this WebView, so use % instead.
    val html = Regex("""(\d+(?:\.\d+)?)vh""").replace(rawHtml, "\$1%")
    val fix = "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">" +
        "<style>*,*::before,*::after{" +
        "-webkit-backdrop-filter:none!important;backdrop-filter:none!important;" +
        "}</style>"
    val head = html.indexOf("</head>", ignoreCase = true)
    if (head >= 0) return html.substring(0, head) + fix + html.substring(head)
    val body = html.indexOf("<body", ignoreCase = true)
    if (body >= 0) return html.substring(0, body) + fix + html.substring(body)
    return fix + html
}

@Composable
private fun EclipseLiveHtmlArtifactCard(
    title: String,
    html: String,
    suggestedName: String
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    var fullscreen by remember { mutableStateOf(false) }

    fun saveHtml(): EclipseGeneratedArtifact? {
        val baseName = eclipseSafeFileName(suggestedName)
            .removeSuffix(".html")
            .ifBlank { "eclipsevex_design" }
        return createEclipseTextArtifact(
            context,
            "$baseName.html",
            "text/html",
            html
        )
    }

    fun copyHtml() {
        val clipboard = context.getSystemService(
            Context.CLIPBOARD_SERVICE
        ) as android.content.ClipboardManager
        clipboard.setPrimaryClip(
            android.content.ClipData.newPlainText(title, html)
        )
        android.widget.Toast.makeText(
            context,
            "HTML copied",
            android.widget.Toast.LENGTH_SHORT
        ).show()
    }

    fun shareHtml() {
        val saved = saveHtml()
        if (saved == null) {
            android.widget.Toast.makeText(
                context,
                "Could not save HTML for sharing",
                android.widget.Toast.LENGTH_SHORT
            ).show()
            return
        }
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "text/html"
            putExtra(Intent.EXTRA_STREAM, saved.uri)
            putExtra(Intent.EXTRA_SUBJECT, title)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            clipData = android.content.ClipData.newUri(
                context.contentResolver,
                saved.name,
                saved.uri
            )
        }
        context.startActivity(Intent.createChooser(intent, "Share HTML design"))
    }

    Surface(
        modifier = Modifier.fillMaxWidth(),
        color = EclipseCard,
        shape = RoundedCornerShape(16.dp),
        border = androidx.compose.foundation.BorderStroke(
            1.dp,
            EclipseBorder
        )
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                text = title,
                color = EclipseText,
                style = MaterialTheme.typography.titleMedium
            )

            EclipseHtmlWebPreview(
                html = html,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(220.dp)
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                TextButton(onClick = { fullscreen = true }) {
                    Text("Full screen")
                }
                TextButton(onClick = { copyHtml() }) {
                    Text("Copy code")
                }
                TextButton(onClick = {
                    val saved = saveHtml()
                    android.widget.Toast.makeText(
                        context,
                        if (saved != null) {
                            "Saved to Downloads/ECLIPSEVEX"
                        } else {
                            "Could not save HTML"
                        },
                        android.widget.Toast.LENGTH_SHORT
                    ).show()
                }) {
                    Text("Save HTML")
                }
                TextButton(onClick = { shareHtml() }) {
                    Text("Share")
                }
            }
        }
    }

    if (fullscreen) {
        Dialog(
            onDismissRequest = { fullscreen = false },
            properties = androidx.compose.ui.window.DialogProperties(
                usePlatformDefaultWidth = false
            )
        ) {
            Surface(
                modifier = Modifier.fillMaxSize(),
                color = EclipseBackground
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = title,
                            color = EclipseText,
                            style = MaterialTheme.typography.titleMedium,
                            modifier = Modifier.weight(1f)
                        )
                        TextButton(onClick = { fullscreen = false }) {
                            Text("Close")
                        }
                    }
                    EclipseHtmlWebPreview(
                        html = html,
                        modifier = Modifier
                            .fillMaxWidth()
                            .weight(1f)
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        TextButton(onClick = { copyHtml() }) {
                            Text("Copy code")
                        }
                        TextButton(onClick = { shareHtml() }) {
                            Text("Share")
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun EclipseArtifactCard(
    uriString: String,
    name: String,
    mimeType: String
) {
    val context = androidx.compose.ui.platform.LocalContext.current

    val uri = remember(uriString) {
        try {
            android.net.Uri.parse(uriString)
        } catch (_: Exception) {
            null
        }
    }

    if (uri == null) return

    val extension = name.substringAfterLast('.', "").uppercase()
        .ifBlank { "FILE" }

    if (mimeType.startsWith("image/")) {
        val context2 = context
        var previewBitmap by remember(uriString) {
            mutableStateOf<android.graphics.Bitmap?>(null)
        }
        LaunchedEffect(uriString) {
            previewBitmap = withContext(Dispatchers.IO) {
                try {
                    context2.contentResolver.openInputStream(uri)?.use { input ->
                        android.graphics.BitmapFactory.decodeStream(input)
                    }
                } catch (_: Exception) {
                    null
                }
            }
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 4.dp)
        ) {
            if (previewBitmap != null) {
                androidx.compose.foundation.Image(
                    bitmap = previewBitmap!!.asImageBitmap(),
                    contentDescription = name,
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 280.dp)
                        .clip(RoundedCornerShape(12.dp)),
                    contentScale = androidx.compose.ui.layout.ContentScale.Fit
                )
            } else {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(160.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(EclipseCard),
                    contentAlignment = Alignment.Center
                ) {
                    androidx.compose.material3.CircularProgressIndicator(
                        modifier = Modifier.size(24.dp)
                    )
                }
            }
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = name,
                color = EclipseMuted,
                fontSize = 11.sp
            )
        }
        return
    }

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(EclipseCard)
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(38.dp)
                .clip(RoundedCornerShape(9.dp))
                .background(EclipseInput),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = extension.take(4),
                color = eclipseTypeColor(extension),
                fontSize = 9.sp,
                fontWeight = FontWeight.Bold
            )
        }

        Spacer(modifier = Modifier.width(10.dp))

        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = name,
                color = EclipseText,
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 2
            )
            Text(
                text = eclipseTypeLabel(extension),
                color = EclipseMuted,
                fontSize = 11.sp
            )
        }

        EclipseOpenButton(uri = uri, name = name, mimeType = mimeType)

        TextButton(
            onClick = {
                try {
                    val intent = android.content.Intent(
                        android.content.Intent.ACTION_SEND
                    ).apply {
                        type = mimeType
                        putExtra(android.content.Intent.EXTRA_STREAM, uri)
                        putExtra(android.content.Intent.EXTRA_TEXT, name)
                        addFlags(
                            android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION
                        )
                    }

                    context.startActivity(
                        android.content.Intent.createChooser(
                            intent,
                            "Share generated file"
                        )
                    )
                } catch (_: Exception) {
                    android.widget.Toast.makeText(
                        context,
                        "Unable to share this file.",
                        android.widget.Toast.LENGTH_SHORT
                    ).show()
                }
            },
            contentPadding = PaddingValues(horizontal = 6.dp)
        ) {
            EclipseGlyph("share", EclipsePink, 20.dp)
        }

        TextButton(
            onClick = {
                var destinationUri: android.net.Uri? = null

                try {
                    val resolver = context.contentResolver
                    val safeName = eclipseSafeFileName(name)

                    if (
                        android.os.Build.VERSION.SDK_INT >=
                        android.os.Build.VERSION_CODES.Q
                    ) {
                        val values = android.content.ContentValues().apply {
                            put(
                                android.provider.MediaStore.MediaColumns.DISPLAY_NAME,
                                safeName
                            )
                            put(
                                android.provider.MediaStore.MediaColumns.MIME_TYPE,
                                mimeType
                            )
                            put(
                                android.provider.MediaStore.MediaColumns.RELATIVE_PATH,
                                android.os.Environment.DIRECTORY_DOWNLOADS +
                                    "/ECLIPSEVEX"
                            )
                            put(
                                android.provider.MediaStore.MediaColumns.IS_PENDING,
                                1
                            )
                        }

                        destinationUri = resolver.insert(
                            android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                            values
                        ) ?: throw java.io.IOException(
                            "Unable to create download destination"
                        )

                        resolver.openInputStream(uri)?.use { input ->
                            resolver.openOutputStream(destinationUri!!)?.use { output ->
                                input.copyTo(output)
                            } ?: throw java.io.IOException(
                                "Unable to open download destination"
                            )
                        } ?: throw java.io.IOException(
                            "Unable to read generated file"
                        )

                        val completed = android.content.ContentValues().apply {
                            put(
                                android.provider.MediaStore.MediaColumns.IS_PENDING,
                                0
                            )
                        }

                        resolver.update(destinationUri!!, completed, null, null)
                    } else {
                        val base = context.getExternalFilesDir(
                            android.os.Environment.DIRECTORY_DOWNLOADS
                        ) ?: throw java.io.IOException(
                            "Downloads directory unavailable"
                        )

                        val directory = java.io.File(base, "ECLIPSEVEX")
                        if (!directory.exists() && !directory.mkdirs()) {
                            throw java.io.IOException(
                                "Unable to create downloads directory"
                            )
                        }

                        val destination = java.io.File(directory, safeName)
                        resolver.openInputStream(uri)?.use { input ->
                            destination.outputStream().use { output ->
                                input.copyTo(output)
                            }
                        } ?: throw java.io.IOException(
                            "Unable to read generated file"
                        )
                    }

                    android.widget.Toast.makeText(
                        context,
                        "Saved to Downloads/ECLIPSEVEX",
                        android.widget.Toast.LENGTH_LONG
                    ).show()
                } catch (_: Exception) {
                    destinationUri?.let {
                        try {
                            context.contentResolver.delete(it, null, null)
                        } catch (_: Exception) {
                        }
                    }

                    android.widget.Toast.makeText(
                        context,
                        "Unable to save this file.",
                        android.widget.Toast.LENGTH_LONG
                    ).show()
                }
            },
            contentPadding = PaddingValues(horizontal = 6.dp)
        ) {
            EclipseGlyph("download", EclipsePink, 20.dp)
        }
    }
}

@Composable
private fun EclipseGenerationPreview(
    title: String,
    firstStep: String,
    secondStep: String
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(EclipseCard)
            .padding(
                horizontal = 16.dp,
                vertical = 14.dp
            ),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(28.dp)
                    .clip(RoundedCornerShape(9.dp))
                    .background(EclipseInput),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator(
                    modifier = Modifier.size(15.dp),
                    strokeWidth = 2.dp,
                    color = EclipsePurple
                )
            }

            Spacer(
                modifier = Modifier.width(10.dp)
            )

            Text(
                text = title,
                color = EclipseText,
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold
            )
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "●",
                color = EclipsePurple,
                fontSize = 10.sp
            )

            Spacer(
                modifier = Modifier.width(6.dp)
            )

            Text(
                text = firstStep,
                color = EclipseText,
                fontSize = 12.sp
            )

            Text(
                text = "  →  ",
                color = EclipseMuted,
                fontSize = 12.sp
            )

            Text(
                text = "●",
                color = EclipsePurple,
                fontSize = 10.sp
            )

            Spacer(
                modifier = Modifier.width(6.dp)
            )

            Text(
                text = secondStep,
                color = EclipseText,
                fontSize = 12.sp
            )

            Text(
                text = "  →  ○ Ready",
                color = EclipseMuted,
                fontSize = 12.sp
            )
        }
    }
}


@Composable
private fun ProjectAgentPanel(
    state: ProjectAgentPanelState,
    offsetX: Float,
    offsetY: Float,
    onDrag: (Float, Float) -> Unit,
    onOpenPreview: () -> Unit,
    onOpenFiles: () -> Unit,
    onOpenDetails: () -> Unit
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(
                horizontal = 14.dp,
                vertical = 12.dp
            )
            .offset {
                IntOffset(
                    offsetX.roundToInt(),
                    offsetY.roundToInt()
                )
            }
            .zIndex(20f)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(
                    RoundedCornerShape(22.dp)
                )
                .background(
                    Brush.linearGradient(
                        listOf(
                            EclipseCard,
                            Color(0xFF17141F)
                        )
                    )
                )
                .border(
                    1.dp,
                    EclipseBorder,
                    RoundedCornerShape(22.dp)
                )
        ) {

            /*
             * DRAG HEADER
             *
             * Hold and drag this area to move the
             * Agent panel around the chat.
             */
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .pointerInput(Unit) {
                        detectDragGestures { change, dragAmount ->
                            change.consume()

                            onDrag(
                                dragAmount.x,
                                dragAmount.y
                            )
                        }
                    }
                    .padding(
                        horizontal = 15.dp,
                        vertical = 12.dp
                    ),
                verticalAlignment = Alignment.CenterVertically
            ) {

                Box(
                    modifier = Modifier
                        .size(34.dp)
                        .clip(
                            RoundedCornerShape(10.dp)
                        )
                        .background(
                            Brush.linearGradient(
                                listOf(
                                    EclipsePurple,
                                    EclipsePink
                                )
                            )
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "✦",
                        color = Color.White,
                        fontSize = 17.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                Spacer(
                    modifier = Modifier.width(10.dp)
                )

                Column(
                    modifier = Modifier.weight(1f)
                ) {
                    Text(
                        text = "Project Agent",
                        color = EclipseText,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold
                    )

                    Spacer(
                        modifier = Modifier.height(2.dp)
                    )

                    Text(
                        text = state.title,
                        color = EclipseMuted,
                        fontSize = 11.sp,
                        maxLines = 1
                    )
                }

                when (state.status) {
                    "completed" -> {
                        Text(
                            text = "✓",
                            color = Color(0xFF65E6A5),
                            fontSize = 19.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }

                    "failed" -> {
                        Text(
                            text = "!",
                            color = Color(0xFFFF6B81),
                            fontSize = 19.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }

                    else -> {
                        CircularProgressIndicator(
                            modifier = Modifier.size(17.dp),
                            strokeWidth = 2.dp,
                            color = EclipsePurple
                        )
                    }
                }
            }

            Divider(
                color = EclipseBorder,
                thickness = 1.dp
            )

            Column(
                modifier = Modifier.padding(15.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {

                Text(
                    text = state.detail,
                    color = EclipseText,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Medium,
                    maxLines = 2
                )

                /*
                 * Compact live project preview.
                 *
                 * This is real project HTML supplied by the backend
                 * preview endpoint. Nothing is simulated here.
                 */
                if (!state.previewHtml.isNullOrBlank()) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color(0xFF0D0C12))
                            .border(
                                1.dp,
                                EclipseBorder,
                                RoundedCornerShape(14.dp)
                            )
                            .padding(6.dp)
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(
                                    horizontal = 8.dp,
                                    vertical = 5.dp
                                ),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(7.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFF65E6A5))
                            )

                            Spacer(
                                modifier = Modifier.width(7.dp)
                            )

                            Text(
                                text = "Live project preview",
                                color = EclipseMuted,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Medium
                            )
                        }

                        AndroidView(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(150.dp)
                                .clip(RoundedCornerShape(10.dp)),
                            factory = { context ->
                                WebView(context).apply {
                                    settings.javaScriptEnabled = true
                                    settings.domStorageEnabled = true
                                    settings.loadWithOverviewMode = true
                                    settings.useWideViewPort = true
                                    webViewClient = WebViewClient()
                                    setBackgroundColor(
                                        android.graphics.Color.TRANSPARENT
                                    )
                                }
                            },
                            update = { webView ->
                                val html = state.previewHtml

                                if (!html.isNullOrBlank() &&
                                    webView.tag != html
                                ) {
                                    webView.tag = html
                                    webView.loadDataWithBaseURL(
                                        null,
                                        eclipsePrepareHtml(html),
                                        "text/html",
                                        "UTF-8",
                                        null
                                    )
                                }
                            }
                        )
                    }
                }

                /*
                 * Current file being processed.
                 */
                if (!state.currentFile.isNullOrBlank()) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(
                                RoundedCornerShape(10.dp)
                            )
                            .background(
                                EclipseInput
                            )
                            .padding(
                                horizontal = 10.dp,
                                vertical = 8.dp
                            ),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "›",
                            color = EclipsePurple,
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold
                        )

                        Spacer(
                            modifier = Modifier.width(7.dp)
                        )

                        Text(
                            text = state.currentFile,
                            color = EclipseMuted,
                            fontSize = 11.sp,
                            maxLines = 1
                        )
                    }
                }

                /*
                 * Live status chips.
                 */
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {

                    AgentStatusChip(
                        text = when {
                            state.buildPassed == true ->
                                "Build passed"

                            state.buildPassed == false ->
                                "Build failed"

                            state.status == "completed" ->
                                "Complete"

                            else ->
                                "Working"
                        },
                        active = state.status == "running"
                    )

                    if (state.changedFiles.isNotEmpty()) {
                        AgentStatusChip(
                            text = "${state.changedFiles.size} changed",
                            active = false
                        )
                    }

                    if (state.phase.isNotBlank()) {
                        AgentStatusChip(
                            text = state.phase.replaceFirstChar {
                                it.uppercase()
                            },
                            active = false
                        )
                    }
                }

                /*
                 * Error state.
                 */
                if (!state.error.isNullOrBlank()) {
                    Text(
                        text = state.error,
                        color = Color(0xFFFF7185),
                        fontSize = 11.sp,
                        maxLines = 3
                    )
                }

                /*
                 * Final action controls.
                 */
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(7.dp)
                ) {

                    AgentPanelButton(
                        text = "Preview",
                        modifier = Modifier.weight(1f),
                        onClick = onOpenPreview
                    )

                    AgentPanelButton(
                        text = "Files",
                        modifier = Modifier.weight(1f),
                        onClick = onOpenFiles
                    )

                    AgentPanelButton(
                        text = "Details",
                        modifier = Modifier.weight(1f),
                        onClick = onOpenDetails
                    )
                }
            }
        }
    }
}

@Composable
private fun AgentStatusChip(
    text: String,
    active: Boolean
) {
    Box(
        modifier = Modifier
            .clip(
                RoundedCornerShape(50)
            )
            .background(
                if (active) {
                    EclipsePurple.copy(alpha = 0.16f)
                } else {
                    EclipseBorder.copy(alpha = 0.55f)
                }
            )
            .padding(
                horizontal = 9.dp,
                vertical = 5.dp
            )
    ) {
        Text(
            text = text,
            color = if (active) {
                EclipseText
            } else {
                EclipseMuted
            },
            fontSize = 10.sp,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1
        )
    }
}

@Composable
private fun AgentPanelButton(
    text: String,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Box(
        modifier = modifier
            .clip(
                RoundedCornerShape(11.dp)
            )
            .background(
                EclipseInput
            )
            .border(
                1.dp,
                EclipseBorder,
                RoundedCornerShape(11.dp)
            )
            .clickable(
                onClick = onClick
            )
            .padding(
                horizontal = 8.dp,
                vertical = 9.dp
            ),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            color = EclipseText,
            fontSize = 10.sp,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1
        )
    }
}

@Composable
private fun AgentProjectFilesDialog(
    files: List<AgentProjectFile>,
    loading: Boolean,
    error: String?,
    onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = EclipseCard,
        title = {
            Text(
                text = "Project Files",
                color = Color.White,
                fontWeight = FontWeight.Bold
            )
        },
        text = {
            when {
                loading -> {
                    Box(
                        modifier = Modifier.fillMaxWidth(),
                        contentAlignment = Alignment.Center
                    ) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(28.dp),
                            color = EclipsePurple
                        )
                    }
                }

                !error.isNullOrBlank() -> {
                    Text(
                        text = error,
                        color = Color(0xFFFF8A8A)
                    )
                }

                files.isEmpty() -> {
                    Text(
                        text = "No project files found.",
                        color = EclipseMuted
                    )
                }

                else -> {
                    LazyColumn(
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(max = 360.dp),
                        verticalArrangement = Arrangement.spacedBy(7.dp)
                    ) {
                        items(files) { file ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(Color(0xFF17141F))
                                    .padding(
                                        horizontal = 11.dp,
                                        vertical = 9.dp
                                    ),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = if (file.type == "directory") "▾" else "•",
                                    color = EclipsePurple,
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Bold
                                )

                                Spacer(
                                    modifier = Modifier.width(9.dp)
                                )

                                Column(
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Text(
                                        text = file.name,
                                        color = Color.White,
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.SemiBold
                                    )

                                    if (file.path.isNotBlank()) {
                                        Text(
                                            text = file.path,
                                            color = EclipseMuted,
                                            fontSize = 10.sp,
                                            maxLines = 2
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) {
                Text(
                    text = "Close",
                    color = EclipsePurple
                )
            }
        }
    )
}

@Composable
private fun AgentProjectPreviewDialog(
    html: String?,
    loading: Boolean,
    error: String?,
    onDismiss: () -> Unit
) {
    Dialog(
        onDismissRequest = onDismiss
    ) {
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .fillMaxHeight(0.86f),
            shape = RoundedCornerShape(22.dp),
            color = EclipseCard
        ) {
            Column(
                modifier = Modifier.fillMaxSize()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(
                            horizontal = 15.dp,
                            vertical = 12.dp
                        ),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(
                            text = "Live Project Preview",
                            color = Color.White,
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold
                        )

                        Text(
                            text = when {
                                loading -> "Loading latest preview…"
                                !error.isNullOrBlank() -> "Preview unavailable"
                                else -> "Current project output"
                            },
                            color = EclipseMuted,
                            fontSize = 11.sp
                        )
                    }

                    TextButton(onClick = onDismiss) {
                        Text(
                            text = "Close",
                            color = EclipsePurple
                        )
                    }
                }

                Divider(color = EclipseBorder)

                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(10.dp)
                        .clip(RoundedCornerShape(15.dp))
                        .background(Color.White)
                ) {
                    when {
                        loading -> {
                            Box(
                                modifier = Modifier.fillMaxSize(),
                                contentAlignment = Alignment.Center
                            ) {
                                CircularProgressIndicator(
                                    color = EclipsePurple
                                )
                            }
                        }

                        !error.isNullOrBlank() -> {
                            Box(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(20.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = error,
                                    color = Color(0xFFB00020)
                                )
                            }
                        }

                        html.isNullOrBlank() -> {
                            Box(
                                modifier = Modifier.fillMaxSize(),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "No preview is available yet.",
                                    color = Color.DarkGray
                                )
                            }
                        }

                        else -> {
                            AndroidView(
                                modifier = Modifier.fillMaxSize(),
                                factory = { context ->
                                    WebView(context).apply {
                                        settings.javaScriptEnabled = true
                                        settings.domStorageEnabled = true
                                        settings.allowFileAccess = false
                                        settings.allowContentAccess = false
                                        webViewClient = WebViewClient()
                                    }
                                },
                                update = { webView ->
                                    webView.loadDataWithBaseURL(
                                        null,
                                        eclipsePrepareHtml(html),
                                        "text/html",
                                        "UTF-8",
                                        null
                                    )
                                }
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun AgentProjectDetailsDialog(
    state: ProjectAgentPanelState,
    onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = EclipseCard,
        title = {
            Text(
                text = "Agent Details",
                color = Color.White,
                fontWeight = FontWeight.Bold
            )
        },
        text = {
            Column(
                verticalArrangement = Arrangement.spacedBy(11.dp)
            ) {
                AgentDetailRow(
                    label = "Status",
                    value = state.status
                )

                AgentDetailRow(
                    label = "Phase",
                    value = state.phase.ifBlank { "—" }
                )

                AgentDetailRow(
                    label = "Current step",
                    value = state.title
                )

                AgentDetailRow(
                    label = "Task",
                    value = state.task
                )

                AgentDetailRow(
                    label = "Changed files",
                    value = state.changedFiles.size.toString()
                )

                AgentDetailRow(
                    label = "Build",
                    value = when (state.buildPassed) {
                        true -> "Passed"
                        false -> "Failed"
                        null -> "Not reported"
                    }
                )

                if (!state.error.isNullOrBlank()) {
                    Text(
                        text = state.error,
                        color = Color(0xFFFF8A8A),
                        fontSize = 12.sp
                    )
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) {
                Text(
                    text = "Close",
                    color = EclipsePurple
                )
            }
        }
    )
}

@Composable
private fun AgentDetailRow(
    label: String,
    value: String
) {
    Column(
        verticalArrangement = Arrangement.spacedBy(2.dp)
    ) {
        Text(
            text = label,
            color = EclipseMuted,
            fontSize = 10.sp
        )

        Text(
            text = value,
            color = Color.White,
            fontSize = 12.sp
        )
    }
}


@Composable
private fun PromptActionOverlay(
    state: PromptActionOverlayState,
    onDismiss: () -> Unit,
    onCopy: (String) -> Unit,
    onSelectText: () -> Unit,
    onEdit: (String) -> Unit,
    onShare: (String) -> Unit
) {
    val density = androidx.compose.ui.platform.LocalDensity.current
    val panelWidth = 224.dp
    val rowHeight = 48.dp
    val panelHeight = rowHeight * 4
    val panelColor = Color.White
    var overlayOrigin by remember {
        mutableStateOf(androidx.compose.ui.geometry.Offset.Zero)
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .zIndex(1000f)
            .onGloballyPositioned {
                overlayOrigin = it.positionInWindow()
            }
    ) {
        val raw = state.bubbleBounds
        val bubble = androidx.compose.ui.geometry.Rect(
            raw.left - overlayOrigin.x,
            raw.top - overlayOrigin.y,
            raw.right - overlayOrigin.x,
            raw.bottom - overlayOrigin.y
        )

        val left = with(density) { bubble.left.toDp() }
        val top = with(density) { bubble.top.toDp() }
        val right = with(density) { bubble.right.toDp() }
        val bottom = with(density) { bubble.bottom.toDp() }
        val center = (left + right) / 2

        val maxPanelX = (maxWidth - panelWidth - 8.dp).coerceAtLeast(8.dp)
        val panelX = (right - panelWidth).coerceIn(8.dp, maxPanelX)
        val belowY = bottom + 12.dp
        val aboveY = top - panelHeight - 12.dp
        val panelBelow = belowY + panelHeight <= maxHeight - 8.dp
        val maxPanelY = (maxHeight - panelHeight - 8.dp).coerceAtLeast(8.dp)
        val panelY = (if (panelBelow) belowY else aboveY)
            .coerceIn(8.dp, maxPanelY)
        val pointerX = (center - panelX).coerceIn(18.dp, panelWidth - 18.dp)

        Canvas(
            modifier = Modifier
                .fillMaxSize()
                .graphicsLayer {
                    compositingStrategy = CompositingStrategy.Offscreen
                }
                .clickable { onDismiss() }
        ) {
            drawRect(Color.Black.copy(alpha = 0.42f))
            val l = bubble.left.coerceIn(0f, size.width)
            val t = bubble.top.coerceIn(0f, size.height)
            val r = bubble.right.coerceIn(l, size.width)
            val b = bubble.bottom.coerceIn(t, size.height)
            if (r > l && b > t) {
                drawRoundRect(
                    color = Color.Transparent,
                    topLeft = androidx.compose.ui.geometry.Offset(l, t),
                    size = androidx.compose.ui.geometry.Size(r - l, b - t),
                    cornerRadius = androidx.compose.ui.geometry.CornerRadius(
                        with(density) { 12.dp.toPx() }
                    ),
                    blendMode = BlendMode.Clear
                )
            }
        }

        Canvas(
            modifier = Modifier
                .offset(
                    x = panelX + pointerX - 8.dp,
                    y = if (panelBelow) panelY - 8.dp else panelY + panelHeight
                )
                .size(width = 16.dp, height = 9.dp)
                .zIndex(1001f)
        ) {
            val path = androidx.compose.ui.graphics.Path().apply {
                if (panelBelow) {
                    moveTo(size.width / 2f, 0f)
                    lineTo(size.width, size.height)
                    lineTo(0f, size.height)
                } else {
                    moveTo(0f, 0f)
                    lineTo(size.width, 0f)
                    lineTo(size.width / 2f, size.height)
                }
                close()
            }
            drawPath(path, panelColor)
        }

        Column(
            modifier = Modifier
                .offset(x = panelX, y = panelY)
                .width(panelWidth)
                .shadow(12.dp, RoundedCornerShape(16.dp))
                .background(panelColor, RoundedCornerShape(16.dp))
                .border(0.7.dp, Color(0xFFE7E2F0), RoundedCornerShape(16.dp))
                .zIndex(1002f)
        ) {
            PromptActionItem("copy", "Copy") { onCopy(state.text) }
            PromptActionItem("select", "Select text") { onSelectText() }
            PromptActionItem("edit", "Edit prompt") { onEdit(state.text) }
            PromptActionItem("share", "Share prompt") { onShare(state.text) }
        }
    }
}

@Composable
private fun PromptActionItem(
    iconType: String,
    label: String,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 48.dp)
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        PromptActionIcon(
            iconType = iconType,
            modifier = Modifier.size(22.dp)
        )
        Text(
            text = label,
            color = Color(0xFF222222),
            fontSize = 15.sp,
            maxLines = 1
        )
    }
}

@Composable
private fun PromptActionIcon(
    iconType: String,
    modifier: Modifier = Modifier
) {
    val purple = Color(0xFF7652D6)
    Canvas(modifier = modifier) {
        val sx = size.width / 24f
        val sy = size.height / 24f
        fun pt(x: Float, y: Float) =
            androidx.compose.ui.geometry.Offset(x * sx, y * sy)
        fun line(x1: Float, y1: Float, x2: Float, y2: Float) {
            drawLine(purple, pt(x1, y1), pt(x2, y2), strokeWidth = 1.7f * sx,
                cap = androidx.compose.ui.graphics.StrokeCap.Round)
        }
        fun outline(left: Float, top: Float, right: Float, bottom: Float) {
            drawRoundRect(
                color = purple,
                topLeft = pt(left, top),
                size = androidx.compose.ui.geometry.Size(
                    (right - left) * sx, (bottom - top) * sy
                ),
                cornerRadius = androidx.compose.ui.geometry.CornerRadius(1.5f * sx),
                style = androidx.compose.ui.graphics.drawscope.Stroke(1.7f * sx)
            )
        }

        when (iconType) {
            "copy" -> {
                outline(8f, 4f, 19f, 17f)
                outline(4f, 8f, 15f, 21f)
            }
            "select" -> {
                line(5f, 6f, 19f, 6f)
                line(5f, 11f, 16f, 11f)
                line(5f, 16f, 19f, 16f)
                line(5f, 4f, 5f, 20f)
            }
            "edit" -> {
                val path = androidx.compose.ui.graphics.Path().apply {
                    moveTo(4f * sx, 17f * sy)
                    lineTo(3f * sx, 21f * sy)
                    lineTo(7f * sx, 20f * sy)
                    lineTo(19f * sx, 8f * sy)
                    lineTo(15f * sx, 4f * sy)
                    close()
                }
                drawPath(path, purple, style =
                    androidx.compose.ui.graphics.drawscope.Stroke(
                        width = 1.7f * sx,
                        join = androidx.compose.ui.graphics.StrokeJoin.Round
                    )
                )
                line(13.5f, 5.5f, 17.5f, 9.5f)
            }
            "share" -> {
                line(7f, 12f, 17f, 6f)
                line(7f, 12f, 17f, 18f)
                drawCircle(purple, 2.5f * sx, pt(5f, 12f),
                    style = androidx.compose.ui.graphics.drawscope.Stroke(1.7f * sx))
                drawCircle(purple, 2.5f * sx, pt(19f, 5f),
                    style = androidx.compose.ui.graphics.drawscope.Stroke(1.7f * sx))
                drawCircle(purple, 2.5f * sx, pt(19f, 19f),
                    style = androidx.compose.ui.graphics.drawscope.Stroke(1.7f * sx))
            }
        }
    }
}

@Composable
private fun EclipseSentFileChip(fileName: String) {
    val ext = fileName.substringAfterLast('.', "").lowercase()
    val badge = when (ext) {
        "jpg", "jpeg", "png", "webp", "gif" -> "IMG"
        "" -> "FILE"
        else -> ext.uppercase().take(4)
    }
    val green = Color(0xFF56835D)
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(Color.White)
            .border(0.5.dp, Color(0xFFE5F1E5), RoundedCornerShape(12.dp))
            .padding(horizontal = 8.dp, vertical = 7.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(34.dp)
                .clip(RoundedCornerShape(9.dp))
                .background(green.copy(alpha = 0.14f)),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = badge,
                color = green,
                fontSize = 10.sp,
                fontWeight = FontWeight.Bold
            )
        }
        Spacer(modifier = Modifier.width(9.dp))
        Text(
            text = fileName,
            color = Color(0xFF1B1B22),
            fontSize = 13.sp,
            fontWeight = FontWeight.Medium,
            maxLines = 1,
            overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
        )
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun ChatBubble(
    message: ChatMessage,
    onRegenerate: () -> Unit,
    onOpenImage: (String, String?) -> Unit = { _, _ -> },
    onOpenHistoricalImage: (EclipseHistoricalImage) -> Unit = {},
    onEditPrompt: (String) -> Unit = {},
    dismissActionsVersion: Int = 0,
    onPromptActionsRequested: (String, Rect, () -> Unit) -> Unit =
        { _, _, _ -> }
) {
    if (message.role == "artifact") {
        val html = message.artifactHtml
        if (!html.isNullOrBlank()) {
            EclipseLivePanel(
                title = message.text.ifBlank {
                    message.artifactName ?: "Live design"
                },
                html = html,
                suggestedName = message.artifactName ?: message.text
            )
        }
        return
    }

    if (
        message.role == "process" &&
        (message.processId == "tool:render_html" ||
            message.text.startsWith("Building preview"))
    ) {
        EclipseLivePanelLoading(title = message.text)
        return
    }

    if (message.role == "toolrow" ||
        (message.role == "process" && message.processId?.startsWith("tool:") == true)
    ) {
        EclipseToolRow(message)
        return
    }

    if (message.role == "process") {
        var nowMs by remember {
            mutableStateOf(System.currentTimeMillis())
        }

        LaunchedEffect(message.processStartedAtMs) {
            while (true) {
                nowMs = System.currentTimeMillis()
                kotlinx.coroutines.delay(1000)
            }
        }

        val startedAtMs = message.processStartedAtMs
            .takeIf { it > 0L } ?: nowMs
        val elapsedSeconds =
            ((nowMs - startedAtMs).coerceAtLeast(0L) / 1000L).toInt()

        val transition = rememberInfiniteTransition(label = "microProgress")

        val pulse by transition.animateFloat(
            initialValue = 0.55f,
            targetValue = 1f,
            animationSpec = infiniteRepeatable(
                animation = tween(
                    durationMillis = 700,
                    easing = LinearEasing
                ),
                repeatMode = RepeatMode.Reverse
            ),
            label = "microProgressPulse"
        )

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(
                    start = 3.dp,
                    end = 3.dp,
                    top = 4.dp,
                    bottom = 4.dp
                ),
            horizontalArrangement = Arrangement.spacedBy(9.dp),
            verticalAlignment = Alignment.Top
        ) {
            Column(
                modifier = Modifier
                    .width(11.dp)
                    .padding(top = 4.dp),
                verticalArrangement = Arrangement.spacedBy(1.dp)
            ) {
                listOf(
                    Color(0xFF7C5CFF),
                    Color(0xFF5A74FA),
                    Color(0xFF2F8CF3),
                    Color(0xFF5A74FA),
                    Color(0xFF2F8CF3),
                    Color(0xFF13A9C9),
                    Color(0xFF2F8CF3),
                    Color(0xFF13A9C9),
                    Color(0xFF0FA896)
                ).chunked(3).forEachIndexed { rowIndex, colors ->
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(1.dp)
                    ) {
                        colors.forEachIndexed { columnIndex, color ->
                            val cellPulse =
                                if ((rowIndex + columnIndex) % 2 == 0) {
                                    pulse
                                } else {
                                    1.1f - pulse
                                }

                            Box(
                                modifier = Modifier
                                    .size(3.dp)
                                    .graphicsLayer {
                                        alpha = 0.2f + 0.8f * cellPulse
                                        scaleX = 0.55f + 0.45f * cellPulse
                                        scaleY = 0.55f + 0.45f * cellPulse
                                    }
                                    .background(color)
                            )
                        }
                    }
                }
            }

            Row(
                modifier = Modifier.weight(1f),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = message.text,
                    modifier = Modifier.weight(1f),
                    color = EclipseMuted,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Normal,
                    maxLines = 1,
                    overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
                )

                val minutes = elapsedSeconds / 60
                val seconds = elapsedSeconds % 60

                Text(
                    text = "%02d:%02d".format(minutes, seconds),
                    color = EclipseMuted.copy(alpha = 0.75f),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Normal,
                    maxLines = 1
                )
            }
        }

        return
    }

    val isUser = message.role == "user"
    val context = androidx.compose.ui.platform.LocalContext.current

    if (isUser) {
        var userMessageExpanded by remember(message.text) {
            mutableStateOf(false)
        }
        var userBubbleBounds by remember(message.text) {
            mutableStateOf<Rect?>(null)
        }
        var showUserMessageActions by remember(message.text) {
            mutableStateOf(false)
        }
        var showFullPromptReader by remember(message.text) {
            mutableStateOf(false)
        }

        LaunchedEffect(dismissActionsVersion) {
            showUserMessageActions = false
        }

        val attachmentSplit = message.text.split("\n\nAttachments:", limit = 2)
    val userBodyText = attachmentSplit[0].trim()
    val userAttachmentNames: List<String> =
        if (attachmentSplit.size > 1) {
            attachmentSplit[1].lines()
                .map { it.trim().trimStart('•', '-', '*', ' ') }
                .filter { it.isNotBlank() }
        } else {
            emptyList()
        }
    val userMessageIsLong =
        userBodyText.length > 240 ||
            userBodyText.count { it == '\n' } >= 4

        val userBubbleShape = RoundedCornerShape(12.dp)
        val promptActionShape = RoundedCornerShape(12.dp)

        Row(
            modifier = Modifier
                .offset(x = 14.dp)
                .fillMaxWidth()
                .padding(start = 42.dp, end = 0.dp, top = 4.dp, bottom = 4.dp),
            horizontalArrangement = Arrangement.End
        ) {
            Column(
                modifier = Modifier.widthIn(max = 420.dp),
                horizontalAlignment = Alignment.End,
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Column(
                    modifier = Modifier
                        .background(
                            color = Color(0xFFF7FCF7),
                            shape = userBubbleShape
                        )
                        .border(
                            width = 0.5.dp,
                            color = Color(0xFFE5F1E5),
                            shape = userBubbleShape
                        )
                        .onGloballyPositioned { coordinates ->
                            userBubbleBounds = coordinates.boundsInWindow()
                        }
                        .combinedClickable(
                            onClick = {},
                            onLongClick = {
                                val bounds = userBubbleBounds
                                if (bounds != null) {
                                    showUserMessageActions = false
                                    onPromptActionsRequested(
                                        message.text,
                                        bounds,
                                        { showFullPromptReader = true }
                                    )
                                }
                            }
                        )
                        .padding(horizontal = 11.dp, vertical = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    if (userAttachmentNames.isNotEmpty()) {
                                Column(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    userAttachmentNames.forEach { fileName ->
                                        EclipseSentFileChip(fileName)
                                    }
                                }
                            }
                            Box(modifier = Modifier.fillMaxWidth()) {
                        val promptText: @Composable () -> Unit = {
                            Text(
                                text = userBodyText,
                                color = Color(0xFF1B1B22) /* ECLIPSEVEX_BUBBLE_INK */,
                                fontSize = 14.sp,
                                lineHeight = 20.sp,
                                modifier = Modifier.fillMaxWidth(),
                                textAlign = androidx.compose.ui.text.style.TextAlign.Start,
                                maxLines = if (
                                    userMessageIsLong && !userMessageExpanded
                                ) 4 else Int.MAX_VALUE,
                                overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
                            )
                        }

                        promptText()

                        if (userMessageIsLong && !userMessageExpanded) {
                            Box(
                                modifier = Modifier
                                    .align(Alignment.BottomCenter)
                                    .fillMaxWidth()
                                    .height(20.dp)
                                    .background(
                                        Brush.verticalGradient(
                                            colors = listOf(
                                                Color.Transparent,
                                                Color(0xFFF7FCF7)
                                            )
                                        )
                                    )
                            )
                        }
                    }

                    if (userMessageIsLong) {
                        Text(
                            text = if (userMessageExpanded) "Show less" else "More",
                            color = Color(0xFF56835D),
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                            modifier = Modifier
                                .clickable {
                                    userMessageExpanded = !userMessageExpanded
                                }
                                .padding(vertical = 2.dp)
                        )
                    }
                }

                if (showUserMessageActions) {
                    androidx.compose.material3.DropdownMenu(
                        expanded = showUserMessageActions,
                        onDismissRequest = {
                            showUserMessageActions = false
                        },
                        modifier = Modifier
                            .width(224.dp)
                            .background(
                                color = Color.White,
                                shape = RoundedCornerShape(16.dp)
                            )
                            .border(
                                width = 0.7.dp,
                                color = Color(0xFFE7E2F0),
                                shape = RoundedCornerShape(16.dp)
                            )
                    ) {
                        PromptActionItem("▢", "Copy") {
                            val clipboard = context.getSystemService(
                                android.content.Context.CLIPBOARD_SERVICE
                            ) as android.content.ClipboardManager
                            clipboard.setPrimaryClip(
                                android.content.ClipData.newPlainText(
                                    "Prompt",
                                    message.text
                                )
                            )
                            android.widget.Toast.makeText(
                                context,
                                "Prompt copied",
                                android.widget.Toast.LENGTH_SHORT
                            ).show()
                            showUserMessageActions = false
                        }

                        PromptActionItem("☷", "Select text") {
                            showFullPromptReader = true
                            showUserMessageActions = false
                        }

                        PromptActionItem("✎", "Edit prompt") {
                            onEditPrompt(message.text)
                            showUserMessageActions = false
                        }

                        PromptActionItem("↗", "Share prompt") {
                            try {
                                val shareIntent = android.content.Intent(
                                    android.content.Intent.ACTION_SEND
                                ).apply {
                                    type = "text/plain"
                                    putExtra(
                                        android.content.Intent.EXTRA_TEXT,
                                        message.text
                                    )
                                }
                                context.startActivity(
                                    android.content.Intent.createChooser(
                                        shareIntent,
                                        "Share prompt"
                                    )
                                )
                            } catch (e: Exception) {
                                android.widget.Toast.makeText(
                                    context,
                                    "Unable to open sharing",
                                    android.widget.Toast.LENGTH_SHORT
                                ).show()
                            }
                            showUserMessageActions = false
                        }
                    }
                }
            }
        }

                if (showFullPromptReader) {
                    Dialog(
                        onDismissRequest = {
                            showFullPromptReader = false
                        },
                        properties = androidx.compose.ui.window.DialogProperties(
                            usePlatformDefaultWidth = false
                        )
                    ) {
                        Surface(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(8.dp),
                            color = Color.White,
                            shape = RoundedCornerShape(16.dp)
                        ) {
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .statusBarsPadding()
                                    .navigationBarsPadding()
                                    .padding(16.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "Select text",
                                        color = Color(0xFF222222),
                                        fontSize = 18.sp,
                                        fontWeight = FontWeight.SemiBold
                                    )

                                    Spacer(Modifier.weight(1f))

                                    TextButton(
                                        onClick = {
                                            showFullPromptReader = false
                                        }
                                    ) {
                                        Text("Close")
                                    }
                                }

                                androidx.compose.material3.HorizontalDivider()

                                Column(
                                    modifier = Modifier
                                        .weight(1f)
                                        .fillMaxWidth()
                                        .verticalScroll(rememberScrollState())
                                        .padding(vertical = 12.dp)
                                ) {
                                    androidx.compose.foundation.text.selection.SelectionContainer {
                                        Text(
                                            text = message.text,
                                            color = EclipseText,
                                            fontSize = 15.sp,
                                            lineHeight = 22.sp
                                        )
                                    }
                                }

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.End
                                ) {
                                    TextButton(
                                        onClick = {
                                            val clipboard =
                                                context.getSystemService(
                                                    android.content.Context
                                                        .CLIPBOARD_SERVICE
                                                ) as android.content.ClipboardManager

                                            clipboard.setPrimaryClip(
                                                android.content.ClipData
                                                    .newPlainText(
                                                        "Prompt",
                                                        message.text
                                                    )
                                            )

                                            android.widget.Toast.makeText(
                                                context,
                                                "Prompt copied",
                                                android.widget.Toast.LENGTH_SHORT
                                            ).show()
                                        }
                                    ) {
                                        Text("Copy all")
                                    }
                                }
                            }
                        }
                    }
                }

        return
    }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(
                start = 2.dp,
                end = 2.dp
            ),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        if (!message.continuation) {
                        Text(
            text = "ECLIPSEVEX AI",
            color = EclipsePurple,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = 0.7.sp
        )
                    }

        if (!message.imageData.isNullOrBlank()) {
            EclipseGeneratedImage(
                imageData = message.imageData,
                onOpen = {
                    onOpenImage(
                        message.imageData,
                        message.imagePrompt
                    )
                }
            )
        }

        RenderAssistantContent(
            text = message.text,
            onCopy = {
                val manager = context.getSystemService(
                    android.content.Context.CLIPBOARD_SERVICE
                ) as android.content.ClipboardManager

                manager.setPrimaryClip(
                    android.content.ClipData.newPlainText(
                        "ECLIPSEVEX AI",
                        it
                    )
                )
            }
        )

        message.responseWarning?.let { warning ->
            Text(
                text = "⚠ $warning",
                color = Color(0xFFFFB454),
                fontSize = 12.sp,
                lineHeight = 17.sp
            )
        }

        if (message.diagnosticSelectedChars != null) {
            val diagnosticsExpanded = remember(message.diagnosticSelectedChars) {
                mutableStateOf(false)
            }

            Text(
                text = if (diagnosticsExpanded.value)
                    "▼ Stream diagnostics (tap to hide)"
                else
                    "▶ Stream diagnostics (tap to inspect)",
                color = EclipseMuted,
                fontSize = 12.sp,
                modifier = Modifier
                    .clickable {
                        diagnosticsExpanded.value = !diagnosticsExpanded.value
                    }
                    .padding(vertical = 4.dp)
            )

            if (diagnosticsExpanded.value) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(start = 8.dp, bottom = 6.dp),
                    verticalArrangement = Arrangement.spacedBy(3.dp)
                ) {
                    Text(
                        text = "Streamed characters: ${message.diagnosticStreamedChars ?: 0}",
                        color = EclipseMuted,
                        fontSize = 12.sp
                    )
                    Text(
                        text = "Server final-response characters: ${message.diagnosticDoneChars ?: 0}",
                        color = EclipseMuted,
                        fontSize = 12.sp
                    )
                    Text(
                        text = "Selected response characters: ${message.diagnosticSelectedChars}",
                        color = EclipseMuted,
                        fontSize = 12.sp
                    )
                    Text(
                        text = "Used server final response: ${message.diagnosticUsedDoneResponse}",
                        color = EclipseMuted,
                        fontSize = 12.sp
                    )
                    Text(
                        text = "Finish reason: ${message.diagnosticFinishReason ?: "unknown"}",
                        color = EclipseMuted,
                        fontSize = 12.sp
                    )
                    Text(
                        text = "Marked incomplete: ${message.diagnosticIncomplete}",
                        color = EclipseMuted,
                        fontSize = 12.sp
                    )
                    Text(
                        text = "Response ending: ${message.diagnosticEnding.orEmpty()}",
                        color = EclipseMuted,
                        fontSize = 12.sp,
                        lineHeight = 17.sp
                    )
                }
            }
        }

        if (message.historicalImages.isNotEmpty()) {
            androidx.compose.foundation.lazy.LazyRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                items(message.historicalImages) { historicalImage ->
                    var thumbBitmap by remember(historicalImage.thumbnailUrl) {
                        mutableStateOf<android.graphics.Bitmap?>(null)
                    }
                    LaunchedEffect(historicalImage.thumbnailUrl) {
                        thumbBitmap = decodeEclipseImage(historicalImage.thumbnailUrl)
                    }

                    Box(
                        modifier = Modifier
                            .size(104.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(EclipseCard)
                            .clickable { onOpenHistoricalImage(historicalImage) },
                        contentAlignment = Alignment.Center
                    ) {
                        val bmp = thumbBitmap
                        if (bmp != null) {
                            Image(
                                bitmap = bmp.asImageBitmap(),
                                contentDescription = historicalImage.title,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.fillMaxSize()
                            )
                        } else {
                            CircularProgressIndicator(modifier = Modifier.size(20.dp))
                        }
                    }
                }
            }
        }

        message.generatedFiles.forEach { file ->
            androidx.compose.runtime.SideEffect { if (eclipseOpenableFiles[file.name] != file.uri) eclipseOpenableFiles[file.name] = file.uri }
                EclipseArtifactCard(
                uriString = file.uri.toString(),
                name = file.name,
                mimeType = file.mimeType
            )
        }

        if (
            message.generatedFiles.isEmpty() &&
            !message.artifactUri.isNullOrBlank() &&
            !message.artifactName.isNullOrBlank() &&
            !message.artifactMimeType.isNullOrBlank()
        ) {
            EclipseArtifactCard(
                uriString = message.artifactUri,
                name = message.artifactName,
                mimeType = message.artifactMimeType
            )
        }

        if (!message.streaming) {
            var copied by remember(message.text) { mutableStateOf(false) }
            LaunchedEffect(copied) {
                if (copied) {
                    kotlinx.coroutines.delay(1600)
                    copied = false
                }
            }
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 2.dp),
                horizontalArrangement = Arrangement.spacedBy(2.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                EclipseActionIcon(
                    kind = if (copied) "check" else "copy",
                    label = if (copied) "Copied" else "Copy response",
                    tint = if (copied) EclipsePurple else EclipseMuted,
                    onClick = {
                        val manager = context.getSystemService(
                            android.content.Context.CLIPBOARD_SERVICE
                        ) as android.content.ClipboardManager
                        manager.setPrimaryClip(
                            android.content.ClipData.newPlainText(
                                "ECLIPSEVEX AI",
                                message.text
                            )
                        )
                        copied = true
                    }
                )
                EclipseActionIcon(
                    kind = "refresh",
                    label = "Regenerate response",
                    tint = EclipseMuted,
                    onClick = onRegenerate
                )
            }
        }
    }
}

private suspend fun decodeEclipseImage(
    imageData: String
): android.graphics.Bitmap? =
    kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
        try {
            if (
                imageData.startsWith("data:", ignoreCase = true) &&
                imageData.contains("base64,")
            ) {
                val encoded = imageData.substringAfter("base64,")
                val bytes = android.util.Base64.decode(
                    encoded,
                    android.util.Base64.DEFAULT
                )
                android.graphics.BitmapFactory.decodeByteArray(
                    bytes, 0, bytes.size
                )
            } else if (
                imageData.startsWith("https://", ignoreCase = true) ||
                imageData.startsWith("http://", ignoreCase = true)
            ) {
                val connection =
                    java.net.URL(imageData).openConnection()
                        as java.net.HttpURLConnection

                try {
                    connection.requestMethod = "GET"
                    connection.connectTimeout = 15000
                    connection.readTimeout = 30000
                    connection.instanceFollowRedirects = true
                    connection.setRequestProperty(
                        "Accept", "image/*"
                    )

                    if (connection.responseCode !in 200..299) {
                        null
                    } else {
                        connection.inputStream.use { input ->
                            android.graphics.BitmapFactory.decodeStream(input)
                        }
                    }
                } finally {
                    connection.disconnect()
                }
            } else {
                null
            }
        } catch (e: Exception) {
            android.util.Log.w(
                "ECLIPSEVEX_IMAGE",
                "Image decoding failed: ${e.javaClass.simpleName}"
            )
            null
        }
    }

@Composable
private fun EclipseHistoricalImageViewer(
    image: EclipseHistoricalImage,
    onClose: () -> Unit
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    var bitmap by remember(image.originalUrl) {
        mutableStateOf<android.graphics.Bitmap?>(null)
    }
    var downloading by remember { mutableStateOf(false) }

    LaunchedEffect(image.thumbnailUrl) {
        bitmap = decodeEclipseImage(
            image.originalUrl.ifBlank { image.thumbnailUrl }
        ) ?: decodeEclipseImage(image.thumbnailUrl)
    }

    androidx.compose.ui.window.Dialog(
        onDismissRequest = onClose,
        properties = androidx.compose.ui.window.DialogProperties(
            usePlatformDefaultWidth = false,
            dismissOnBackPress = true,
            dismissOnClickOutside = false
        )
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color.Black)
        ) {
            val bmp = bitmap
            if (bmp != null) {
                Image(
                    bitmap = bmp.asImageBitmap(),
                    contentDescription = image.title,
                    contentScale = ContentScale.Fit,
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(start = 12.dp, end = 12.dp, top = 72.dp, bottom = 120.dp)
                )
            } else {
                CircularProgressIndicator(
                    modifier = Modifier.align(Alignment.Center),
                    color = Color.White
                )
            }

            TextButton(
                onClick = onClose,
                modifier = Modifier
                    .align(Alignment.TopStart)
                    .padding(16.dp)
            ) {
                EclipseGlyph("close", Color.White, 22.dp)
            }

            Column(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .fillMaxWidth()
                    .background(Color(0xCC000000))
                    .padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Text(
                    text = image.title,
                    color = Color.White,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold
                )

                val creditText = listOf(image.artist, image.attribution, image.credit)
                    .filter { it.isNotBlank() }.distinct().joinToString(" · ")
                if (creditText.isNotBlank()) {
                    Text(text = creditText, color = Color(0xFFBBBBBB), fontSize = 12.sp)
                }
                if (image.license.isNotBlank()) {
                    Text(
                        text = "Licence: " + image.license,
                        color = Color(0xFFBBBBBB),
                        fontSize = 12.sp
                    )
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(20.dp)
                ) {
                    Text(
                        text = "Open source \u2197",
                        color = EclipsePurple,
                        fontSize = 13.sp,
                        modifier = Modifier.clickable {
                            try {
                                context.startActivity(
                                    Intent(Intent.ACTION_VIEW, Uri.parse(image.sourceUrl))
                                )
                            } catch (_: Exception) { }
                        }
                    )

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.clickable(enabled = !downloading) {
                            downloading = true
                            eclipseDownloadHistoricalImage(
                                context = context,
                                image = image,
                                onDone = { success ->
                                    downloading = false
                                    android.widget.Toast.makeText(
                                        context,
                                        if (success) "Saved to Downloads/ECLIPSEVEX"
                                        else "Download failed",
                                        android.widget.Toast.LENGTH_SHORT
                                    ).show()
                                }
                            )
                        }
                    ) {
                        EclipseGlyph("download", EclipsePink, 18.dp)
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(
                            text = if (downloading) "Saving..." else "Download",
                            color = EclipsePink,
                            fontSize = 13.sp
                        )
                    }
                }
            }
        }
    }
}

private fun eclipseDownloadHistoricalImage(
    context: android.content.Context,
    image: EclipseHistoricalImage,
    onDone: (Boolean) -> Unit
) {
    kotlinx.coroutines.CoroutineScope(Dispatchers.IO).launch {
        var success = false
        try {
            val sourceUrl = image.originalUrl.ifBlank { image.thumbnailUrl }
            val connection = java.net.URL(sourceUrl).openConnection()
                as java.net.HttpURLConnection
            connection.requestMethod = "GET"
            connection.connectTimeout = 15000
            connection.readTimeout = 30000
            connection.setRequestProperty(
                "User-Agent", "ECLIPSEVEX-AI/1.0 (historical image download)"
            )

            if (connection.responseCode in 200..299) {
                val safeName = eclipseSafeFileName(image.title.ifBlank { "image" } + ".jpg")
                val resolver = context.contentResolver

                if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
                    val values = android.content.ContentValues().apply {
                        put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, safeName)
                        put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "image/jpeg")
                        put(
                            android.provider.MediaStore.MediaColumns.RELATIVE_PATH,
                            android.os.Environment.DIRECTORY_DOWNLOADS + "/ECLIPSEVEX"
                        )
                        put(android.provider.MediaStore.MediaColumns.IS_PENDING, 1)
                    }
                    val destUri = resolver.insert(
                        android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, values
                    )
                    if (destUri != null) {
                        connection.inputStream.use { input ->
                            resolver.openOutputStream(destUri)?.use { output ->
                                input.copyTo(output)
                            }
                        }
                        val done = android.content.ContentValues().apply {
                            put(android.provider.MediaStore.MediaColumns.IS_PENDING, 0)
                        }
                        resolver.update(destUri, done, null, null)
                        success = true
                    }
                } else {
                    val base = context.getExternalFilesDir(
                        android.os.Environment.DIRECTORY_DOWNLOADS
                    )
                    if (base != null) {
                        val dir = java.io.File(base, "ECLIPSEVEX")
                        if (dir.exists() || dir.mkdirs()) {
                            val dest = java.io.File(dir, safeName)
                            connection.inputStream.use { input ->
                                dest.outputStream().use { output -> input.copyTo(output) }
                            }
                            success = true
                        }
                    }
                }
            }
            connection.disconnect()
        } catch (_: Exception) {
            success = false
        }

        withContext(Dispatchers.Main) { onDone(success) }
    }
}

@Composable
private fun EclipseGeneratedImage(
    imageData: String,
    onOpen: () -> Unit
) {
    var bitmap by remember(imageData) {
        mutableStateOf<android.graphics.Bitmap?>(null)
    }
    var loading by remember(imageData) {
        mutableStateOf(true)
    }

    LaunchedEffect(imageData) {
        loading = true
        bitmap = decodeEclipseImage(imageData)
        loading = false
    }

    when {
        bitmap != null -> {
            Image(
                bitmap = bitmap!!.asImageBitmap(),
                contentDescription = "Generated image",
                contentScale = ContentScale.Fit,
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(18.dp))
                    .clickable { onOpen() }
            )
        }

        loading -> {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(180.dp)
                    .clip(RoundedCornerShape(18.dp))
                    .background(EclipseBackground),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }

        else -> {
            Text(
                text = "Unable to display generated image. Try opening it again.",
                color = EclipseMuted,
                fontSize = 13.sp
            )
        }
    }
}

private fun eclipseInlineMarkdown(
    source: String
): androidx.compose.ui.text.AnnotatedString {
    val text = source
        .replace("<br>", "\n", ignoreCase = true)
        .replace("<br/>", "\n", ignoreCase = true)
        .replace("<br />", "\n", ignoreCase = true)

    return androidx.compose.ui.text.buildAnnotatedString {
        var i = 0

        while (i < text.length) {
            if (text.startsWith("**", i)) {
                val end = text.indexOf("**", i + 2)
                if (end > i + 2) {
                    withStyle(
                        androidx.compose.ui.text.SpanStyle(
                            fontWeight = androidx.compose.ui.text.font.FontWeight.Bold
                        )
                    ) {
                        append(text.substring(i + 2, end))
                    }
                    i = end + 2
                    continue
                }
            }

            if (text.startsWith("__", i)) {
                val end = text.indexOf("__", i + 2)
                if (end > i + 2) {
                    withStyle(
                        androidx.compose.ui.text.SpanStyle(
                            fontWeight = androidx.compose.ui.text.font.FontWeight.Bold
                        )
                    ) {
                        append(text.substring(i + 2, end))
                    }
                    i = end + 2
                    continue
                }
            }

            if (text[i] == '<') {
            val close = text.indexOf('>', i + 1)

            if (close > i + 1) {
                val candidate = text.substring(i + 1, close)

                if (
                    candidate.startsWith("https://", ignoreCase = true) ||
                    candidate.startsWith("http://", ignoreCase = true)
                ) {
                    pushStringAnnotation(
                        tag = "URL",
                        annotation = candidate
                    )

                    withStyle(
                        androidx.compose.ui.text.SpanStyle(
                            color = EclipsePurple,
                            textDecoration =
                                androidx.compose.ui.text.style.TextDecoration.Underline
                        )
                    ) {
                        append(candidate)
                    }

                    pop()

                    i = close + 1
                    continue
                }
            }
        }

        if (text[i] == '[') {
                val closeLabel = text.indexOf(']', i + 1)
                if (
                    closeLabel > i + 1 &&
                    closeLabel + 1 < text.length &&
                    text[closeLabel + 1] == '('
                ) {
                    val closeUrl = text.indexOf(')', closeLabel + 2)

                    if (closeUrl > closeLabel + 2) {
                        val label = text.substring(i + 1, closeLabel)
                        val url = text.substring(closeLabel + 2, closeUrl)

                        pushStringAnnotation(
                            tag = "URL",
                            annotation = url
                        )

                        withStyle(
                            androidx.compose.ui.text.SpanStyle(
                                color = EclipsePurple,
                                textDecoration =
                                    androidx.compose.ui.text.style.TextDecoration.Underline
                            )
                        ) {
                            append(label)
                        }

                        pop()

                        i = closeUrl + 1
                        continue
                    }
                }
            }

            if (text[i] == '`') {
                val end = text.indexOf('`', i + 1)
                if (end > i + 1) {
                    withStyle(
                        androidx.compose.ui.text.SpanStyle(
                            fontFamily =
                                androidx.compose.ui.text.font.FontFamily.Monospace,
                            background = EclipseInput
                        )
                    ) {
                        append(text.substring(i + 1, end))
                    }
                    i = end + 1
                    continue
                }
            }

            if (text[i] == '*') {
                val end = text.indexOf('*', i + 1)
                if (end > i + 1) {
                    withStyle(
                        androidx.compose.ui.text.SpanStyle(
                            fontStyle = androidx.compose.ui.text.font.FontStyle.Italic
                        )
                    ) {
                        append(text.substring(i + 1, end))
                    }
                    i = end + 1
                    continue
                }
            }

            if (text[i] == '_') {
                val end = text.indexOf('_', i + 1)
                if (end > i + 1) {
                    withStyle(
                        androidx.compose.ui.text.SpanStyle(
                            fontStyle = androidx.compose.ui.text.font.FontStyle.Italic
                        )
                    ) {
                        append(text.substring(i + 1, end))
                    }
                    i = end + 1
                    continue
                }
            }

            append(text[i])
            i++
        }
    }
}


private class EclipseLinkMovementMethod(
    private val onLinkClicked: (String) -> Unit
) : android.text.method.LinkMovementMethod() {

    override fun onTouchEvent(
        widget: TextView,
        buffer: android.text.Spannable,
        event: MotionEvent
    ): Boolean {
        if (event.action == MotionEvent.ACTION_UP) {
            var x = event.x.toInt()
            var y = event.y.toInt()

            x -= widget.totalPaddingLeft
            y -= widget.totalPaddingTop

            x += widget.scrollX
            y += widget.scrollY

            val layout = widget.layout ?: return true

            val line = layout.getLineForVertical(y)

            if (line < 0) return true

            val off = layout.getOffsetForHorizontal(
                line,
                x.toFloat()
            )

            val links = buffer.getSpans(
                off,
                off,
                URLSpan::class.java
            )

            if (links.isNotEmpty()) {
                onLinkClicked(
                    links[0].url
                )
                return true
            }
        }

        return super.onTouchEvent(
            widget,
            buffer,
            event
        )
    }
}

private fun showLinkPreview(
    context: Context,
    url: String
) {
    android.app.AlertDialog.Builder(context)
        .setTitle("Open link?")
        .setMessage(url)
        .setPositiveButton("Open link") { _, _ ->
            try {
                val intent = android.content.Intent(
                    android.content.Intent.ACTION_VIEW,
                    android.net.Uri.parse(url)
                )
                context.startActivity(intent)
            } catch (_: Exception) {
                Toast.makeText(
                    context,
                    "Unable to open this link",
                    Toast.LENGTH_SHORT
                ).show()
            }
        }
        .setNeutralButton("Copy link") { _, _ ->
            val clipboard =
                context.getSystemService(
                    Context.CLIPBOARD_SERVICE
                ) as ClipboardManager

            clipboard.setPrimaryClip(
                ClipData.newPlainText(
                    "Link",
                    url
                )
            )

            Toast.makeText(
                context,
                "Link copied",
                Toast.LENGTH_SHORT
            ).show()
        }
        .setNegativeButton("Cancel", null)
        .show()
}

@Composable
private fun EclipseMarkdownText(
    source: String,
    color: Color = EclipseText,
    fontSize: androidx.compose.ui.unit.TextUnit = 15.sp,
    lineHeight: androidx.compose.ui.unit.TextUnit = 23.sp,
    fontWeight: FontWeight = FontWeight.Normal,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val density = LocalDensity.current

    val textSizePx = with(density) {
        fontSize.toPx()
    }

    val lineHeightPx = with(density) {
        lineHeight.toPx()
    }

    val markwon = remember(context, textSizePx) {
        Markwon.builder(context)
            .usePlugin(
                MarkwonInlineParserPlugin.create()
            )
            .usePlugin(
                LinkifyPlugin.create()
            )
            .usePlugin(
                JLatexMathPlugin.create(
                    textSizePx
                ) { builder ->
                    builder
                        .blocksEnabled(true)
                        .blocksLegacy(false)
                        .inlinesEnabled(true)
                }
            )
            .usePlugin(
                TablePlugin.create(context)
            )
            .build()
    }

    AndroidView(
        modifier = modifier,
        factory = { ctx ->
            TextView(ctx).apply {
                setTextColor(color.toArgb())
                textSize = textSizePx / density.density
                typeface = when (fontWeight) {
                    FontWeight.Bold -> android.graphics.Typeface.DEFAULT_BOLD
                    else -> android.graphics.Typeface.DEFAULT
                }

                setLineSpacing(
                    lineHeightPx - textSizePx,
                    1.0f
                )

                includeFontPadding = true
                setTextIsSelectable(true)
                setLinksClickable(true)
                movementMethod =
                    EclipseLinkMovementMethod { url ->
                        showLinkPreview(
                            ctx,
                            url
                        )
                    }

                setPadding(0, 0, 0, 0)

                setBackgroundColor(
                    android.graphics.Color.TRANSPARENT
                )
            }
        },
        update = { textView ->
            textView.setTextColor(color.toArgb())

            textView.textSize =
                textSizePx / density.density

            textView.typeface = when (fontWeight) {
                FontWeight.Bold ->
                    android.graphics.Typeface.DEFAULT_BOLD
                else ->
                    android.graphics.Typeface.DEFAULT
            }

            textView.setLineSpacing(
                lineHeightPx - textSizePx,
                1.0f
            )

            markwon.setMarkdown(
                textView,
                source
            )
        }
    )
}

private fun eclipseTableCells(line: String): List<String> {
    return line
        .trim()
        .removePrefix("|")
        .removeSuffix("|")
        .split("|")
        .map { it.trim() }
}

private fun eclipseIsTableSeparator(line: String): Boolean {
    val cells = eclipseTableCells(line)
    return cells.isNotEmpty() &&
        cells.all {
            it.replace(":", "")
                .replace("-", "")
                .isBlank()
        } &&
        cells.all { it.contains("-") }
}

@Composable
private fun EclipseMarkdownTable(
    rows: List<List<String>>
) {
    if (rows.isEmpty()) return

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .background(EclipseInput)
    ) {
        rows.forEachIndexed { rowIndex, row ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(
                        horizontal = 10.dp,
                        vertical = 8.dp
                    ),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                row.forEach { cell ->
                    EclipseMarkdownText(
                        source = cell,
                        modifier = Modifier.weight(1f),
                        color = EclipseText,
                        fontSize = 13.sp,
                        lineHeight = 19.sp,
                        fontWeight =
                            if (rowIndex == 0) {
                                FontWeight.Bold
                            } else {
                                FontWeight.Normal
                            }
                    )
                }
            }

            if (rowIndex < rows.lastIndex) {
                androidx.compose.material3.HorizontalDivider(
                    color = EclipseMuted.copy(alpha = 0.18f)
                )
            }
        }
    }
}


@Composable
private fun MermaidDiagram(source: String) {
    val isLightTheme = EclipseText == Color(0xFF151821)

    val canvasColor = if (isLightTheme) "#F6F7FB" else "#08070D"
    val nodeColor = if (isLightTheme) "#FFFFFF" else "#17141F"
    val textColor = if (isLightTheme) "#202431" else "#F7F5FA"
    val borderColor = if (isLightTheme) "#DDE1EA" else "#393346"
    val accentColor = if (isLightTheme) "#5B3DF5" else "#8A70FF"
    val mutedColor = if (isLightTheme) "#667085" else "#AAA4B8"
    val errorColor = if (isLightTheme) "#B42318" else "#FF8585"

    val diagramSource = remember(source) {
        org.json.JSONObject.quote(source)
    }

    val html = remember(
        diagramSource,
        isLightTheme,
        canvasColor,
        nodeColor,
        textColor,
        borderColor,
        accentColor,
        mutedColor,
        errorColor
    ) {
        """
        <!doctype html>
        <html>
        <head>
          <meta name="viewport"
                content="width=device-width, initial-scale=1, maximum-scale=4">
          <style>
            :root {
              color-scheme: ${if (isLightTheme) "light" else "dark"};
              --canvas: $canvasColor;
              --node: $nodeColor;
              --text: $textColor;
              --border: $borderColor;
              --accent: $accentColor;
              --muted: $mutedColor;
              --error: $errorColor;
            }
            html, body {
              margin: 0;
              min-height: 100%;
              padding: 0;
              background: var(--canvas);
              color: var(--text);
              font-family: sans-serif;
            }
            body { padding: 8px; box-sizing: border-box; }
            #diagram {
              width: 100%;
              overflow: auto;
              text-align: center;
            }
            #diagram svg {
              max-width: 100%;
              height: auto;
              background: transparent !important;
            }
            #diagram svg text,
            #diagram svg .label,
            #diagram svg .nodeLabel,
            #diagram svg .edgeLabel {
              fill: var(--text);
              color: var(--text);
            }
            #diagram svg .node rect,
            #diagram svg .node polygon,
            #diagram svg .node circle,
            #diagram svg .node ellipse,
            #diagram svg .node path {
              stroke: var(--accent);
            }
            #diagram svg .edgePath path,
            #diagram svg .flowchart-link {
              stroke: var(--muted);
            }
            #diagram svg .edgeLabel rect,
            #diagram svg .labelBkg {
              fill: var(--canvas);
              background: var(--canvas);
            }
            #error {
              white-space: pre-wrap;
              overflow-wrap: anywhere;
              color: var(--error);
              font-size: 13px;
              text-align: left;
            }
          </style>
          <script src="mermaid.min.js"></script>
        </head>
        <body>
          <div id="diagram">Rendering diagram…</div>
          <script>
            (async function () {
              const source = $diagramSource;
              const target = document.getElementById('diagram');
              try {
                mermaid.initialize({
                  startOnLoad: false,
                  securityLevel: 'strict',
                  theme: 'base',
                  themeVariables: {
                    background: '$canvasColor',
                    primaryColor: '$nodeColor',
                    primaryTextColor: '$textColor',
                    primaryBorderColor: '$accentColor',
                    secondaryColor: '$canvasColor',
                    secondaryTextColor: '$textColor',
                    secondaryBorderColor: '$borderColor',
                    tertiaryColor: '$canvasColor',
                    tertiaryTextColor: '$textColor',
                    tertiaryBorderColor: '$borderColor',
                    lineColor: '$mutedColor',
                    textColor: '$textColor',
                    mainBkg: '$nodeColor',
                    nodeBorder: '$accentColor',
                    clusterBkg: '$canvasColor',
                    clusterBorder: '$borderColor',
                    edgeLabelBackground: '$canvasColor',
                    titleColor: '$textColor',
                    actorBkg: '$nodeColor',
                    actorBorder: '$accentColor',
                    actorTextColor: '$textColor',
                    actorLineColor: '$mutedColor',
                    signalColor: '$textColor',
                    signalTextColor: '$textColor',
                    labelBoxBkgColor: '$canvasColor',
                    labelBoxBorderColor: '$borderColor',
                    labelTextColor: '$textColor',
                    loopTextColor: '$textColor',
                    noteBkgColor: '$nodeColor',
                    noteBorderColor: '$accentColor',
                    noteTextColor: '$textColor',
                    activationBkgColor: '$canvasColor',
                    activationBorderColor: '$accentColor'
                  }
                });

                const result = await mermaid.render(
                  'eclipsevex-diagram',
                  source
                );
                target.innerHTML = result.svg;
                if (result.bindFunctions) {
                  result.bindFunctions(target);
                }
              } catch (error) {
                target.innerHTML = '';
                const message = document.createElement('div');
                message.id = 'error';
                message.textContent =
                  'Unable to render this Mermaid diagram.\\n' +
                  String(error);
                target.appendChild(message);
              }
            })();
          </script>
        </body>
        </html>
        """.trimIndent()
    }

    AndroidView(
        modifier = Modifier
            .fillMaxWidth()
            .height(380.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(EclipseBackground),
        factory = { ctx ->
            WebView(ctx).apply {
                settings.javaScriptEnabled = true
                settings.domStorageEnabled = true
                settings.allowFileAccess = true
                settings.allowContentAccess = false
                settings.setSupportZoom(true)
                settings.builtInZoomControls = true
                settings.displayZoomControls = false
                webViewClient = WebViewClient()
                setBackgroundColor(
                    android.graphics.Color.parseColor(canvasColor)
                )
            }
        },
        update = { webView ->
            val htmlTag = html.hashCode()
            if (webView.tag != htmlTag) {
                webView.tag = htmlTag
                webView.setBackgroundColor(
                    android.graphics.Color.parseColor(canvasColor)
                )
                webView.loadDataWithBaseURL(
                    "file:///android_asset/",
                    eclipsePrepareHtml(html),
                    "text/html",
                    "UTF-8",
                    null
                )
            }
        }
    )
}


@Composable
private fun GraphvizDiagram(source: String) {
    val isLightTheme = EclipseText == Color(0xFF151821)
    val canvasColor = if (isLightTheme) "#F6F7FB" else "#08070D"
    val textColor = if (isLightTheme) "#202431" else "#F7F5FA"
    val errorColor = if (isLightTheme) "#B42318" else "#FF8585"
    var diagramHeightDp by remember(source) { mutableStateOf(180f) }

    val quotedSource = remember(source) {
        org.json.JSONObject.quote(source)
    }

    val html = remember(quotedSource, canvasColor, textColor, errorColor) {
        """
        <!doctype html>
        <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            html, body {
              margin: 0;
              padding: 0;
              background: $canvasColor;
              color: $textColor;
              font-family: sans-serif;
            }
            body { padding: 8px; }
            html, body {
              box-sizing: border-box;
              width: 100%;
            }
            #graph {
              width: 100%;
              overflow: visible;
              text-align: center;
              box-sizing: border-box;
            }
            #graph svg {
              display: block;
              width: 100%;
              max-width: 100%;
              height: auto;
              margin: 0 auto;
              overflow: visible;
            }
            #error {
              color: $errorColor;
              white-space: pre-wrap;
              overflow-wrap: anywhere;
              font-size: 13px;
              text-align: left;
            }
          </style>
          <script src="viz-global.js"></script>
        </head>
        <body>
          <div id="graph">Loading Graphviz renderer…</div>
          <script>
          (async function () {
            const target = document.getElementById('graph');
            const source = $quotedSource;
            try {
              if (!window.Viz || typeof window.Viz.instance !== 'function') {
                throw new Error('Graphviz JavaScript bundle did not initialize.');
              }

              const viz = await window.Viz.instance();
              const svg = viz.renderString(source, { format: 'svg', engine: 'dot' });

              if (!svg || !/<svg[\s>]/i.test(svg)) {
                throw new Error('Graphviz returned no SVG output.');
              }

              target.innerHTML = svg;
              const element = target.querySelector('svg');
              if (element) {
                element.style.display = 'block';
                element.style.width = '100%';
                element.style.maxWidth = '100%';
                element.style.height = 'auto';
                element.style.margin = '0 auto';

                // ECLIPSEVEX_GRAPHVIZ_AUTOSIZE:
                // Send SVG aspect ratio to Android; Compose determines view height.
                // ECLIPSEVEX_GRAPHVIZ_SIZEFIX_V2
                // Keep the intrinsic SVG ratio; report again after layout.
                const reportSize = () => {
                  const vb = element.viewBox && element.viewBox.baseVal;
                  let width = vb && vb.width > 0 ? vb.width : 0;
                  let height = vb && vb.height > 0 ? vb.height : 0;

                  if (!(width > 0 && height > 0)) {
                    const rawWidth = element.getAttribute('width');
                    const rawHeight = element.getAttribute('height');
                    width = parseFloat(rawWidth || '0');
                    height = parseFloat(rawHeight || '0');
                  }

                  if (width > 0 && height > 0 &&
                      window.AndroidGraphvizSize &&
                      typeof window.AndroidGraphvizSize.onSize === 'function') {
                    window.AndroidGraphvizSize.onSize(width, height);
                  }
                };
                requestAnimationFrame(reportSize);
                setTimeout(reportSize, 150);
                setTimeout(reportSize, 500);
              }
            } catch (error) {
              target.textContent = '';
              const message = document.createElement('div');
              message.id = 'error';
              message.textContent =
                'Unable to render this Graphviz diagram.\\n' +
                String(error && error.message ? error.message : error);
              target.appendChild(message);
            }
          })();
          </script>
        </body>
        </html>
        """.trimIndent()
    }

    AndroidView(
        modifier = Modifier
            .fillMaxWidth()
            .height(diagramHeightDp.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(EclipseBackground),
        factory = { ctx ->
            WebView(ctx).apply {
                settings.javaScriptEnabled = true
                settings.domStorageEnabled = true
                settings.allowFileAccess = true
                settings.allowContentAccess = false
                settings.setSupportZoom(true)
                settings.builtInZoomControls = true
                settings.displayZoomControls = false

                addJavascriptInterface(
                    object {
                        @android.webkit.JavascriptInterface
                        fun onSize(svgWidth: Double, svgHeight: Double) {
                            if (!svgWidth.isFinite() || !svgHeight.isFinite() ||
                                svgWidth <= 0.0 || svgHeight <= 0.0) return

                            post {
                                val density = resources.displayMetrics.density
                                val availableWidthDp =
                                    (width / density).coerceAtLeast(1f)
                                val horizontalPaddingDp = 16f
                                val contentWidthDp =
                                    (availableWidthDp - horizontalPaddingDp)
                                        .coerceAtLeast(120f)

                                val ratio = svgHeight / svgWidth
                                if (!ratio.isFinite() || ratio <= 0.0) return@post

                                // The view width can be temporarily zero during initial layout.
                                // Later SVG size reports recalculate the height.
                                val desired = contentWidthDp * ratio + 16f
                                val bounded = desired.coerceAtLeast(160.0).toFloat()
                                if (kotlin.math.abs(diagramHeightDp - bounded) > 2f) {
                                    diagramHeightDp = bounded
                                }
                            }
                        }
                    },
                    "AndroidGraphvizSize"
                )

                webViewClient = object : WebViewClient() {
                    override fun onPageFinished(view: WebView, url: String) {
                        super.onPageFinished(view, url)
                        android.util.Log.d(
                            "ECLIPSEVEX_GRAPHVIZ",
                            "Page loaded: $url"
                        )
                    }

                    override fun onReceivedError(
                        view: WebView,
                        request: android.webkit.WebResourceRequest,
                        error: android.webkit.WebResourceError
                    ) {
                        super.onReceivedError(view, request, error)
                        android.util.Log.e(
                            "ECLIPSEVEX_GRAPHVIZ",
                            "WebView error ${error.errorCode}: ${error.description}; URL=${request.url}"
                        )
                    }
                }

                webChromeClient = object : android.webkit.WebChromeClient() {
                    override fun onConsoleMessage(
                        consoleMessage: android.webkit.ConsoleMessage
                    ): Boolean {
                        android.util.Log.d(
                            "ECLIPSEVEX_GRAPHVIZ",
                            "JavaScript ${consoleMessage.messageLevel()}: " +
                                "${consoleMessage.message()} at " +
                                "${consoleMessage.sourceId()}:${consoleMessage.lineNumber()}"
                        )
                        return true
                    }
                }
                setBackgroundColor(
                    android.graphics.Color.parseColor(canvasColor)
                )
            }
        },
        update = { webView ->
            val htmlTag = html.hashCode()
            if (webView.tag != htmlTag) {
                webView.tag = htmlTag
                webView.setBackgroundColor(
                    android.graphics.Color.parseColor(canvasColor)
                )
                webView.loadDataWithBaseURL(
                    "file:///android_asset/",
                    eclipsePrepareHtml(html),
                    "text/html",
                    "UTF-8",
                    null
                )
            }
        }
    )
}


@Composable
private fun EclipseCodeCopyButton(
    code: String,
    onCopy: (String) -> Unit
) {
    var copied by remember(code) { mutableStateOf(false) }

    LaunchedEffect(copied, code) {
        if (copied) {
            kotlinx.coroutines.delay(1500)
            copied = false
        }
    }

    val iconColor = if (copied) Color(0xFF0FA896) else EclipseMuted

    TextButton(
        onClick = {
            onCopy(code)
            copied = true
        },
        modifier = Modifier.size(32.dp),
        contentPadding = PaddingValues(0.dp)
    ) {
        androidx.compose.foundation.Canvas(
            modifier = Modifier
                .size(16.dp)
                .padding(0.dp)
        ) {
            val sx = size.width / 24f
            val sy = size.height / 24f

            fun strokePath(vararg xy: Float) {
                val path = androidx.compose.ui.graphics.Path()
                path.moveTo(xy[0] * sx, xy[1] * sy)
                var i = 2
                while (i < xy.size) {
                    path.lineTo(xy[i] * sx, xy[i + 1] * sy)
                    i += 2
                }
                drawPath(
                    path = path,
                    color = iconColor,
                    style = androidx.compose.ui.graphics.drawscope.Stroke(
                        width = 2f,
                        cap = androidx.compose.ui.graphics.StrokeCap.Round,
                        join = androidx.compose.ui.graphics.StrokeJoin.Round
                    )
                )
            }

            if (!copied) {
                // Front sheet: SVG rect x=9, y=9, width=13, height=13, rx=2.
                drawRoundRect(
                    color = iconColor,
                    topLeft = androidx.compose.ui.geometry.Offset(9f * sx, 9f * sy),
                    size = androidx.compose.ui.geometry.Size(13f * sx, 13f * sy),
                    cornerRadius = androidx.compose.ui.geometry.CornerRadius(2f * sx),
                    style = androidx.compose.ui.graphics.drawscope.Stroke(2f)
                )

                // Back sheet, matching the supplied SVG path.
                strokePath(
                    5f, 15f, 4f, 15f,
                    3.23f, 14.85f, 2.59f, 14.41f,
                    2.15f, 13.77f, 2f, 13f,
                    2f, 4f, 2.15f, 3.23f,
                    2.59f, 2.59f, 3.23f, 2.15f,
                    4f, 2f, 13f, 2f,
                    13.77f, 2.15f, 14.41f, 2.59f,
                    14.85f, 3.23f, 15f, 4f, 15f, 5f
                )
            } else {
                // Checkmark: SVG path M20 6L9 17l-5-5.
                strokePath(20f, 6f, 9f, 17f, 4f, 12f)
            }
        }
    }
}


// ECLIPSE_CODE_COLORS: real syntax colours for fenced code blocks.
private typealias EclipseSpan = androidx.compose.ui.text.SpanStyle

private val EclipseCodePlain = Color(0xFF26364A)
private val EclipseCodeKeyword = Color(0xFF7C3AED)
private val EclipseCodeString = Color(0xFF15803D)
private val EclipseCodeComment = Color(0xFF6B7A90)
private val EclipseCodeNumber = Color(0xFFC2410C)
private val EclipseCodeFunction = Color(0xFF1D4ED8)
private val EclipseCodeType = Color(0xFF0F766E)
private val EclipseCodeConstant = Color(0xFFB45309)
private val EclipseCodeVariable = Color(0xFFBE185D)

private val EclipseCodeKeywords: Set<String> = setOf(
    "and", "as", "assert", "async", "await", "break", "class", "continue", "def", "del",
    "elif", "else", "except", "finally", "for", "from", "global", "if", "import", "in",
    "is", "lambda", "nonlocal", "not", "or", "pass", "raise", "return", "try", "while",
    "with", "yield", "const", "let", "var", "val", "fun", "function", "switch", "case",
    "default", "new", "delete", "typeof", "instanceof", "void", "throw", "throws", "catch",
    "do", "extends", "implements", "super", "export", "interface", "enum", "static",
    "public", "private", "protected", "readonly", "abstract", "final", "override",
    "sealed", "lateinit", "suspend", "internal", "inline", "companion", "when", "package",
    "struct", "union", "typedef", "sizeof", "extern", "func", "defer", "fallthrough",
    "fn", "mut", "pub", "use", "mod", "impl", "trait", "match", "loop", "move", "ref",
    "where", "unsafe", "crate", "then", "fi", "done", "esac", "local", "source", "alias",
    "unset"
)

private val EclipseCodeConstants: Set<String> = setOf(
    "true", "false", "null", "None", "True", "False", "nil", "undefined", "NaN",
    "self", "this", "cls"
)

private val EclipseCodeTypes: Set<String> = setOf(
    "int", "float", "double", "char", "bool", "boolean", "byte", "short", "long",
    "string", "str", "list", "dict", "tuple", "set", "any", "number", "u8", "u16",
    "u32", "u64", "i32", "i64", "usize", "f32", "f64"
)

private val EclipseSqlKeywords: Set<String> = setOf(
    "select", "insert", "update", "delete", "from", "where", "join", "left", "right",
    "inner", "outer", "full", "on", "group", "by", "order", "having", "limit", "offset",
    "as", "and", "or", "not", "null", "create", "table", "alter", "drop", "index",
    "values", "set", "into", "distinct", "union", "all", "case", "when", "then", "else",
    "end", "like", "in", "is", "between", "exists", "primary", "key", "foreign",
    "references", "default", "constraint", "unique", "asc", "desc", "with"
)

private val EclipseHashLangs: Set<String> = setOf(
    "python", "py", "bash", "sh", "shell", "zsh", "yaml", "yml", "toml", "ruby", "rb",
    "dockerfile", "makefile", "make", "r", "perl", "pl", "ini", "env", "conf",
    "properties", "powershell", "ps1", "gitignore"
)

private val EclipsePlainLangs: Set<String> = setOf(
    "text", "txt", "plaintext", "plain", "output", "log", "console", "markdown", "md",
    "csv", "tsv", "diff", "patch", "shell-session", "terminal"
)

private fun eclipseAtCommandStart(code: String, index: Int): Boolean {
    var k = index - 1
    while (k >= 0 && (code[k] == ' ' || code[k] == '\t')) k--
    if (k < 0) return true
    val p = code[k]
    return p == '\n' || p == '|' || p == ';' || p == '&' || p == '(' || p == '{'
}

private fun eclipseHighlightedCode(
    code: String,
    language: String? = null
): androidx.compose.ui.text.AnnotatedString {
    val lang = (language ?: "").lowercase().trim()
    val medium = FontWeight.Medium

    if (lang in EclipsePlainLangs || code.length > 60000) {
        return androidx.compose.ui.text.buildAnnotatedString {
            pushStyle(EclipseSpan(color = EclipseCodePlain, fontWeight = medium))
            append(code)
            pop()
        }
    }

    val n = code.length
    val hash = lang in EclipseHashLangs
    val html = lang == "html" || lang == "xml" || lang == "svg" || lang == "vue"
    val css = lang == "css"
    val json = lang == "json" || lang == "jsonc" || lang == "json5"
    val bash = lang == "bash" || lang == "sh" || lang == "shell" || lang == "zsh"
    val sql = lang == "sql"
    val dash = sql || lang == "lua" || lang == "haskell"
    val slash = !hash && !html && !json && !dash && !css
    val block = !hash && !json && !html

    return androidx.compose.ui.text.buildAnnotatedString {
        var plainStart = 0

        fun flush(upTo: Int) {
            if (upTo > plainStart) {
                pushStyle(EclipseSpan(color = EclipseCodePlain, fontWeight = medium))
                append(code.substring(plainStart, upTo))
                pop()
                plainStart = upTo
            }
        }

        fun emit(start: Int, end: Int, color: Color, italic: Boolean = false) {
            flush(start)
            pushStyle(
                EclipseSpan(
                    color = color,
                    fontWeight = medium,
                    fontStyle = if (italic) androidx.compose.ui.text.font.FontStyle.Italic else null
                )
            )
            append(code.substring(start, end))
            pop()
            plainStart = end
        }

        fun lineEnd(from: Int): Int {
            val e = code.indexOf('\n', from)
            return if (e == -1) n else e
        }

        fun isIdentChar(ch: Char): Boolean =
            ch.isLetterOrDigit() || ch == '_' || (css && ch == '-')

        fun nextNonSpace(from: Int): Char {
            var k = from
            while (k < n && (code[k] == ' ' || code[k] == '\t')) k++
            return if (k < n) code[k] else '\n'
        }

        var i = 0
        while (i < n) {
            val c = code[i]

            if (c == ' ' || c == '\t' || c == '\n' || c == '\r') {
                i++
                continue
            }

            if (html) {
                if (code.startsWith("<!--", i)) {
                    val e = code.indexOf("-->", i + 4)
                    val end = if (e == -1) n else e + 3
                    emit(i, end, EclipseCodeComment, true)
                    i = end
                    continue
                }
                if (c == '<' && i + 1 < n &&
                    (code[i + 1].isLetter() || code[i + 1] == '/' || code[i + 1] == '!')
                ) {
                    var j = i + 1
                    if (code[j] == '/' || code[j] == '!') j++
                    while (j < n && (code[j].isLetterOrDigit() || code[j] == '-' || code[j] == ':')) j++
                    emit(i, j, EclipseCodeKeyword)
                    while (j < n && code[j] != '>') {
                        val d = code[j]
                        if (d == '"' || d == '\'') {
                            val e = code.indexOf(d, j + 1)
                            val end = if (e == -1) n else e + 1
                            emit(j, end, EclipseCodeString)
                            j = end
                        } else if (d.isLetter() || d == '_' || d == '@' || d == ':') {
                            var k = j + 1
                            while (k < n && (code[k].isLetterOrDigit() || code[k] == '-' ||
                                    code[k] == '_' || code[k] == ':' || code[k] == '.')
                            ) k++
                            emit(j, k, EclipseCodeType)
                            j = k
                        } else {
                            j++
                        }
                    }
                    if (j < n) {
                        emit(j, j + 1, EclipseCodeKeyword)
                        j++
                    }
                    i = j
                    continue
                }
                i++
                continue
            }

            if (hash && c == '#' && (i == 0 || code[i - 1].isWhitespace())) {
                val end = lineEnd(i)
                emit(i, end, EclipseCodeComment, true)
                i = end
                continue
            }
            if (dash && c == '-' && code.startsWith("--", i)) {
                val end = lineEnd(i)
                emit(i, end, EclipseCodeComment, true)
                i = end
                continue
            }
            if (slash && c == '/' && code.startsWith("//", i) && (i == 0 || code[i - 1] != ':')) {
                val end = lineEnd(i)
                emit(i, end, EclipseCodeComment, true)
                i = end
                continue
            }
            if (block && c == '/' && code.startsWith("/*", i)) {
                val e = code.indexOf("*/", i + 2)
                val end = if (e == -1) n else e + 2
                emit(i, end, EclipseCodeComment, true)
                i = end
                continue
            }

            if (c == '"' || c == '\'' || c == '`') {
                val triple = c != '`' && i + 2 < n && code[i + 1] == c && code[i + 2] == c
                if (triple) {
                    val e = code.indexOf("" + c + c + c, i + 3)
                    val end = if (e == -1) n else e + 3
                    emit(i, end, EclipseCodeString)
                    i = end
                    continue
                }
                var j = i + 1
                var closed = false
                while (j < n && code[j] != '\n') {
                    val d = code[j]
                    if (d == '\\') {
                        j += 2
                    } else if (d == c) {
                        closed = true
                        break
                    } else {
                        j++
                    }
                }
                if (closed) {
                    val end = j + 1
                    val isKey = json && nextNonSpace(end) == ':'
                    emit(i, end, if (isKey) EclipseCodeType else EclipseCodeString)
                    i = end
                    continue
                }
                i++
                continue
            }

            if (bash && c == '$') {
                var j = i + 1
                if (j < n && code[j] == '{') {
                    val e = code.indexOf('}', j)
                    j = if (e == -1) n else e + 1
                } else if (j < n && (code[j].isLetterOrDigit() || code[j] == '_')) {
                    while (j < n && (code[j].isLetterOrDigit() || code[j] == '_')) j++
                } else if (j < n && "@*#?!-".indexOf(code[j]) >= 0) {
                    j++
                }
                if (j > i + 1) {
                    emit(i, j, EclipseCodeVariable)
                    i = j
                    continue
                }
            }

            if (c == '@' && !bash && !json && !sql && i + 1 < n && code[i + 1].isLetter() &&
                (i == 0 || !code[i - 1].isLetterOrDigit())
            ) {
                var j = i + 1
                while (j < n && (code[j].isLetterOrDigit() || code[j] == '_' || code[j] == '.')) j++
                emit(i, j, EclipseCodeVariable)
                i = j
                continue
            }

            if (css && c == '#') {
                var j = i + 1
                while (j < n && code[j].isLetterOrDigit()) j++
                val hex = code.substring(i + 1, j)
                if (hex.length in 3..8 && hex.all { it in "0123456789abcdefABCDEF" }) {
                    emit(i, j, EclipseCodeNumber)
                    i = j
                    continue
                }
            }

            if (c.isDigit()) {
                var j = i + 1
                while (j < n && (code[j].isLetterOrDigit() || code[j] == '_' ||
                        (code[j] == '.' && j + 1 < n && code[j + 1].isDigit()))
                ) j++
                emit(i, j, EclipseCodeNumber)
                i = j
                continue
            }

            if (bash && c == '-' && i + 1 < n && (code[i + 1].isLetter() || code[i + 1] == '-') &&
                (i == 0 || code[i - 1] == ' ' || code[i - 1] == '\t' || code[i - 1] == '\n')
            ) {
                var j = i + 1
                while (j < n && (code[j].isLetterOrDigit() || code[j] == '-' || code[j] == '_')) j++
                emit(i, j, EclipseCodeType)
                i = j
                continue
            }

            val identStart = c.isLetter() || c == '_' || (c == '$' && !bash) ||
                (css && c == '-' && i + 1 < n && code[i + 1].isLetter())
            if (identStart) {
                var j = i + 1
                while (j < n && isIdentChar(code[j])) j++
                val word = code.substring(i, j)
                val nxt = nextNonSpace(j)
                val color: Color? = when {
                    css -> if (nxt == ':') EclipseCodeType else null
                    sql && word.lowercase() in EclipseSqlKeywords -> EclipseCodeKeyword
                    !sql && word in EclipseCodeKeywords -> EclipseCodeKeyword
                    word in EclipseCodeConstants -> EclipseCodeConstant
                    nxt == '(' -> if (word[0].isUpperCase()) EclipseCodeType else EclipseCodeFunction
                    bash && eclipseAtCommandStart(code, i) -> EclipseCodeFunction
                    word in EclipseCodeTypes -> EclipseCodeType
                    word.length > 1 && word[0].isUpperCase() -> EclipseCodeType
                    else -> null
                }
                if (color != null) emit(i, j, color)
                i = j
                continue
            }

            i++
        }
        flush(n)
    }
}

@Composable
private fun RenderAssistantContent(
    text: String,
    onCopy: (String) -> Unit
) {
    val parts = text.split("```")

    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(9.dp)
    ) {
        parts.forEachIndexed { index, part ->
            if (part.isBlank()) {
                return@forEachIndexed
            }

            if (index % 2 == 1) {
                val lines = part.lines()

                val language =
                    lines.firstOrNull()
                        ?.trim()
                        ?.takeIf {
                            it.matches(
                                Regex("[A-Za-z0-9_+#.-]{1,20}")
                            )
                        }

                val code =
                    if (language != null) {
                        lines.drop(1).joinToString("\n").trim('\n')
                    } else {
                        part.trim('\n')
                    }

                if (code.isNotBlank()) {
                    val diagramLanguage =
                        language?.lowercase()?.trim()

                    val normalizedDiagramCode =
                        code.trimStart().removePrefix("\uFEFF")

                    val isMermaidFence =
                        diagramLanguage in setOf(
                            "mermaid",
                            "mmd",
                            "mermaidjs"
                        )

                    val isGenericDiagramFence =
                        diagramLanguage in setOf(
                            "diagram",
                            "architecture",
                            "flowchart"
                        )

                    val startsWithMermaidSyntax =
                        Regex(
                            pattern = """(?is)^(?:
                                flowchart\b|graph\b|sequenceDiagram\b|
                                classDiagram\b|stateDiagram(?:-v2)?\b|
                                erDiagram\b|journey\b|gantt\b|
                                pie(?:\s|$)|mindmap\b|timeline\b|
                                gitGraph\b|quadrantChart\b|
                                sankey(?:-beta)?\b|xychart(?:-beta)?\b|
                                block-beta\b|architecture-beta\b|
                                requirementDiagram\b|C4Context\b|
                                C4Container\b|C4Component\b|
                                C4Dynamic\b|C4Deployment\b
                            )""".replace("\n", "").replace(" ", "")
                        ).containsMatchIn(normalizedDiagramCode)

                    val isGraphvizFence =
                        diagramLanguage in setOf("dot", "gv", "graphviz")

                    val startsWithGraphvizSyntax =
                        Regex("""(?is)^\s*(?:strict\s+)?(?:di)?graph\b""")
                            .containsMatchIn(normalizedDiagramCode)

                    if (
                        isMermaidFence ||
                        (isGenericDiagramFence && startsWithMermaidSyntax)
                    ) {
                        MermaidDiagram(normalizedDiagramCode)
                        return@forEachIndexed
                    }

                    if (
                        isGraphvizFence ||
                        (isGenericDiagramFence && startsWithGraphvizSyntax)
                    ) {
                        GraphvizDiagram(normalizedDiagramCode)
                        return@forEachIndexed
                    }

                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(13.dp))
                            .background(Color(0xFFFFFFFF))
                            .drawBehind {
                                val w = size.width
                                val h = size.height
                                val r = size.maxDimension * 0.82f

                                drawRect(
                                    brush = Brush.verticalGradient(
                                        colors = listOf(
                                            Color.White.copy(alpha = 0.96f),
                                            Color(0xFFF9FCFF).copy(alpha = 0.62f),
                                            Color(0xFFE6EDF4).copy(alpha = 0.14f),
                                            Color.Transparent
                                        ),
                                        startY = 0f,
                                        endY = h.coerceAtLeast(1f)
                                    )
                                )

                                val fog = listOf(
                                    Triple(
                                        androidx.compose.ui.geometry.Offset(w * 0.16f, h * 0.18f),
                                        Color.White.copy(alpha = 0.72f),
                                        r * 0.78f
                                    ),
                                    Triple(
                                        androidx.compose.ui.geometry.Offset(w * 0.84f, h * 0.72f),
                                        Color(0xFFF4F6F8).copy(alpha = 0.22f),
                                        r * 0.64f
                                    )
                                )

                                fog.forEach { (center, tint, radius) ->
                                    drawCircle(
                                        brush = Brush.radialGradient(
                                            colors = listOf(
                                                tint,
                                                tint.copy(alpha = tint.alpha * 0.42f),
                                                Color.Transparent
                                            ),
                                            center = center,
                                            radius = radius.coerceAtLeast(1f)
                                        ),
                                        radius = radius.coerceAtLeast(1f),
                                        center = center
                                    )
                                }
                            }
                            .border(
                                width = 0.25.dp,
                                color = Color.Black.copy(alpha = 0.20f),
                                shape = RoundedCornerShape(13.dp)
                            )
                            .padding(
                                horizontal = if ('\n' in code) 14.dp else 9.dp,
                                vertical = if ('\n' in code) 16.dp else 5.dp
                            )
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement =
                                    Arrangement.SpaceBetween,
                                verticalAlignment =
                                    Alignment.CenterVertically
                            ) {
                                if (!language.isNullOrBlank()) {
                                    Text(
                                        text = language.uppercase(),
                                        color = EclipseMuted,
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Bold
                                    )
                                } else {
                                    Spacer(
                                        modifier = Modifier.width(1.dp)
                                    )
                                }

                                EclipseCodeCopyButton(
                                    code = code,
                                    onCopy = onCopy
                                )
                            }

                            Text(
                                text = eclipseHighlightedCode(code, language),
                                color = Color(0xFF26364A),
                                fontSize = 14.sp,
                                lineHeight = 22.sp,
                                fontFamily =
                                    androidx.compose.ui.text.font.FontFamily.Monospace,
                                style = TextStyle(
                                    shadow = androidx.compose.ui.graphics.Shadow(
                                        color = Color(0x26405268),
                                        offset = androidx.compose.ui.geometry.Offset(0.45f, 0.65f),
                                        blurRadius = 0.75f
                                    )
                                )
                            )
                        }
                    }
                }

                return@forEachIndexed
            }

            val normalized = part
                .replace("<br>", "\n", ignoreCase = true)
                .replace("<br/>", "\n", ignoreCase = true)
                .replace("<br />", "\n", ignoreCase = true)
                .replace(Regex("""(?m)^\s*---+\s*$"""), "§§ECLIPSE_DIVIDER§§")
                .trim()

            if (normalized.isBlank()) {
                return@forEachIndexed
            }

            val lines = normalized.lines()
            var cursor = 0

            while (cursor < lines.size) {
                val line = lines[cursor].trim()

                if (line.isBlank()) {
                    cursor++
                    continue
                }

                if (line == "§§ECLIPSE_DIVIDER§§") {
                    androidx.compose.material3.HorizontalDivider(
                        modifier = Modifier.padding(vertical = 4.dp),
                        color = EclipseMuted.copy(alpha = 0.22f)
                    )
                    cursor++
                    continue
                }

                val heading =
                    Regex("""^#{1,6}\s+(.+)$""")
                        .matchEntire(line)

                if (heading != null) {
                    val level =
                        line.takeWhile { it == '#' }.length

                    EclipseMarkdownText(
                        source = heading.groupValues[1].trim(),
                        color = EclipseText,
                        fontSize =
                            when (level) {
                                1 -> 23.sp
                                2 -> 20.sp
                                3 -> 18.sp
                                else -> 16.sp
                            },
                        lineHeight =
                            when (level) {
                                1 -> 29.sp
                                2 -> 26.sp
                                3 -> 24.sp
                                else -> 22.sp
                            },
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(
                            top = if (cursor == 0) 0.dp else 5.dp,
                            bottom = 2.dp
                        )
                    )

                    cursor++
                    continue
                }

                if (line.startsWith("|") && cursor + 1 < lines.size) {
                    val next = lines[cursor + 1].trim()

                    if (next.startsWith("|") &&
                        eclipseIsTableSeparator(next)
                    ) {
                        val tableRows = mutableListOf<List<String>>()

                        tableRows.add(eclipseTableCells(line))
                        cursor += 2

                        while (cursor < lines.size) {
                            val tableLine = lines[cursor].trim()

                            if (!tableLine.startsWith("|") ||
                                tableLine.isBlank()
                            ) {
                                break
                            }

                            tableRows.add(
                                eclipseTableCells(tableLine)
                            )
                            cursor++
                        }

                        EclipseMarkdownTable(tableRows)
                        continue
                    }
                }

                val bullet =
                    Regex("""^[-*+]\s+(.+)$""")
                        .matchEntire(line)

                if (bullet != null) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement =
                            Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = "•",
                            color = EclipsePurple,
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold
                        )

                        EclipseMarkdownText(
                            source = bullet.groupValues[1],
                            color = EclipseText,
                            fontSize = 15.sp,
                            lineHeight = 23.sp,
                            modifier = Modifier.weight(1f)
                        )
                    }

                    cursor++
                    continue
                }

                val numbered =
                    Regex("""^(\d+)\.\s+(.+)$""")
                        .matchEntire(line)

                if (numbered != null) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement =
                            Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = "${numbered.groupValues[1]}.",
                            color = EclipsePurple,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold
                        )

                        EclipseMarkdownText(
                            source = numbered.groupValues[2],
                            color = EclipseText,
                            fontSize = 15.sp,
                            lineHeight = 23.sp,
                            modifier = Modifier.weight(1f)
                        )
                    }

                    cursor++
                    continue
                }

                val paragraphLines = mutableListOf<String>()

                while (cursor < lines.size) {
                    val current = lines[cursor].trim()

                    if (current.isBlank() ||
                        current == "§§ECLIPSE_DIVIDER§§" ||
                        Regex("""^#{1,6}\s+.+$""")
                            .matches(current) ||
                        Regex("""^[-*+]\s+.+$""")
                            .matches(current) ||
                        Regex("""^\d+\.\s+.+$""")
                            .matches(current)
                    ) {
                        break
                    }

                    if (current.startsWith("|") &&
                        cursor + 1 < lines.size &&
                        lines[cursor + 1].trim().startsWith("|") &&
                        eclipseIsTableSeparator(
                            lines[cursor + 1].trim()
                        )
                    ) {
                        break
                    }

                    paragraphLines.add(current)
                    cursor++
                }

                if (paragraphLines.isNotEmpty()) {
                    EclipseMarkdownText(
                        source = paragraphLines.joinToString("\n"),
                        color = EclipseText,
                        fontSize = 15.sp,
                        lineHeight = 23.sp
                    )
                } else {
                    cursor++
                }
            }
        }
    }
}

@Composable
private fun AttachmentPreviewPanelLegacy(
    attachment: AttachmentDraft,
    onClose: () -> Unit
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val isImage = attachment.mimeType.startsWith("image/")
    val isPdf = attachment.mimeType == "application/pdf" ||
        attachment.name.endsWith(".pdf", ignoreCase = true)

    val isText =
        attachment.mimeType.startsWith("text/") ||
            attachment.name.endsWith(".txt", true) ||
            attachment.name.endsWith(".csv", true) ||
            attachment.name.endsWith(".json", true) ||
            attachment.name.endsWith(".xml", true) ||
            attachment.name.endsWith(".html", true) ||
            attachment.name.endsWith(".css", true) ||
            attachment.name.endsWith(".js", true) ||
            attachment.name.endsWith(".kt", true) ||
            attachment.name.endsWith(".java", true) ||
            attachment.name.endsWith(".py", true) ||
            attachment.name.endsWith(".md", true) ||
            attachment.name.endsWith(".log", true) ||
            attachment.name.endsWith(".yaml", true) ||
            attachment.name.endsWith(".yml", true)

    var imageBitmap by remember(attachment.uri) {
        mutableStateOf<Bitmap?>(null)
    }

    var previewText by remember(attachment.uri) {
        mutableStateOf<String?>(null)
    }

    var loading by remember(attachment.uri) {
        mutableStateOf(true)
    }

    LaunchedEffect(attachment.uri) {
        loading = true

        withContext(Dispatchers.IO) {
            try {
                when {
                    isImage -> {
                        context.contentResolver
                            .openInputStream(attachment.uri)
                            ?.use { stream ->
                                imageBitmap =
                                    BitmapFactory.decodeStream(stream)
                            }
                    }

                    isPdf -> {
                        context.contentResolver
                            .openFileDescriptor(
                                attachment.uri,
                                "r"
                            )
                            ?.use { descriptor ->
                                PdfRenderer(descriptor).use { renderer ->
                                    if (renderer.pageCount > 0) {
                                        renderer.openPage(0).use { page ->
                                            val bitmap =
                                                Bitmap.createBitmap(
                                                    page.width,
                                                    page.height,
                                                    Bitmap.Config.ARGB_8888
                                                )

                                            page.render(
                                                bitmap,
                                                null,
                                                null,
                                                PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY
                                            )

                                            imageBitmap = bitmap
                                        }
                                    }
                                }
                            }
                    }

                    isText -> {
                        previewText =
                            context.contentResolver
                                .openInputStream(attachment.uri)
                                ?.bufferedReader()
                                ?.use {
                                    it.readText().take(12000)
                                }
                    }

                    attachment.name.endsWith(".docx", true) -> {
                        previewText =
                            context.contentResolver
                                .openInputStream(attachment.uri)
                                ?.use { input ->
                                    ZipInputStream(input).use { zip ->
                                        var result = ""

                                        while (true) {
                                            val entry = zip.nextEntry
                                                ?: break

                                            if (
                                                entry.name ==
                                                "word/document.xml"
                                            ) {
                                                val xml =
                                                    zip.bufferedReader()
                                                        .readText()

                                                result =
                                                    xml
                                                        .replace(
                                                            Regex("<[^>]+>"),
                                                            " "
                                                        )
                                                        .replace(
                                                            "&amp;",
                                                            "&"
                                                        )
                                                        .replace(
                                                            "&lt;",
                                                            "<"
                                                        )
                                                        .replace(
                                                            "&gt;",
                                                            ">"
                                                        )
                                                        .replace(
                                                            Regex("\\s+"),
                                                            " "
                                                        )
                                                        .trim()
                                                        .take(12000)

                                                break
                                            }
                                        }

                                        result
                                    }
                                }
                    }
                }
            } catch (_: Exception) {
                // Keep the compact metadata fallback below.
            }
        }

        loading = false
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Black.copy(alpha = 0.32f)),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .widthIn(
                    min = 280.dp,
                    max = 360.dp
                )
                .fillMaxWidth(0.90f)
                .heightIn(
                    min = 220.dp,
                    max = 390.dp
                )
                .clip(RoundedCornerShape(20.dp))
                .background(EclipseCard)
                .border(
                    1.dp,
                    EclipseBorder,
                    RoundedCornerShape(20.dp)
                )
                .padding(14.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement =
                    Arrangement.SpaceBetween,
                verticalAlignment =
                    Alignment.CenterVertically
            ) {
                Column(
                    modifier = Modifier.weight(1f)
                ) {
                    Text(
                        text = "Preview",
                        color = EclipseText,
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold
                    )

                    Text(
                        text = attachment.name,
                        color = EclipseMuted,
                        fontSize = 10.sp,
                        maxLines = 1
                    )
                }

                TextButton(
                    onClick = onClose,
                    modifier = Modifier.size(32.dp),
                    contentPadding = PaddingValues(0.dp)
                ) {
                    Text(
                        "×",
                        color = EclipseText,
                        fontSize = 22.sp
                    )
                }
            }

            Spacer(
                modifier = Modifier.height(8.dp)
            )

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .clip(RoundedCornerShape(14.dp))
                    .background(EclipseInput)
                    .padding(8.dp),
                contentAlignment = Alignment.Center
            ) {
                when {
                    loading -> {
                        CircularProgressIndicator(
                            modifier = Modifier.size(26.dp),
                            color = EclipsePurple
                        )
                    }

                    imageBitmap != null -> {
                        Image(
                            bitmap = imageBitmap!!.asImageBitmap(),
                            contentDescription = attachment.name,
                            modifier = Modifier.fillMaxSize(),
                            contentScale = ContentScale.Fit
                        )
                    }

                    !previewText.isNullOrBlank() -> {
                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .verticalScroll(
                                    rememberScrollState()
                                )
                        ) {
                            Text(
                                text = previewText!!,
                                color = EclipseText,
                                fontSize = 11.sp,
                                lineHeight = 16.sp
                            )
                        }
                    }

                    else -> {
                        Column(
                            horizontalAlignment =
                                Alignment.CenterHorizontally
                        ) {
                            Text(
                                text = "□",
                                color = EclipsePink,
                                fontSize = 32.sp
                            )

                            Spacer(
                                modifier = Modifier.height(6.dp)
                            )

                            Text(
                                text = "Preview unavailable",
                                color = EclipseText,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.SemiBold
                            )

                            Text(
                                text =
                                    "${attachment.mimeType}\n${attachment.size} bytes",
                                color = EclipseMuted,
                                fontSize = 10.sp,
                                textAlign = TextAlign.Center
                            )
                        }
                    }
                }
            }
        }
    }
}

private fun eclipseFormatSize(bytes: Long): String =
    when {
        bytes < 1024L -> "$bytes B"
        bytes < 1024L * 1024L -> String.format(java.util.Locale.US, "%.1f KB", bytes / 1024.0)
        else -> String.format(java.util.Locale.US, "%.1f MB", bytes / (1024.0 * 1024.0))
    }

private fun eclipseAttachmentExt(a: AttachmentDraft): String =
    a.name.substringAfterLast('.', "").lowercase()

private fun eclipseIsTextAttachment(a: AttachmentDraft): Boolean {
    val ext = eclipseAttachmentExt(a)
    return a.mimeType.startsWith("text/") ||
        a.mimeType == "application/json" ||
        ext in setOf("txt", "csv", "json", "xml", "html", "css", "js", "kt", "java", "py", "md", "log", "yaml", "yml", "sql")
}

private fun eclipseAttachmentBadge(a: AttachmentDraft): String {
    val ext = eclipseAttachmentExt(a)
    return when {
        a.mimeType.startsWith("image/") -> "IMG"
        a.mimeType == "application/pdf" || ext == "pdf" -> "PDF"
        ext == "docx" -> "DOC"
        ext == "xlsx" -> "XLS"
        ext.isNotBlank() -> ext.uppercase().take(4)
        else -> "FILE"
    }
}

private fun eclipseAttachmentLanguage(a: AttachmentDraft): String {
    val ext = eclipseAttachmentExt(a)
    return when {
        a.mimeType.startsWith("image/") -> "Image"
        a.mimeType == "application/pdf" || ext == "pdf" -> "PDF document"
        ext == "docx" -> "Word document"
        ext == "xlsx" -> "Excel sheet"
        ext == "kt" -> "Kotlin"
        ext == "java" -> "Java"
        ext == "js" -> "JavaScript"
        ext == "json" -> "JSON"
        ext == "html" -> "HTML"
        ext == "css" -> "CSS"
        ext == "py" -> "Python"
        ext == "sql" -> "SQL"
        ext == "md" -> "Markdown"
        ext == "csv" -> "CSV"
        ext == "xml" -> "XML"
        eclipseIsTextAttachment(a) -> "Plain text"
        else -> "File"
    }
}

private fun eclipseTypeColor(ext: String): Color = when (ext.lowercase()) {
    "md", "markdown" -> Color(0xFF2563EB)
    "csv" -> Color(0xFF16A34A)
    "json" -> Color(0xFFD97706)
    "html", "htm" -> Color(0xFFEA580C)
    "py" -> Color(0xFF0891B2)
    "js", "mjs" -> Color(0xFFCA8A04)
    "css" -> Color(0xFF0284C7)
    "xml" -> Color(0xFFBE185D)
    "zip" -> Color(0xFF0F766E)
    "log" -> Color(0xFF64748B)
    else -> Color(0xFF7C3AED)
}

private fun eclipseTypeLabel(ext: String): String = when (ext.lowercase()) {
    "txt", "text" -> "Plain text"
    "md", "markdown" -> "Markdown document"
    "csv" -> "Spreadsheet data"
    "json" -> "JSON data"
    "html", "htm" -> "Web page"
    "py" -> "Python code"
    "js", "mjs" -> "JavaScript code"
    "css" -> "Stylesheet"
    "xml" -> "XML data"
    "zip" -> "Archive"
    "log" -> "Log file"
    else -> "Generated file"
}

@Composable
private fun EclipseGlyph(
    kind: String,
    tint: Color,
    glyphSize: androidx.compose.ui.unit.Dp = 20.dp
) {
    androidx.compose.foundation.Canvas(modifier = Modifier.size(glyphSize)) {
        val w = this.size.width
        val sw = 1.9f.dp.toPx()
        val cap = androidx.compose.ui.graphics.StrokeCap.Round
        val outline = androidx.compose.ui.graphics.drawscope.Stroke(
            width = sw,
            cap = cap,
            join = androidx.compose.ui.graphics.StrokeJoin.Round
        )
        fun pt(x: Float, y: Float) =
            androidx.compose.ui.geometry.Offset(x / 24f * w, y / 24f * w)
        fun seg(x1: Float, y1: Float, x2: Float, y2: Float) {
            drawLine(
                color = tint,
                start = pt(x1, y1),
                end = pt(x2, y2),
                strokeWidth = sw,
                cap = cap
            )
        }
        when (kind) {
            "maximize" -> {
    seg(15f, 3f, 21f, 3f); seg(21f, 3f, 21f, 9f); seg(21f, 3f, 14f, 10f)
    seg(9f, 21f, 3f, 21f); seg(3f, 21f, 3f, 15f); seg(3f, 21f, 10f, 14f)
}
"minimize" -> {
    seg(4f, 14f, 10f, 14f); seg(10f, 14f, 10f, 20f); seg(10f, 14f, 3f, 21f)
    seg(20f, 10f, 14f, 10f); seg(14f, 10f, 14f, 4f); seg(14f, 10f, 21f, 3f)
}
"close" -> {
                seg(6f, 6f, 18f, 18f)
                seg(18f, 6f, 6f, 18f)
            }
            "copy" -> {
                drawRoundRect(
                    color = tint,
                    topLeft = pt(8f, 8f),
                    size = androidx.compose.ui.geometry.Size(12f / 24f * w, 12f / 24f * w),
                    cornerRadius = androidx.compose.ui.geometry.CornerRadius(2.5f / 24f * w),
                    style = outline
                )
                seg(8f, 16f, 4f, 16f); seg(4f, 16f, 4f, 4f)
                seg(4f, 4f, 16f, 4f); seg(16f, 4f, 16f, 8f)
            }
            "check" -> {
                seg(5f, 12.5f, 10f, 17.5f)
                seg(10f, 17.5f, 19f, 7f)
            }
            "share" -> {
                seg(12f, 15f, 12f, 4f)
                seg(8f, 8f, 12f, 4f)
                seg(16f, 8f, 12f, 4f)
                seg(5f, 11f, 5f, 20f)
                seg(5f, 20f, 19f, 20f)
                seg(19f, 20f, 19f, 11f)
            }
            "download" -> {
                seg(12f, 4f, 12f, 15f)
                seg(8f, 11f, 12f, 15f)
                seg(16f, 11f, 12f, 15f)
                seg(5f, 20f, 19f, 20f)
            }
            "wrap" -> {
                seg(4f, 6f, 20f, 6f)
                seg(4f, 12f, 16f, 12f)
                seg(16f, 12f, 16f, 18f)
                seg(13f, 15f, 16f, 18f)
                seg(19f, 15f, 16f, 18f)
                seg(4f, 18f, 10f, 18f)
            }
        }
    }
}

@Composable
private fun EclipseToolbarButton(
    kind: String,
    label: String,
    tint: Color,
    onClick: () -> Unit
) {
    Box(
        modifier = Modifier
            .size(42.dp)
            .clip(RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .semantics { contentDescription = label },
        contentAlignment = Alignment.Center
    ) {
        EclipseGlyph(kind, tint, 21.dp)
    }
}

@Composable
private fun EclipseImageAttachmentTile(
    bitmap: Bitmap,
    onOpen: () -> Unit,
    onRemove: () -> Unit
) {
    Box(
        modifier = Modifier
            .size(80.dp)
            .clip(RoundedCornerShape(16.dp))
            .background(EclipseInput)
            .border(1.dp, EclipseBorder, RoundedCornerShape(16.dp))
            .clickable(onClick = onOpen)
    ) {
        Image(
            bitmap = bitmap.asImageBitmap(),
            contentDescription = null,
            modifier = Modifier
                .fillMaxSize(),
            contentScale = ContentScale.Crop
        )
        Box(
            modifier = Modifier
                .align(Alignment.TopEnd)
                .padding(3.dp)
                .size(20.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(EclipseBackground)
                .clickable(onClick = onRemove)
                .semantics { contentDescription = "Remove attachment" },
            contentAlignment = Alignment.Center
        ) {
            EclipseGlyph("close", EclipseText, 12.dp)
        }
    }
}

@Composable
private fun EclipseSmallFileTile(
    attachment: AttachmentDraft,
    onOpen: () -> Unit,
    onRemove: () -> Unit
) {
    Box(
        modifier = Modifier
            .size(80.dp)
            .clip(RoundedCornerShape(14.dp))
            .background(EclipseInput)
            .border(1.dp, EclipseBorder, RoundedCornerShape(14.dp))
            .clickable(onClick = onOpen)
    ) {
        Column(
            modifier = Modifier.fillMaxSize().padding(horizontal = 6.dp, vertical = 6.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Box(
                modifier = Modifier
                    .size(30.dp)
                    .clip(RoundedCornerShape(9.dp))
                    .background(EclipsePurple.copy(alpha = 0.14f)),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = eclipseAttachmentBadge(attachment),
                    color = EclipsePurple,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold
                )
            }
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = attachment.name,
                color = EclipseText,
                fontSize = 10.sp,
                lineHeight = 12.sp,
                maxLines = 2,
                textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
            )
        }
        Box(
            modifier = Modifier
                .align(Alignment.TopEnd)
                .padding(3.dp)
                .size(20.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(EclipseBackground)
                .clickable(onClick = onRemove)
                .semantics { contentDescription = "Remove attachment" },
            contentAlignment = Alignment.Center
        ) {
            EclipseGlyph("close", EclipseText, 10.dp)
        }
    }
}

@Composable
private fun AttachmentChip(
    attachment: AttachmentDraft,
    onRemove: () -> Unit,
    onOpen: () -> Unit
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val isImage = attachment.mimeType.startsWith("image/")
    var thumbnail by remember(attachment.uri) { mutableStateOf<Bitmap?>(null) }
    var lineCount by remember(attachment.uri) { mutableStateOf<Int?>(null) }

    LaunchedEffect(attachment.uri) {
        if (isImage) {
            thumbnail = withContext(Dispatchers.IO) {
                try {
                    context.contentResolver.openInputStream(attachment.uri)
                        ?.use { BitmapFactory.decodeStream(it) }
                } catch (_: Exception) {
                    null
                }
            }
        } else if (eclipseIsTextAttachment(attachment)) {
            lineCount = withContext(Dispatchers.IO) {
                try {
                    context.contentResolver.openInputStream(attachment.uri)
                        ?.bufferedReader()
                        ?.use { it.readText().take(200_000).lines().size }
                } catch (_: Exception) {
                    null
                }
            }
        }
    }

    val meta = listOfNotNull(
        eclipseFormatSize(attachment.size),
        lineCount?.let { "$it lines" }
    ).joinToString(" · ")

    val imageForTile = thumbnail
    if (isImage && imageForTile != null) {
        EclipseImageAttachmentTile(imageForTile, onOpen, onRemove)
        return
    }
    EclipseSmallFileTile(attachment, onOpen, onRemove)
    return
    Box(modifier = Modifier.width(236.dp)) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(EclipseInput)
                .border(1.dp, EclipseBorder, RoundedCornerShape(16.dp))
                .clickable(onClick = onOpen)
                .padding(start = 10.dp, top = 10.dp, bottom = 10.dp, end = 36.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(46.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(EclipsePurple.copy(alpha = 0.12f)),
                contentAlignment = Alignment.Center
            ) {
                val bmp = thumbnail
                if (bmp != null) {
                    Image(
                        bitmap = bmp.asImageBitmap(),
                        contentDescription = null,
                        modifier = Modifier.fillMaxSize(),
                        contentScale = ContentScale.Crop
                    )
                } else {
                    Text(
                        text = eclipseAttachmentBadge(attachment),
                        color = EclipsePurple,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
            Spacer(modifier = Modifier.width(10.dp))
            Column {
                Text(
                    text = attachment.name,
                    color = EclipseText,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
                )
                Text(
                    text = meta,
                    color = EclipseMuted,
                    fontSize = 11.sp,
                    maxLines = 1
                )
            }
        }
        Box(
            modifier = Modifier
                .align(Alignment.TopEnd)
                .padding(3.dp)
                .size(20.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(EclipseBackground)
                .clickable(onClick = onRemove)
                .semantics { contentDescription = "Remove attachment" },
            contentAlignment = Alignment.Center
        ) {
            EclipseGlyph("close", EclipseText, 12.dp)
        }
    }
}

@Composable
private fun AttachmentPreviewPanel(
    attachment: AttachmentDraft,
    onClose: () -> Unit
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val ext = eclipseAttachmentExt(attachment)
    val isImage = attachment.mimeType.startsWith("image/")
    val isPdf = attachment.mimeType == "application/pdf" || ext == "pdf"
    val isDocx = ext == "docx"
    val isText = eclipseIsTextAttachment(attachment)

    var bitmap by remember(attachment.uri) { mutableStateOf<Bitmap?>(null) }
    var fullText by remember(attachment.uri) { mutableStateOf<String?>(null) }
    var loading by remember(attachment.uri) { mutableStateOf(true) }
    var wrap by remember { mutableStateOf(false) }
    var copied by remember { mutableStateOf(false) }

    LaunchedEffect(copied) {
        if (copied) {
            kotlinx.coroutines.delay(1600)
            copied = false
        }
    }

    LaunchedEffect(attachment.uri) {
        loading = true
        withContext(Dispatchers.IO) {
            try {
                when {
                    isImage -> {
                        context.contentResolver.openInputStream(attachment.uri)
                            ?.use { bitmap = BitmapFactory.decodeStream(it) }
                    }
                    isPdf -> {
                        context.contentResolver.openFileDescriptor(attachment.uri, "r")
                            ?.use { descriptor ->
                                PdfRenderer(descriptor).use { renderer ->
                                    if (renderer.pageCount > 0) {
                                        renderer.openPage(0).use { page ->
                                            val bmp = Bitmap.createBitmap(
                                                page.width * 2,
                                                page.height * 2,
                                                Bitmap.Config.ARGB_8888
                                            )
                                            bmp.eraseColor(android.graphics.Color.WHITE)
                                            page.render(
                                                bmp,
                                                null,
                                                null,
                                                PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY
                                            )
                                            bitmap = bmp
                                        }
                                    }
                                }
                            }
                    }
                    isDocx -> {
                        context.contentResolver.openInputStream(attachment.uri)
                            ?.use { input ->
                                ZipInputStream(input).use { zip ->
                                    var result = ""
                                    while (true) {
                                        val entry = zip.nextEntry ?: break
                                        if (entry.name == "word/document.xml") {
                                            result = zip.bufferedReader().readText()
                                                .replace("</w:p>", "\n")
                                                .replace(Regex("<[^>]+>"), "")
                                                .replace("&amp;", "&")
                                                .replace("&lt;", "<")
                                                .replace("&gt;", ">")
                                                .trim()
                                                .take(200_000)
                                            break
                                        }
                                    }
                                    fullText = result
                                }
                            }
                    }
                    isText -> {
                        fullText = context.contentResolver.openInputStream(attachment.uri)
                            ?.bufferedReader()
                            ?.use { it.readText().take(200_000) }
                    }
                }
            } catch (_: Exception) {
            }
        }
        loading = false
    }

    val text = fullText
    val bmp = bitmap
    val displayCap = 30_000
    val shownLines = remember(text) { text?.take(displayCap)?.lines() ?: emptyList() }
    val totalLines = remember(text) { text?.lines()?.size ?: 0 }
    val truncated = (text?.length ?: 0) > displayCap
    val meta = listOfNotNull(
        eclipseFormatSize(attachment.size),
        if (text != null) "$totalLines lines" else null,
        eclipseAttachmentLanguage(attachment)
    ).joinToString(" · ")

    fun toast(message: String) {
        android.widget.Toast.makeText(context, message, android.widget.Toast.LENGTH_SHORT).show()
    }

    androidx.compose.ui.window.Dialog(
        onDismissRequest = onClose,
        properties = androidx.compose.ui.window.DialogProperties(
            usePlatformDefaultWidth = false
        )
    ) {
        androidx.compose.material3.Surface(
            modifier = Modifier.fillMaxSize(),
            color = EclipseBackground
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .statusBarsPadding()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(62.dp)
                        .padding(horizontal = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    EclipseToolbarButton("close", "Close preview", EclipseText, onClose)
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .padding(horizontal = 6.dp)
                    ) {
                        Text(
                            text = attachment.name,
                            color = EclipseText,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.SemiBold,
                            maxLines = 1,
                            overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
                        )
                        Text(
                            text = meta,
                            color = EclipseMuted,
                            fontSize = 12.sp,
                            maxLines = 1,
                            overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
                        )
                    }
                    if (text != null) {
                        EclipseToolbarButton(
                            kind = if (copied) "check" else "copy",
                            label = if (copied) "Copied" else "Copy all",
                            tint = if (copied) EclipsePurple else EclipseText,
                            onClick = {
                                val manager = context.getSystemService(
                                    android.content.Context.CLIPBOARD_SERVICE
                                ) as android.content.ClipboardManager
                                manager.setPrimaryClip(
                                    android.content.ClipData.newPlainText(attachment.name, text)
                                )
                                copied = true
                            }
                        )
                        EclipseToolbarButton("share", "Share", EclipseText) {
                            try {
                                val intent = android.content.Intent(android.content.Intent.ACTION_SEND).apply {
                                    type = "text/plain"
                                    putExtra(android.content.Intent.EXTRA_TEXT, text)
                                    putExtra(android.content.Intent.EXTRA_SUBJECT, attachment.name)
                                }
                                context.startActivity(
                                    android.content.Intent.createChooser(intent, "Share")
                                )
                            } catch (_: Exception) {
                                toast("Could not share")
                            }
                        }
                        EclipseToolbarButton("download", "Save to Downloads", EclipseText) {
                            val saved = createEclipseTextArtifactMediaStore(
                                context,
                                attachment.name,
                                if (attachment.mimeType.startsWith("text/") || attachment.mimeType == "application/json") attachment.mimeType else "text/plain",
                                text
                            )
                            toast(if (saved != null) "Saved to Downloads/ECLIPSEVEX" else "Could not save file")
                        }
                    }
                }

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(1.dp)
                        .background(EclipseBorder)
                )

                if (text != null) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .background(EclipsePurple.copy(alpha = 0.12f))
                                .padding(horizontal = 9.dp, vertical = 4.dp)
                        ) {
                            Text(
                                text = eclipseAttachmentBadge(attachment),
                                color = EclipsePurple,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                        Spacer(modifier = Modifier.weight(1f))
                        Row(
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .background(
                                    if (wrap) EclipsePurple.copy(alpha = 0.12f) else Color.Transparent
                                )
                                .clickable { wrap = !wrap }
                                .padding(horizontal = 10.dp, vertical = 7.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            EclipseGlyph("wrap", if (wrap) EclipsePurple else EclipseMuted, 18.dp)
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "Wrap lines",
                                color = if (wrap) EclipsePurple else EclipseMuted,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Medium
                            )
                        }
                    }
                }

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f)
                        .padding(start = 12.dp, end = 12.dp, top = 6.dp, bottom = 12.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(EclipseInput),
                    contentAlignment = Alignment.Center
                ) {
                    when {
                        loading -> {
                            CircularProgressIndicator(
                                modifier = Modifier.size(28.dp),
                                color = EclipsePurple
                            )
                        }
                        bmp != null -> {
                            Image(
                                bitmap = bmp.asImageBitmap(),
                                contentDescription = attachment.name,
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(8.dp),
                                contentScale = ContentScale.Fit
                            )
                        }
                        text != null -> {
                            val hScroll = rememberScrollState()
                            androidx.compose.foundation.lazy.LazyColumn(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .then(if (wrap) Modifier else Modifier.horizontalScroll(hScroll)),
                                contentPadding = PaddingValues(vertical = 10.dp)
                            ) {
                                itemsIndexed(shownLines) { index, line ->
                                    Row(modifier = Modifier.padding(end = 12.dp)) {
                                        Text(
                                            text = (index + 1).toString(),
                                            color = EclipseMuted,
                                            fontSize = 12.sp,
                                            lineHeight = 19.sp,
                                            fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace,
                                            textAlign = androidx.compose.ui.text.style.TextAlign.End,
                                            modifier = Modifier
                                                .width(46.dp)
                                                .padding(end = 10.dp)
                                        )
                                        Text(
                                            text = if (line.isEmpty()) " " else line,
                                            color = EclipseText,
                                            fontSize = 12.5.sp,
                                            lineHeight = 19.sp,
                                            fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace,
                                            softWrap = wrap,
                                            modifier = if (wrap) Modifier.weight(1f) else Modifier
                                        )
                                    }
                                }
                                if (truncated) {
                                    item {
                                        Text(
                                            text = "Showing the first $displayCap of ${text.length} characters. Copy, Share and Save use the full text.",
                                            color = EclipseMuted,
                                            fontSize = 12.sp,
                                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)
                                        )
                                    }
                                }
                            }
                        }
                        else -> {
                            Text(
                                text = "No preview available for this file type.",
                                color = EclipseMuted,
                                fontSize = 14.sp
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun AttachmentChipLegacy(
    attachment: AttachmentDraft,
    onRemove: () -> Unit,
    onOpen: () -> Unit
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val isImage = attachment.mimeType.startsWith("image/")
    var thumbnail by remember(attachment.uri) {
        mutableStateOf<Bitmap?>(null)
    }

    LaunchedEffect(attachment.uri) {
        if (isImage) {
            thumbnail = withContext(Dispatchers.IO) {
                try {
                    context.contentResolver
                        .openInputStream(attachment.uri)
                        ?.use { BitmapFactory.decodeStream(it) }
                } catch (_: Exception) {
                    null
                }
            }
        }
    }

    Box(
        modifier = Modifier
            .size(46.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(EclipseCard)
            .clickable(onClick = onOpen)
    ) {
        if (thumbnail != null) {
            Image(
                bitmap = thumbnail!!.asImageBitmap(),
                contentDescription = null,
                modifier = Modifier.fillMaxSize(),
                contentScale = ContentScale.Crop
            )
        } else {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = when {
                        attachment.mimeType == "application/pdf" -> "PDF"
                        attachment.name.endsWith(".docx", true) -> "DOC"
                        attachment.name.endsWith(".xlsx", true) -> "XLS"
                        attachment.mimeType.startsWith("text/") -> "TXT"
                        else -> "FILE"
                    },
                    color = EclipsePink,
                    fontSize = 9.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        }

        Box(
            modifier = Modifier
                .align(Alignment.TopEnd)
            .zIndex(100f)
                .size(17.dp)
                .clip(RoundedCornerShape(9.dp))
                .background(EclipseBackground)
                .clickable(onClick = onRemove),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "×",
                color = EclipseText,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold
            )
        }
    }
}

@Composable
private fun ModelChip(
    text: String,
    selected: Boolean,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(14.dp))
            .background(
                if (selected) Color(0xFF24164B)
                else Color(0xFF15141B)
            )
            .border(
                1.dp,
                if (selected) EclipsePurple else EclipseBorder,
                RoundedCornerShape(14.dp)
            )
            .padding(horizontal = 12.dp, vertical = 13.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            color = if (selected) EclipseText else EclipseMuted,
            fontSize = 12.sp,
            fontWeight = if (selected) FontWeight.Bold else FontWeight.Normal,
            textAlign = TextAlign.Center
        )
    }
}

private data class AuthResult(
    val token: String,
    val expiresAt: String?
)

private fun loginWithEmail(
    email: String,
    password: String
): AuthResult {
    val body = JSONObject()
        .put("email", email)
        .put("password", password)
        .toString()

    return postAuth("/api/auth/login", body)
}

private fun loginWithGoogle(
    idToken: String
): AuthResult {
    val body = JSONObject()
        .put("idToken", idToken)
        .toString()

    return postAuth("/api/auth/google", body)
}

private fun postAuth(
    path: String,
    body: String
): AuthResult {
    val connection =
        URL("$API_BASE_URL$path").openConnection() as HttpURLConnection

    try {
        connection.requestMethod = "POST"
        connection.connectTimeout = 15000
        connection.readTimeout = 20000
        connection.setRequestProperty("Content-Type", "application/json")
        connection.setRequestProperty("Accept", "application/json")
        connection.doOutput = true

        connection.outputStream.use { output ->
            output.write(body.toByteArray(Charsets.UTF_8))
        }

        val responseCode = connection.responseCode

        val stream =
            if (responseCode in 200..299) {
                connection.inputStream
            } else {
                connection.errorStream
            }

        val responseText =
            stream?.bufferedReader()?.use { it.readText() }
                ?: ""

        val json =
            try {
                JSONObject(responseText)
            } catch (e: Exception) {
                JSONObject()
            }

        if (responseCode !in 200..299 || json.optBoolean("success", false).not()) {
            throw Exception(
                json.optString(
                    "error",
                    "Authentication failed"
                )
            )
        }

        val token = json.optString("token")

        if (token.isBlank()) {
            throw Exception("Backend did not return a session token")
        }

        return AuthResult(
            token = token,
            expiresAt = json.optString("expiresAt")
        )
    } finally {
        connection.disconnect()
    }
}


private var eclipseLastPasteError: String = ""
private const val LARGE_PASTE_THRESHOLD = 8_000
private const val MAX_PASTED_ATTACHMENT_CHARS = 100_000

private data class AttachmentDraft(
    val uri: Uri,
    val name: String,
    val mimeType: String,
    val size: Long,
    val isPastedAttachment: Boolean = false
)

private data class EclipseToolResult(
    val tool: String?,
    val success: Boolean,
    val result: String?,
    val path: String? = null,
    val sizeBytes: Long? = null
)

private data class BackendVideo(
    val id: String?,
    val provider: String?,
    val tool: String?,
    val url: String?,
    val sizeBytes: Long?,
    val data: org.json.JSONObject?
)

private data class ChatResult(
    val conversationId: String?,
    val response: String,
    val model: String?,
    val provider: String?,
    val diagnosticStreamedChars: Int = 0,
    val diagnosticDoneChars: Int = 0,
    val diagnosticUsedDoneResponse: Boolean = false,
    val diagnosticEnding: String = "",
    val intent: String? = null,
    val video: BackendVideo? = null,
    val imageData: String? = null,
    val artifactUri: String? = null,
    val artifactName: String? = null,
    val artifactMimeType: String? = null,
    val toolResults: List<EclipseToolResult> = emptyList(),
    val finishReason: String? = null,
    val incompleteResponse: Boolean = false
)

private fun getDisplayName(
    context: Context,
    uri: Uri
): String {
    var name = "attachment"

    context.contentResolver.query(
        uri,
        arrayOf(OpenableColumns.DISPLAY_NAME),
        null,
        null,
        null
    )?.use { cursor ->
        if (cursor.moveToFirst()) {
            val index =
                cursor.getColumnIndex(
                    OpenableColumns.DISPLAY_NAME
                )

            if (index >= 0) {
                name =
                    cursor.getString(index)
                        ?: name
            }
        }
    }

    return name
}

private fun getFileSize(
    context: Context,
    uri: Uri
): Long {
    return try {
        context.contentResolver.query(
            uri,
            arrayOf(OpenableColumns.SIZE),
            null,
            null,
            null
        )?.use { cursor ->
            if (cursor.moveToFirst()) {
                val index =
                    cursor.getColumnIndex(
                        OpenableColumns.SIZE
                    )

                if (index >= 0) {
                    cursor.getLong(index)
                } else {
                    0L
                }
            } else {
                0L
            }
        } ?: 0L
    } catch (_: Exception) {
        0L
    }
}

private fun writeMultipartField(
    output: java.io.OutputStream,
    boundary: String,
    name: String,
    value: String
) {
    output.write(
        "--$boundary\r\n".toByteArray(
            Charsets.UTF_8
        )
    )

    output.write(
        "Content-Disposition: form-data; name=\"$name\"\r\n\r\n"
            .toByteArray(Charsets.UTF_8)
    )

    output.write(
        value.toByteArray(Charsets.UTF_8)
    )

    output.write(
        "\r\n".toByteArray(Charsets.UTF_8)
    )
}

private fun writeMultipartFile(
    context: Context,
    output: java.io.OutputStream,
    boundary: String,
    attachment: AttachmentDraft
) {
    output.write(
        "--$boundary\r\n".toByteArray(
            Charsets.UTF_8
        )
    )

    output.write(
        (
            "Content-Disposition: form-data; " +
            "name=\"files\"; " +
            "filename=\"${attachment.name.replace("\"", "_")}\"\r\n"
        ).toByteArray(Charsets.UTF_8)
    )

    output.write(
        "Content-Type: ${attachment.mimeType}\r\n\r\n"
            .toByteArray(Charsets.UTF_8)
    )

    context.contentResolver
        .openInputStream(attachment.uri)
        ?.use { input ->
            input.copyTo(output)
        }
        ?: throw Exception(
            "Unable to read ${attachment.name}"
        )

    output.write(
        "\r\n".toByteArray(Charsets.UTF_8)
    )
}

private fun downloadBackendVideoArtifact(
    context: Context,
    token: String,
    video: BackendVideo
): Triple<String, String, String> {
    val videoUrl =
        video.url
            ?.takeIf { it.isNotBlank() }
            ?: throw Exception("Generated video URL missing")

    /*
     * The backend video endpoint is authenticated.
     * Never expose the session token in the URL.
     */
    val authenticatedVideoUrl =
        if (
            videoUrl.startsWith("http://") ||
            videoUrl.startsWith("https://")
        ) {
            videoUrl
        } else {
            API_BASE_URL.trimEnd('/') +
                "/" +
                videoUrl.trimStart('/')
        }

    val safeId =
        video.id
            ?.replace(Regex("[^A-Za-z0-9_-]"), "_")
            ?.take(80)
            ?: System.currentTimeMillis().toString()

    val videoDir =
        File(context.cacheDir, "videos").apply {
            mkdirs()
        }

    val videoFile =
        File(
            videoDir,
            "ECLIPSEVEX-$safeId.mp4"
        )

    if (videoFile.exists()) {
        videoFile.delete()
    }

    val downloadConnection =
        URL(authenticatedVideoUrl)
            .openConnection() as HttpURLConnection

    try {
        downloadConnection.requestMethod = "GET"
        downloadConnection.connectTimeout = 20000
        downloadConnection.readTimeout = 120000

        downloadConnection.setRequestProperty(
            "Authorization",
            "Bearer $token"
        )

        downloadConnection.setRequestProperty(
            "Accept",
            "video/mp4"
        )

        val downloadCode =
            downloadConnection.responseCode

        if (downloadCode !in 200..299) {
            throw Exception(
                "Video download failed (HTTP $downloadCode)"
            )
        }

        downloadConnection.inputStream.use { input ->
            videoFile.outputStream().use { output ->
                input.copyTo(output)
                output.flush()
            }
        }
    } finally {
        downloadConnection.disconnect()
    }

    if (
        !videoFile.exists() ||
        videoFile.length() <= 0L
    ) {
        throw Exception("Downloaded video file is empty")
    }

    /*
     * Expose only a temporary content:// URI to the UI.
     * The session token never enters the URI.
     */
    val artifactUri =
        androidx.core.content.FileProvider.getUriForFile(
            context,
            "${context.packageName}.fileprovider",
            videoFile
        )

    return Triple(
        artifactUri.toString(),
        "ECLIPSEVEX-$safeId.mp4",
        "video/mp4"
    )
}


private suspend fun editEclipseImage(
    context: Context,
    token: String,
    imageData: String,
    prompt: String,
    width: Int = 1024,
    height: Int = 1024
): ChatResult = kotlinx.coroutines.withContext(
    kotlinx.coroutines.Dispatchers.IO
) {
    if (prompt.isBlank()) {
        throw Exception("Enter instructions for editing the image.")
    }

    val bitmap = decodeEclipseImage(imageData)
        ?: throw Exception("Unable to read the original image.")

    val imageBytes = try {
        java.io.ByteArrayOutputStream().use { output ->
            val compressed = bitmap.compress(
                android.graphics.Bitmap.CompressFormat.PNG,
                100,
                output
            )
            if (!compressed) {
                throw Exception("Unable to prepare the original image.")
            }
            output.toByteArray()
        }
    } finally {
        bitmap.recycle()
    }

    if (imageBytes.isEmpty() || imageBytes.size > 10 * 1024 * 1024) {
        throw Exception("The image must be smaller than 10 MB after conversion.")
    }

    val boundary = "EclipseVexImageEdit${System.currentTimeMillis()}"
    val connection = URL("$API_BASE_URL/api/images/edit")
        .openConnection() as HttpURLConnection

    try {
        connection.requestMethod = "POST"
        connection.connectTimeout = 20000
        connection.readTimeout = 240000
        connection.doOutput = true
        connection.setRequestProperty("Authorization", "Bearer $token")
        connection.setRequestProperty(
            "Content-Type",
            "multipart/form-data; boundary=$boundary"
        )
        connection.setRequestProperty("Accept", "application/json")

        connection.outputStream.use { output ->
            writeMultipartField(output, boundary, "prompt", prompt)
            writeMultipartField(
                output,
                boundary,
                "model",
                "black-forest-labs/flux.1-kontext-pro"
            )
            writeMultipartField(output, boundary, "width", width.toString())
            writeMultipartField(output, boundary, "height", height.toString())

            output.write("--$boundary\r\n".toByteArray(Charsets.UTF_8))
            output.write(
                "Content-Disposition: form-data; name=\"image\"; filename=\"source.png\"\r\n"
                    .toByteArray(Charsets.UTF_8)
            )
            output.write(
                "Content-Type: image/png\r\n\r\n".toByteArray(Charsets.UTF_8)
            )
            output.write(imageBytes)
            output.write("\r\n".toByteArray(Charsets.UTF_8))
            output.write("--$boundary--\r\n".toByteArray(Charsets.UTF_8))
            output.flush()
        }

        val responseCode = connection.responseCode
        val stream = if (responseCode in 200..299) {
            connection.inputStream
        } else {
            connection.errorStream
        }
        val responseText = stream?.bufferedReader()?.use { it.readText() } ?: ""
        val json = try {
            JSONObject(responseText)
        } catch (_: Exception) {
            JSONObject()
        }

        if (responseCode !in 200..299 || !json.optBoolean("success", false)) {
            throw Exception(
                json.optString("error").takeIf { it.isNotBlank() }
                    ?: "Image editing failed (HTTP $responseCode)."
            )
        }

        val image = json.optJSONObject("image")
            ?: throw Exception("The image-edit response did not contain an image.")

        val imageUrl = image.optString("url").takeIf { it.isNotBlank() }
            ?: throw Exception("The edited image URL is missing.")

        ChatResult(
            conversationId = null,
            response = "",
            model = image.optString("model").takeIf { it.isNotBlank() },
            provider = "pollinations",
            imageData = imageUrl
        )
    } finally {
        connection.disconnect()
    }
}

private fun generateEclipseImage(
    token: String,
    prompt: String,
    width: Int,
    height: Int
): ChatResult {
    val connection =
        URL("$API_BASE_URL/api/images/generate")
            .openConnection() as HttpURLConnection

    try {
        connection.requestMethod = "POST"
        connection.connectTimeout = 20000
        connection.readTimeout = 180000

        connection.setRequestProperty(
            "Authorization",
            "Bearer $token"
        )
        connection.setRequestProperty(
            "Content-Type",
            "application/json"
        )
        connection.setRequestProperty(
            "Accept",
            "application/json"
        )

        connection.doOutput = true

        val body = JSONObject().apply {
            put("prompt", prompt)
            put("model", "flux")
            put("width", width)
            put("height", height)
        }.toString()

        connection.outputStream.use { output ->
            output.write(body.toByteArray(Charsets.UTF_8))
            output.flush()
        }

        val responseCode = connection.responseCode

        val stream =
            if (responseCode in 200..299) {
                connection.inputStream
            } else {
                connection.errorStream
            }

        val responseText =
            stream?.bufferedReader()?.use { it.readText() } ?: ""

        val json =
            try {
                JSONObject(responseText)
            } catch (_: Exception) {
                JSONObject()
            }

        if (
            responseCode !in 200..299 ||
            !json.optBoolean("success", false)
        ) {
            throw Exception(
                json.optString(
                    "error",
                    "Image generation failed"
                )
            )
        }

        val image =
            json.optJSONObject("image")
                ?: throw Exception(
                    "Image response missing"
                )

        val imageData =
            image.optString("url")
                .takeIf { it.isNotBlank() }
                ?: throw Exception(
                    "Generated image data missing"
                )

        return ChatResult(
            conversationId = null,
            response = "",
            model = image.optString("model")
                .takeIf { it.isNotBlank() },
            provider = "pollinations",
            imageData = imageData
        )
    } finally {
        connection.disconnect()
    }
}



private suspend fun runProjectAgent(
    token: String,
    projectId: String,
    task: String,
    onEvent: suspend (JSONObject) -> Unit
) {
    val connection =
        URL("$API_BASE_URL/api/agent/run")
            .openConnection() as HttpURLConnection

    try {
        connection.requestMethod = "POST"
        connection.doOutput = true
        connection.connectTimeout = 15_000
        connection.readTimeout = 900_000
        connection.setRequestProperty(
            "Authorization",
            "Bearer $token"
        )
        connection.setRequestProperty(
            "Content-Type",
            "application/json"
        )
        connection.setRequestProperty(
            "Accept",
            "text/event-stream"
        )
        connection.setRequestProperty(
            "Cache-Control",
            "no-cache"
        )

        val payload = JSONObject().apply {
            put("projectId", projectId)
            put("task", task)
            put("buildCommand", "auto")
        }

        connection.outputStream.bufferedWriter().use { writer ->
            writer.write(payload.toString())
            writer.flush()
        }

        val responseCode = connection.responseCode

        if (responseCode !in 200..299) {
            val errorBody =
                runCatching {
                    connection.errorStream
                        ?.bufferedReader()
                        ?.use { it.readText() }
                }.getOrNull()

            throw IllegalStateException(
                "Project Agent HTTP $responseCode" +
                    if (!errorBody.isNullOrBlank()) {
                        ": $errorBody"
                    } else {
                        ""
                    }
            )
        }

        val reader =
            connection.inputStream.bufferedReader()

        var dataBuffer = StringBuilder()

        while (true) {
            val line = reader.readLine() ?: break

            when {
                line.startsWith("data:") -> {
                    val data =
                        line.removePrefix("data:")
                            .trimStart()

                    if (data.isNotEmpty()) {
                        dataBuffer.append(data)
                    }
                }

                line.isBlank() -> {
                    if (dataBuffer.isNotEmpty()) {
                        val raw = dataBuffer.toString()
                        dataBuffer = StringBuilder()

                        runCatching {
                            JSONObject(raw)
                        }.getOrNull()?.let { event ->
                            onEvent(event)
                        }
                    }
                }
            }
        }

        if (dataBuffer.isNotEmpty()) {
            runCatching {
                JSONObject(dataBuffer.toString())
            }.getOrNull()?.let { event ->
                onEvent(event)
            }
        }

        reader.close()
    } finally {
        connection.disconnect()
    }
}

private suspend fun sendChatMessageStream(
    token: String,
    message: String,
    model: String = "ECLIPSEVEX Auto",
    provider: String = "openjarvis",
    conversationId: String? = null,
    projectId: String? = null,
    context: Context,
    attachments: List<AttachmentDraft> = emptyList(),
    onEvent: suspend (JSONObject) -> Unit
): ChatResult {

    val connection =
        URL("$API_BASE_URL/api/chat/stream")
            .openConnection() as HttpURLConnection

    val boundary =
        "----ECLIPSEVEXStreamBoundary${System.currentTimeMillis()}"

    try {
        connection.requestMethod = "POST"
        connection.connectTimeout = 20000
        /*
         * Video generation is routed through the backend/OpenMontage
         * pipeline and may take several minutes before the SSE done event.
         */
        connection.readTimeout = 900000

        connection.setRequestProperty(
            "Authorization",
            "Bearer $token"
        )

        connection.setRequestProperty(
            "Content-Type",
            "multipart/form-data; boundary=$boundary"
        )

        connection.setRequestProperty(
            "Accept",
            "text/event-stream"
        )

        connection.setRequestProperty(
            "Cache-Control",
            "no-cache"
        )

        connection.doOutput = true

        connection.outputStream.use { output ->

            writeMultipartField(
                output,
                boundary,
                "message",
                message
            )

            writeMultipartField(
                output,
                boundary,
                "model",
                model
            )

            /*
             * /api/chat/stream supports OpenJarvis explicitly.
             *
             * This is important because ECLIPSEVEX Auto normally
             * resolves to FreeLLMAPI in the non-streaming route.
             */
            writeMultipartField(
                output,
                boundary,
                "provider",
                provider
            )

            if (!conversationId.isNullOrBlank()) {
                writeMultipartField(
                    output,
                    boundary,
                    "conversationId",
                    conversationId
                )
            }

            if (!projectId.isNullOrBlank()) {
                writeMultipartField(
                    output,
                    boundary,
                    "projectId",
                    projectId
                )
            }

            attachments.forEach { attachment ->
                writeMultipartFile(
                    context,
                    output,
                    boundary,
                    attachment
                )
            }

            output.write(
                "--$boundary--\r\n".toByteArray(
                    Charsets.UTF_8
                )
            )

            output.flush()
        }

        val responseCode =
            connection.responseCode

        if (responseCode !in 200..299) {
            val errorText =
                connection.errorStream
                    ?.bufferedReader()
                    ?.use { it.readText() }
                    ?: ""

            val errorJson =
                try {
                    JSONObject(errorText)
                } catch (_: Exception) {
                    JSONObject()
                }

            throw Exception(
                errorJson.optString(
                    "error",
                    "AI streaming provider failed ($responseCode)"
                )
            )
        }

        var finalConversationId: String? = conversationId
        var finalModel: String? = model
        var finalProvider: String? = "openjarvis"
        var finalIntent: String? = null
        var finalVideo: BackendVideo? = null
        var finalFinishReason: String? = null
        var finalIncompleteResponse = false
        var receivedDoneEvent = false
        var assistantText = ""
        var finalResponseFromDone: String? = null
        val toolResults = mutableListOf<EclipseToolResult>()

        connection.inputStream
            .bufferedReader()
            .useLines { lines ->

                var dataBuffer =
                    StringBuilder()

                suspend fun processEvent() {
                    val raw =
                        dataBuffer
                            .toString()
                            .trim()

                    dataBuffer =
                        StringBuilder()

                    if (raw.isBlank()) {
                        return
                    }

                    val json =
                        try {
                            JSONObject(raw)
                        } catch (_: Exception) {
                            return
                        }

                    when (
                        json.optString("type")
                    ) {
                        "start" -> {
                            finalConversationId =
                                json.optString(
                                    "conversationId"
                                ).takeIf {
                                    it.isNotBlank()
                                } ?: finalConversationId

                            finalModel =
                                json.optString(
                                    "model"
                                ).takeIf {
                                    it.isNotBlank()
                                } ?: finalModel

                            finalProvider =
                                json.optString(
                                    "provider"
                                ).takeIf {
                                    it.isNotBlank()
                                } ?: finalProvider

                            onEvent(json)
                        }

                        "content" -> {
                            assistantText +=
                                json.optString(
                                    "content"
                                )

                            onEvent(json)
                        }

                        "done" -> {
                            receivedDoneEvent = true

                            // Prefer the server's authoritative final response
                            // over accumulated chunks when it supplies one.
                            finalResponseFromDone = json.optString("response")
                                .takeIf { it.isNotBlank() }

                            android.util.Log.i(
                                "ECLIPSEVEX_STREAM",
                                "Done event: streamedChars=${assistantText.length}, " +
                                    "finalResponseChars=${finalResponseFromDone?.length ?: 0}"
                            )

                            finalFinishReason = json.optString(
                                "finishReason"
                            ).takeIf { it.isNotBlank() }
                            finalIncompleteResponse =
                                json.optBoolean("incompleteResponse", false) ||
                                finalFinishReason == "length"
                            finalConversationId =
                                json.optString(
                                    "conversationId"
                                ).takeIf {
                                    it.isNotBlank()
                                } ?: finalConversationId

                            finalModel =
                                json.optString(
                                    "model"
                                ).takeIf {
                                    it.isNotBlank()
                                } ?: finalModel

                            finalProvider =
                                json.optString(
                                    "provider"
                                ).takeIf {
                                    it.isNotBlank()
                                } ?: finalProvider

                            finalIntent =
                                json.optString(
                                    "intent"
                                ).takeIf {
                                    it.isNotBlank()
                                } ?: finalIntent

                            val videoJson =
                                json.optJSONObject("video")

                            if (videoJson != null) {
                                finalVideo = BackendVideo(
                                    id = videoJson.optString("id")
                                        .takeIf { it.isNotBlank() },
                                    provider = videoJson.optString("provider")
                                        .takeIf { it.isNotBlank() },
                                    tool = videoJson.optString("tool")
                                        .takeIf { it.isNotBlank() },
                                    url = videoJson.optString("url")
                                        .takeIf { it.isNotBlank() },
                                    sizeBytes =
                                        if (videoJson.has("sizeBytes")) {
                                            videoJson.optLong("sizeBytes")
                                        } else {
                                            null
                                        },
                                    data = videoJson.optJSONObject("data")
                                )
                            }

                            onEvent(json)
                        }

                        "error" -> {
                            onEvent(json)

                            throw Exception(
                                json.optString(
                                    "error",
                                    "AI streaming provider failed"
                                )
                            )
                        }

                        else -> {
                            /*
                             * Capture real OpenJarvis tool results before
                             * forwarding the event to the workflow UI.
                             *
                             * file_write returns:
                             * metadata.path
                             * metadata.size_bytes
                             */
                            if (json.optString("type") == "file") { // ECLIPSE_FILE_EVENT
                                    val abs = json.optString("absolutePath").takeIf { it.isNotBlank() }
                                    if (abs != null) {
                                        toolResults.add(
                                            EclipseToolResult(
                                                tool = "file_write",
                                                success = true,
                                                result = null,
                                                path = abs,
                                                sizeBytes = json.optLong("size")
                                            )
                                        )
                                    }
                                }
                                if (json.optString("type") == "tool_result") {
                                val metadata =
                                    json.optJSONObject("metadata")
                                android.util.Log.i(
                                    "ECLIPSEVEX_ARTIFACT",
                                    "SSE tool_result: tool=${json.optString("tool")}, " +
                                        "success=${json.optBoolean("success", true)}, " +
                                        "hasMetadataPath=${metadata?.optString("path").orEmpty().isNotBlank()}"
                                )

                                toolResults.add(
                                    EclipseToolResult(
                                        tool =
                                            json.optString("tool")
                                                .takeIf { it.isNotBlank() },
                                        success =
                                            if (json.has("success")) {
                                                json.optBoolean("success")
                                            } else {
                                                true
                                            },
                                        result =
                                            json.optString("result")
                                                .takeIf { it.isNotBlank() },
                                        path =
                                            metadata
                                                ?.optString("path")
                                                ?.takeIf { it.isNotBlank() },
                                        sizeBytes =
                                            if (
                                                metadata != null &&
                                                metadata.has("size_bytes")
                                            ) {
                                                metadata.optLong(
                                                    "size_bytes"
                                                )
                                            } else {
                                                null
                                            }
                                    )
                                )
                            }

                            /*
                             * Forward the original event unchanged so
                             * the existing workflow UI continues to work.
                             */
                            onEvent(json)
                        }
                    }
                }

                lines.forEach { line ->

                    if (line.startsWith("data:")) {
                        dataBuffer.append(
                            line.removePrefix("data:")
                                .trim()
                        )
                    } else if (line.isBlank()) {
                        /*
                         * Node currently sends one JSON object per
                         * SSE data block:
                         *
                         * data: {...}
                         *
                         * followed by a blank line.
                         */
                        kotlinx.coroutines.runBlocking {
                            processEvent()
                        }
                    }
                }

                /*
                 * Handle a final event even if the connection closes
                 * without another blank line.
                 */
                if (dataBuffer.isNotEmpty()) {
                    kotlinx.coroutines.runBlocking {
                        processEvent()
                    }
                }
            }

        if (!receivedDoneEvent) {
            finalIncompleteResponse = true
            android.util.Log.w(
                "ECLIPSEVEX_STREAM",
                "Stream ended without done event; chars=${assistantText.length}, " +
                    "finishReason=${finalFinishReason ?: "unknown"}"
            )
        } else {
            android.util.Log.i(
                "ECLIPSEVEX_STREAM",
                "Stream completed; chars=${assistantText.length}, " +
                    "finishReason=${finalFinishReason ?: "unknown"}, " +
                    "incomplete=$finalIncompleteResponse"
            )
        }

        val finalResponse = finalResponseFromDone ?: assistantText

        fun responseEnding(value: String): String {
            return value.takeLast(100)
                .replace("\\n", " ")
                .replace("\\r", " ")
                .replace(Regex("\\s+"), " ")
        }

        android.util.Log.i(
            "ECLIPSEVEX_STREAM",
            "Response diagnostics: streamedChars=${assistantText.length}, " +
                "doneChars=${finalResponseFromDone?.length ?: 0}, " +
                "selectedChars=${finalResponse.length}, " +
                "usedDoneResponse=${finalResponseFromDone != null}, " +
                "finishReason=${finalFinishReason ?: "unknown"}, " +
                "incomplete=$finalIncompleteResponse, " +
                "selectedEnding=${responseEnding(finalResponse)}"
        )

        return ChatResult(
            conversationId = finalConversationId,
            response = finalResponse,
            model = finalModel,
            provider = finalProvider,
            intent = finalIntent,
            video = finalVideo,
            toolResults = toolResults.toList(),
            finishReason = finalFinishReason,
            incompleteResponse = finalIncompleteResponse,
            diagnosticStreamedChars = assistantText.length,
            diagnosticDoneChars = finalResponseFromDone?.length ?: 0,
            diagnosticUsedDoneResponse = finalResponseFromDone != null,
            diagnosticEnding = responseEnding(finalResponse)
        )

    } finally {
        connection.disconnect()
    }
}

private fun sendChatMessage(
    token: String,
    message: String,
    model: String = "ECLIPSEVEX Auto",
    provider: String = "openjarvis",
    conversationId: String? = null,
    context: Context,
    attachments: List<AttachmentDraft> = emptyList()
): ChatResult {

    val connection =
        URL("$API_BASE_URL/api/chat")
            .openConnection() as HttpURLConnection

    val boundary =
        "----ECLIPSEVEXBoundary${System.currentTimeMillis()}"

    try {
        connection.requestMethod = "POST"
        connection.connectTimeout = 20000
        connection.readTimeout = 120000

        connection.setRequestProperty(
            "Authorization",
            "Bearer $token"
        )

        connection.setRequestProperty(
            "Content-Type",
            "multipart/form-data; boundary=$boundary"
        )

        connection.setRequestProperty(
            "Accept",
            "application/json"
        )

        connection.doOutput = true

        connection.outputStream.use { output ->

            writeMultipartField(
                output,
                boundary,
                "message",
                message
            )

            writeMultipartField(
                output,
                boundary,
                "model",
                model
            )

            writeMultipartField(
                output,
                boundary,
                "provider",
                provider
            )

            if (!conversationId.isNullOrBlank()) {
                writeMultipartField(
                    output,
                    boundary,
                    "conversationId",
                    conversationId
                )
            }

            attachments.forEach { attachment ->
                writeMultipartFile(
                    context,
                    output,
                    boundary,
                    attachment
                )
            }

            output.write(
                "--$boundary--\r\n".toByteArray(
                    Charsets.UTF_8
                )
            )

            output.flush()
        }

        val responseCode =
            connection.responseCode

        val stream =
            if (responseCode in 200..299) {
                connection.inputStream
            } else {
                connection.errorStream
            }

        val responseText =
            stream
                ?.bufferedReader()
                ?.use { it.readText() }
                ?: ""

        val json =
            try {
                JSONObject(responseText)
            } catch (_: Exception) {
                JSONObject()
            }

        if (
            responseCode !in 200..299 ||
            !json.optBoolean(
                "success",
                false
            )
        ) {
            throw Exception(
                json.optString(
                    "error",
                    "AI provider failed"
                )
            )
        }

        return ChatResult(
            conversationId =
                json.optString(
                    "conversationId"
                ).takeIf {
                    it.isNotBlank()
                },

            response =
                json.optString(
                    "response"
                ),

            model =
                json.optString(
                    "model"
                ).takeIf {
                    it.isNotBlank()
                },

            provider =
                json.optString(
                    "provider"
                ).takeIf {
                    it.isNotBlank()
                }
        )

    } finally {
        connection.disconnect()
    }
}

private suspend fun getGoogleIdToken(
    context: Context,
    credentialManager: CredentialManager
): String {
    val googleSignInOption =
        GetSignInWithGoogleOption.Builder(
            serverClientId = context.getString(R.string.google_web_client_id)
        )
            .build()

    val request =
        GetCredentialRequest.Builder()
            .addCredentialOption(googleSignInOption)
            .build()

    val result = credentialManager.getCredential(
        context = context,
        request = request
    )

    val credential = result.credential

    if (
        credential is CustomCredential &&
        credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
    ) {
        return GoogleIdTokenCredential
            .createFrom(credential.data)
            .idToken
    }

    throw Exception("Google ID token was not returned")
}

private fun saveSession(
    context: Context,
    token: String
) {
    context.getSharedPreferences(
        "eclipsevex_session",
        Context.MODE_PRIVATE
    )
        .edit()
        .putString("token", token)
        .apply()
}

private fun loadSession(
    context: Context
): String? {
    return context.getSharedPreferences(
        "eclipsevex_session",
        Context.MODE_PRIVATE
    )
        .getString("token", null)
}

private fun clearSession(
    context: Context
) {
    context.getSharedPreferences(
        "eclipsevex_session",
        Context.MODE_PRIVATE
    )
        .edit()
        .clear()
        .apply()
}


private data class WorkspaceBrowserEntry(
    val name: String,
    val path: String,
    val type: String,
    val size: Long = 0L
)

@Composable
private fun WorkspaceFilesPanel(
    token: String?,
    projectId: String?
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var source by remember { mutableStateOf("picoclaw") }
    var currentPath by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var previewPath by remember { mutableStateOf<String?>(null) }
    var previewContent by remember { mutableStateOf<String?>(null) }
    var editorContent by remember { mutableStateOf("") }
    var saving by remember { mutableStateOf(false) }
    var busyPath by remember { mutableStateOf<String?>(null) }
    val entries = remember { mutableStateListOf<WorkspaceBrowserEntry>() }

    fun loadDirectory(path: String = currentPath) {
        scope.launch {
            loading = true
            error = null
            previewPath = null
            previewContent = null
            try {
                val result = withContext(Dispatchers.IO) {
                    val encoded = java.net.URLEncoder.encode(path, "UTF-8")
                    val route = if (source == "picoclaw") {
                        "/api/picoclaw/files?path=$encoded"
                    } else {
                        val id = projectId
                            ?: throw Exception("Select a project first.")
                        "/api/projects/$id/files?path=$encoded"
                    }
                    authorizedGet(token, route)
                }

                val array = result.optJSONArray("files")
                    ?: throw Exception("The server returned no file list.")
                val found = ArrayList<WorkspaceBrowserEntry>()

                for (i in 0 until array.length()) {
                    val item = array.optJSONObject(i) ?: continue
                    val name = item.optString("name")
                    val type = item.optString("type", "file")
                    val filePath = item.optString("path", name)
                    if (name.isNotBlank() && filePath.isNotBlank()) {
                        found.add(
                            WorkspaceBrowserEntry(
                                name = name,
                                path = filePath,
                                type = type,
                                size = item.optLong("size", 0L)
                            )
                        )
                    }
                }

                found.sortWith(
                    compareBy<WorkspaceBrowserEntry> {
                        if (it.type == "directory") 0 else 1
                    }.thenBy { it.name.lowercase() }
                )
                entries.clear()
                entries.addAll(found)
                currentPath = path
            } catch (e: Exception) {
                error = e.message ?: "Unable to load workspace files."
            } finally {
                loading = false
            }
        }
    }

    fun openFile(entry: WorkspaceBrowserEntry) {
        if (entry.type == "directory") {
            loadDirectory(entry.path)
            return
        }

        scope.launch {
            busyPath = entry.path
            error = null
            try {
                val encoded = java.net.URLEncoder.encode(entry.path, "UTF-8")
                val result = withContext(Dispatchers.IO) {
                    val route = if (source == "picoclaw") {
                        "/api/picoclaw/file?path=$encoded"
                    } else {
                        val id = projectId
                            ?: throw Exception("Select a project first.")
                        "/api/projects/$id/file?path=$encoded"
                    }
                    authorizedGet(token, route)
                }
                previewPath = entry.path
                previewContent = result.optString("content", "")
                editorContent = result.optString("content", "")
            } catch (e: Exception) {
                error = e.message ?: "Unable to preview this file."
                previewPath = null
                previewContent = null
            } finally {
                busyPath = null
            }
        }
    }

    fun downloadFile(entry: WorkspaceBrowserEntry) {
        if (source != "picoclaw") {
            error = "Direct downloads are currently available for PicoClaw files. ECLIPSEVEX files can be previewed as text."
            return
        }

        scope.launch {
            busyPath = entry.path
            error = null
            try {
                val saved = withContext(Dispatchers.IO) {
                    if (token.isNullOrBlank()) {
                        throw Exception("Session expired. Please sign in again.")
                    }

                    val encoded = java.net.URLEncoder.encode(entry.path, "UTF-8")
                    val connection = URL(
                        "$API_BASE_URL/api/picoclaw/file/download?path=$encoded"
                    ).openConnection() as HttpURLConnection

                    try {
                        connection.requestMethod = "GET"
                        connection.connectTimeout = 15000
                        connection.readTimeout = 60000
                        connection.setRequestProperty("Authorization", "Bearer $token")

                        val code = connection.responseCode
                        if (code !in 200..299) {
                            val message = connection.errorStream
                                ?.bufferedReader()
                                ?.use { it.readText() }
                                .orEmpty()
                            throw Exception(
                                if (message.isBlank()) {
                                    "Download failed (HTTP $code)."
                                } else {
                                    try {
                                        JSONObject(message).optString(
                                            "error",
                                            "Download failed (HTTP $code)."
                                        )
                                    } catch (_: Exception) {
                                        "Download failed (HTTP $code)."
                                    }
                                }
                            )
                        }

                        val fileName = entry.name
                            .replace(Regex("[\\\\/\\r\\n]"), "_")
                            .ifBlank { "workspace-file" }

                        val resolver = context.contentResolver
                        val values = android.content.ContentValues().apply {
                            put(android.provider.MediaStore.Downloads.DISPLAY_NAME, fileName)
                            put(android.provider.MediaStore.Downloads.MIME_TYPE, "application/octet-stream")
                            put(
                                android.provider.MediaStore.Downloads.RELATIVE_PATH,
                                android.os.Environment.DIRECTORY_DOWNLOADS + "/ECLIPSEVEX"
                            )
                            put(android.provider.MediaStore.Downloads.IS_PENDING, 1)
                        }

                        val uri = resolver.insert(
                            android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                            values
                        ) ?: throw Exception("Could not create a Downloads file.")

                        try {
                            resolver.openOutputStream(uri, "w")?.use { output ->
                                connection.inputStream.use { input ->
                                    val buffer = ByteArray(8192)
                                    var total = 0L
                                    while (true) {
                                        val count = input.read(buffer)
                                        if (count < 0) break
                                        total += count
                                        if (total > 50L * 1024L * 1024L) {
                                            throw Exception("Download exceeds the 50 MB limit.")
                                        }
                                        output.write(buffer, 0, count)
                                    }
                                }
                            } ?: throw Exception("Could not write the downloaded file.")

                            val completed = android.content.ContentValues().apply {
                                put(android.provider.MediaStore.Downloads.IS_PENDING, 0)
                            }
                            resolver.update(uri, completed, null, null)
                        } catch (e: Exception) {
                            resolver.delete(uri, null, null)
                            throw e
                        }
                        fileName
                    } finally {
                        connection.disconnect()
                    }
                }

                Toast.makeText(
                    context,
                    "Saved to Downloads/ECLIPSEVEX/$saved",
                    Toast.LENGTH_LONG
                ).show()
            } catch (e: Exception) {
                error = e.message ?: "Unable to download file."
            } finally {
                busyPath = null
            }
        }
    }

    LaunchedEffect(source, projectId) {
        currentPath = ""
        previewPath = null
        previewContent = null
        loadDirectory("")
    }

    PanelSubtitle("Browse your authenticated workspaces")

    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Button(
            onClick = {
                if (source != "picoclaw") source = "picoclaw"
            },
            enabled = !loading,
            modifier = Modifier.weight(1f)
        ) {
            Text("PicoClaw")
        }
        Button(
            onClick = {
                if (source != "eclipsevex") source = "eclipsevex"
            },
            enabled = !loading,
            modifier = Modifier.weight(1f)
        ) {
            Text("ECLIPSEVEX")
        }
        TextButton(
            onClick = { loadDirectory() },
            enabled = !loading
        ) {
            Text("Refresh")
        }
    }

    Text(
        text = "Workspace: ${if (source == "picoclaw") "PicoClaw" else "ECLIPSEVEX"}",
        color = EclipseMuted,
        fontSize = 12.sp
    )
    Text(
        text = "/${currentPath.trim('/')}",
        color = EclipseText,
        fontSize = 13.sp,
        modifier = Modifier.fillMaxWidth()
    )

    if (currentPath.isNotBlank()) {
        TextButton(
            onClick = {
                val parent = currentPath.trimEnd('/')
                    .substringBeforeLast('/', "")
                loadDirectory(parent)
            },
            enabled = !loading
        ) {
            Text("↑ Parent folder")
        }
    }

    error?.let {
        Text(
            text = it,
            color = EclipsePink,
            fontSize = 13.sp,
            modifier = Modifier.padding(vertical = 6.dp)
        )
    }

    if (loading) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(16.dp),
            horizontalArrangement = Arrangement.Center
        ) {
            CircularProgressIndicator()
        }
    } else if (entries.isEmpty()) {
        EmptyPanelState(icon = "□", text = "This folder is empty.")
    } else {
        LazyColumn(
            modifier = Modifier.heightIn(max = 300.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            items(entries, key = { it.path }) { entry ->
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(EclipseCard, RoundedCornerShape(12.dp))
                        .clickable(enabled = busyPath == null) {
                            openFile(entry)
                        }
                        .padding(12.dp)
                ) {
                    Text(
                        text = (if (entry.type == "directory") "📁  " else "📄  ") + entry.name,
                        color = EclipseText,
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 14.sp
                    )
                    Text(
                        text = if (entry.type == "directory") {
                            "Folder"
                        } else if (entry.size > 0L) {
                            "${entry.size} bytes"
                        } else {
                            "File · tap to preview"
                        },
                        color = EclipseMuted,
                        fontSize = 11.sp
                    )

                    if (entry.type != "directory" && source == "picoclaw") {
                        TextButton(
                            onClick = { downloadFile(entry) },
                            enabled = busyPath == null
                        ) {
                            Text(
                                if (busyPath == entry.path) "Working…" else "Download"
                            )
                        }
                    }
                }
            }
        }
    }

    if (busyPath != null) {
        Text(
            text = "Working with ${busyPath!!.substringAfterLast('/') }…",
            color = EclipseMuted,
            fontSize = 12.sp
        )
    }

    if (previewPath != null) {
        Spacer(Modifier.height(12.dp))
        Text(
            text = "Preview: ${previewPath!!.substringAfterLast('/')}",
            color = EclipsePink,
            fontWeight = FontWeight.Bold,
            fontSize = 14.sp
        )
        TextButton(
            onClick = {
                previewPath = null
                previewContent = null
            }
        ) {
            Text("Close preview")
        }
        if (source == "picoclaw") {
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
    }
}


private val ECLIPSE_FILE_VIEWER_TEMPLATE = """<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{--bg:#f6f7fb;--card:#fff;--tx:#1a1c23;--mu:#6b7280;--bd:#e5e7eb;--ac:#5b3fd0;--ac2:#efeaff}
@media(prefers-color-scheme:dark){:root{--bg:#0f1117;--card:#181b24;--tx:#e8eaf0;--mu:#9aa1b2;--bd:#2a2e3a;--ac:#a99bff;--ac2:#262046}}
*{box-sizing:border-box}body{margin:0;padding:14px;background:var(--bg);color:var(--tx);font:15px/1.65 system-ui,sans-serif}
.card{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:16px;overflow:auto}
h1{font-size:22px;margin:0 0 6px}h2{font-size:18px;margin:18px 0 6px}h3{font-size:16px;margin:14px 0 4px}
code,pre,.mono{font-family:ui-monospace,Menlo,monospace;font-size:13px}
pre{margin:0;white-space:pre-wrap;word-break:break-word}
table{border-collapse:collapse;width:100%;font-size:14px}
th{position:sticky;top:0;background:var(--ac2);color:var(--ac);text-align:left;padding:9px 10px;cursor:pointer;white-space:nowrap}
td{padding:8px 10px;border-top:1px solid var(--bd)}tr:nth-child(even) td{background:rgba(127,127,127,.06)}
blockquote{margin:8px 0;padding:2px 12px;border-left:3px solid var(--ac);color:var(--mu)}
hr{border:0;border-top:1px solid var(--bd);margin:12px 0}
.ln{display:flex}.ln i{width:34px;flex:none;text-align:right;padding-right:10px;color:var(--mu);font-style:normal}
.k{color:#c2410c}.s{color:#15803d}.c{color:var(--mu)}.n{color:#1d4ed8}
details{margin-left:14px}summary{cursor:pointer;margin-left:-14px}
.meta{color:var(--mu);font-size:12px;margin-top:8px}
.tabs{display:flex;gap:8px;margin-bottom:10px}.tabs button{border:1px solid var(--bd);background:var(--card);color:var(--tx);padding:6px 14px;border-radius:999px;font-size:13px}.tabs .on{background:var(--ac2);color:var(--ac);border-color:var(--ac)}
iframe{width:100%;height:70vh;border:1px solid var(--bd);border-radius:10px;background:#fff}
</style></head><body><div id="r"></div>
<script>
var D=__DATA__,E="__EXT__",R=document.getElementById("r");
function esc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
function txt(){var h="";D.split("\n").forEach(function(l,i){var t=l.trim();
if(!t){h+="<div style='height:8px'></div>";return}
if(/^[=\-_*]{3,}$/.test(t)){h+="<hr>";return}
if(i==0){h+="<h1>"+esc(t)+"</h1>";return}
if(/^[A-Z0-9 &:\/()-]{3,40}$/.test(t)&&/[A-Z]/.test(t)){h+="<h2>"+esc(t)+"</h2>";return}
if(/^[-*]\s/.test(t)){h+="<div style='padding-left:16px;text-indent:-12px'>&bull; "+esc(t.slice(2))+"</div>";return}
h+="<div>"+esc(l)+"</div>"});return h}
function inl(t){return esc(t).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/\*([^*]+)\*/g,"<i>$1</i>").replace(/`([^`]+)`/g,"<code>$1</code>")}
function md(){var L=D.split("\n"),h="",i=0,list=false,m;
function cl(){if(list){h+="</ul>";list=false}}
while(i<L.length){var l=L[i];
if(/^```/.test(l)){cl();var b=[];i++;while(i<L.length&&!/^```/.test(L[i])){b.push(L[i]);i++}i++;h+="<pre class='card' style='margin:8px 0'>"+esc(b.join("\n"))+"</pre>";continue}
if(/^\|/.test(l)&&i+1<L.length&&/^\|[\s:|-]+\|?\s*$/.test(L[i+1])){cl();h+="<div style='overflow:auto'><table><tr>"+l.split("|").slice(1,-1).map(function(c){return "<th>"+inl(c.trim())+"</th>"}).join("")+"</tr>";i+=2;while(i<L.length&&/^\|/.test(L[i])){h+="<tr>"+L[i].split("|").slice(1,-1).map(function(c){return "<td>"+inl(c.trim())+"</td>"}).join("")+"</tr>";i++}h+="</table></div>";continue}
if(m=l.match(/^(#{1,3})\s+(.*)/)){cl();h+="<h"+m[1].length+">"+inl(m[2])+"</h"+m[1].length+">"}
else if(m=l.match(/^\s*[-*]\s+\[( |x)\]\s+(.*)/i)){if(!list){h+="<ul style='list-style:none;padding-left:4px'>";list=true}h+="<li>"+(m[1]==" "?"&#9744; ":"&#9745; ")+inl(m[2])+"</li>"}
else if(m=l.match(/^\s*[-*]\s+(.*)/)){if(!list){h+="<ul>";list=true}h+="<li>"+inl(m[1])+"</li>"}
else if(m=l.match(/^>\s?(.*)/)){cl();h+="<blockquote>"+inl(m[1])+"</blockquote>"}
else if(/^---+$/.test(l.trim())){cl();h+="<hr>"}
else if(l.trim()){cl();h+="<p style='margin:6px 0'>"+inl(l)+"</p>"}
else cl();
i++}
cl();return h}
function pcsv(t){var r=[],row=[],c="",q=false;for(var i=0;i<t.length;i++){var ch=t[i];
if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}
else if(ch=='"')q=true;else if(ch==','){row.push(c);c=""}
else if(ch=="\n"){row.push(c);r.push(row);row=[];c=""}else if(ch!="\r")c+=ch}
if(c!=""||row.length){row.push(c);r.push(row)}return r}
function csv(){var r=pcsv(D);if(!r.length)return "<p>Empty file</p>";var hd=r[0],b=r.slice(1),asc=true;
function draw(){var h="<table><tr>"+hd.map(function(c,j){return "<th data-j='"+j+"'>"+esc(c)+" &#8693;</th>"}).join("")+"</tr>"+b.map(function(x){return "<tr>"+hd.map(function(_,j){return "<td>"+esc(x[j]||"")+"</td>"}).join("")+"</tr>"}).join("")+"</table>";
document.getElementById("t").innerHTML=h;Array.prototype.forEach.call(document.querySelectorAll("th"),function(e){e.onclick=function(){var j=+e.dataset.j;b.sort(function(p,q){var x=p[j]||"",y=q[j]||"",nx=parseFloat(x.replace(/,/g,"")),ny=parseFloat(y.replace(/,/g,""));var d=(!isNaN(nx)&&!isNaN(ny))?nx-ny:x.localeCompare(y);return asc?d:-d});asc=!asc;draw()}})}
setTimeout(draw,0);return "<div class='card' id='t' style='padding:0'></div><div class='meta'>"+b.length+" rows &middot; "+hd.length+" columns &middot; tap a header to sort</div>"}
function node(v,k){var key=k!==undefined?"<span style='color:var(--ac)'>"+esc(JSON.stringify(k))+"</span>: ":"";
if(v&&typeof v=="object"){var a=Array.isArray(v),ks=Object.keys(v);return "<details open><summary class='mono'>"+key+(a?"[":"{")+" <span class='c'>"+ks.length+(a?" items":" keys")+"</span></summary>"+ks.map(function(x){return node(v[x],a?undefined:x)}).join("")+"<div class='mono'>"+(a?"]":"}")+"</div></details>"}
var cls=typeof v=="string"?"s":typeof v=="number"?"n":"k";
return "<div class='mono'>"+key+"<span class='"+cls+"'>"+esc(JSON.stringify(v))+"</span></div>"}
function json(){try{return node(JSON.parse(D))+"<div class='meta'>Valid JSON</div>"}catch(e){return "<div style='color:#b91c1c'>Invalid JSON: "+esc(e.message)+"</div><pre class='mono' style='margin-top:8px'>"+esc(D)+"</pre>"}}
var RX=/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|#.*|\/\/.*)|\b(def|class|import|from|return|if|elif|else|for|while|try|except|catch|finally|function|const|let|var|new|public|private|static|void|int|string|true|false|null|None|True|False|async|await|fun|val)\b|\b(\d+(?:\.\d+)?)\b/g;
function hl(l){var o="",p=0,m;RX.lastIndex=0;while((m=RX.exec(l))){o+=esc(l.slice(p,m.index));var c=m[1]?(m[1][0]=="#"||m[1].slice(0,2)=="//"?"c":"s"):m[2]?"k":"n";o+="<span class='"+c+"'>"+esc(m[0])+"</span>";p=RX.lastIndex}return o+esc(l.slice(p))}
function code(){var L=D.split("\n");return "<div class='card mono' style='padding:12px 0'>"+L.map(function(l,i){return "<div class='ln'><i>"+(i+1)+"</i><span style='white-space:pre-wrap;word-break:break-word'>"+hl(l)+"</span></div>"}).join("")+"</div><div class='meta'>"+L.length+" lines</div>"}
function html(){return "<div class='tabs'><button class='on' id='b1'>Preview</button><button id='b2'>Source</button></div><div id='v'></div>"}
function initHtml(){var v=document.getElementById("v"),b1=document.getElementById("b1"),b2=document.getElementById("b2");
function pv(){v.innerHTML="<iframe sandbox='allow-scripts'></iframe>";v.firstChild.srcdoc=D;b1.className="on";b2.className=""}
function sr(){v.innerHTML="<div class='card'><pre class='mono'>"+esc(D)+"</pre></div>";b2.className="on";b1.className=""}
b1.onclick=pv;b2.onclick=sr;pv()}
var M={txt:txt,text:txt,log:txt,md:md,markdown:md,csv:csv,json:json,html:html,htm:html};
var f=M[E]||code;
var wrap=(f===txt||f===md||f===json);
R.innerHTML=wrap?"<div class='card'>"+f()+"</div>":f();
if(f===html)initHtml();
</script></body></html>"""

private fun eclipseFileViewerHtml(ext: String, text: String): String {
    val data = org.json.JSONObject.quote(text)
    return ECLIPSE_FILE_VIEWER_TEMPLATE
        .replace("__DATA__", data)
        .replace("__EXT__", ext.lowercase())
}

private fun eclipseTypedViewerHtml(context: android.content.Context, name: String, ext: String, text: String): String {
    return try {
        val tpl = context.assets.open("eclipse_file_viewer.html").bufferedReader().use { it.readText() }
        val data = org.json.JSONObject()
            .put("name", name)
            .put("ext", ext)
            .put("text", text)
            .toString()
            .replace("</", "<\\/")
        tpl.replace("__ECLIPSE_FILE_JSON__", data)
    } catch (_: Exception) {
        eclipseFileViewerHtml(ext, text)
    }
}

@Composable
private fun EclipseFileViewerDialog(
    name: String,
    uri: android.net.Uri,
    ext: String,
    onDismiss: () -> Unit
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val text = remember(uri) {
        try {
            context.contentResolver.openInputStream(uri)?.use { s ->
                val bytes = s.readBytes()
                String(
                    if (bytes.size > 1_000_000) bytes.copyOf(1_000_000) else bytes,
                    Charsets.UTF_8
                )
            } ?: ""
        } catch (_: Exception) {
            ""
        }
    }
    val html = remember(text, ext, name) { eclipseTypedViewerHtml(context, name, ext, text) }
    val label = eclipseTypeLabel(ext)
    androidx.compose.ui.window.Dialog(
        onDismissRequest = onDismiss,
        properties = androidx.compose.ui.window.DialogProperties(
            usePlatformDefaultWidth = false
        )
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(androidx.compose.ui.graphics.Color(0xFFF6F7FB))
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = androidx.compose.ui.Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .width(38.dp)
                        .height(38.dp)
                        .background(
                            androidx.compose.ui.graphics.Color(0xFFEFEAFF),
                            androidx.compose.foundation.shape.RoundedCornerShape(8.dp)
                        ),
                    contentAlignment = androidx.compose.ui.Alignment.Center
                ) {
                    Text(
                        text = ext.take(4).uppercase(),
                        color = eclipseTypeColor(ext),
                        fontSize = 9.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
                Spacer(modifier = Modifier.width(10.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = name,
                        color = EclipseText,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 1
                    )
                    Text(text = label, color = EclipseMuted, fontSize = 11.sp)
                }
                TextButton(
                    onClick = {
                        val cm = context.getSystemService(
                            android.content.Context.CLIPBOARD_SERVICE
                        ) as android.content.ClipboardManager
                        cm.setPrimaryClip(
                            android.content.ClipData.newPlainText(name, text)
                        )
                        android.widget.Toast.makeText(
                            context, "Copied", android.widget.Toast.LENGTH_SHORT
                        ).show()
                    },
                    contentPadding = PaddingValues(horizontal = 6.dp)
                ) { EclipseGlyph("copy", EclipseText, 20.dp) }
                TextButton(
                    onClick = {
                        try {
                            val i = android.content.Intent(android.content.Intent.ACTION_SEND).apply {
                                type = "text/plain"
                                putExtra(android.content.Intent.EXTRA_TEXT, text)
                                putExtra(android.content.Intent.EXTRA_SUBJECT, name)
                            }
                            context.startActivity(
                                android.content.Intent.createChooser(i, "Share")
                            )
                        } catch (_: Exception) {
                        }
                    },
                    contentPadding = PaddingValues(horizontal = 6.dp)
                ) { EclipseGlyph("share", EclipseText, 20.dp) }
                TextButton(
                    onClick = onDismiss,
                    contentPadding = PaddingValues(horizontal = 6.dp)
                ) { EclipseGlyph("minimize", EclipseText, 22.dp) }
            }
            EclipseHtmlWebPreview(
                html = html,
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
            )
        }
    }
}

@Composable
private fun EclipseOpenButton(
    uri: android.net.Uri,
    name: String,
    mimeType: String
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    var show by remember { mutableStateOf(false) }
    val ext = name.substringAfterLast('.', "").lowercase()
    val inApp = ext in setOf(
        "txt", "text", "log", "md", "markdown", "csv", "json", "html", "htm",
        "xml", "py", "js", "ts", "kt", "java", "css", "yml", "yaml", "sh"
    )
    TextButton(
        onClick = {
            if (inApp) {
                show = true
            } else {
                try {
                    val intent = android.content.Intent(
                        android.content.Intent.ACTION_VIEW
                    ).apply {
                        setDataAndType(uri, mimeType)
                        addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    }
                    context.startActivity(intent)
                } catch (_: Exception) {
                    android.widget.Toast.makeText(
                        context,
                        "Unable to open this file. Try saving it first.",
                        android.widget.Toast.LENGTH_SHORT
                    ).show()
                }
            }
        },
        contentPadding = PaddingValues(horizontal = 6.dp)
    ) {
        EclipseGlyph("maximize", EclipseText, 22.dp)
    }
    if (show) {
        EclipseFileViewerDialog(name = name, uri = uri, ext = ext) { show = false }
    }
}

private fun eclipseDebugToast(context: android.content.Context, msg: String) {
    android.os.Handler(android.os.Looper.getMainLooper()).post {
        android.widget.Toast.makeText(context, msg.take(300), android.widget.Toast.LENGTH_LONG).show()
    }
}


// ECLIPSE_INLINE_TOOLS
private val eclipseOpenableFiles = androidx.compose.runtime.mutableStateMapOf<String, android.net.Uri>()

private data class EclipseToolInfo(val icon: String, val running: String, val done: String)

private fun eclipseToolInfo(tool: String): EclipseToolInfo = when (tool) {
    "web_search" -> EclipseToolInfo("search", "Searching the web", "Searched the web")
    "http_request" -> EclipseToolInfo("search", "Fetching a page", "Fetched a page")
    "file_read" -> EclipseToolInfo("file", "Reading a file", "Read a file")
    "pdf_extract" -> EclipseToolInfo("file", "Reading a PDF", "Read a PDF")
    "file_write" -> EclipseToolInfo("save", "Writing a file", "Wrote a file")
    "apply_patch" -> EclipseToolInfo("save", "Editing a file", "Edited a file")
    "render_html" -> EclipseToolInfo("save", "Building a preview", "Built a preview")
    "code_interpreter", "code_interpreter_docker", "repl" ->
        EclipseToolInfo("code", "Running code", "Ran code")
    "shell_exec", "docker_shell_exec" ->
        EclipseToolInfo("code", "Running a command", "Ran a command")
    "git_status", "git_log", "git_diff", "git_commit" ->
        EclipseToolInfo("code", "Checking git", "Checked git")
    // ECLIPSE_TOOL_LABELS
    "get_weather" -> EclipseToolInfo("dot", "Checking the weather", "Checked the weather")
    "calendar_search", "calendar_upcoming" -> EclipseToolInfo("dot", "Checking the calendar", "Checked the calendar")
    "db_query" -> EclipseToolInfo("code", "Querying a database", "Queried a database")
    "text_to_speech" -> EclipseToolInfo("dot", "Generating speech", "Generated speech")
    "audio_transcribe" -> EclipseToolInfo("dot", "Transcribing audio", "Transcribed audio")
    "retrieval", "scan_chunks", "digest_collect" -> EclipseToolInfo("search", "Searching documents", "Searched documents")
    "llm" -> EclipseToolInfo("dot", "Asking a model", "Asked a model")
    "skill_manage" -> EclipseToolInfo("dot", "Managing skills", "Managed skills")
    "user_profile_manage" -> EclipseToolInfo("dot", "Managing profile", "Managed profile")
    "think" -> EclipseToolInfo("dot", "Thinking", "Thought")
    "calculator" -> EclipseToolInfo("dot", "Calculating", "Calculated")
    "image_generate" -> EclipseToolInfo("file", "Generating an image", "Generated an image")
    else -> {
        val n = tool.replace('_', ' ').ifBlank { "tool" }
        EclipseToolInfo("dot", "Using $n", "Used $n")
    }
}

private fun eclipseFormatDuration(ms: Long): String = when {
    ms < 100L -> "<0.1s"
    ms < 60_000L -> String.format(java.util.Locale.US, "%.1fs", ms / 1000.0)
    else -> String.format(java.util.Locale.US, "%dm %02ds", ms / 60_000L, (ms % 60_000L) / 1000L)
}

private fun eclipseToolDetail(event: org.json.JSONObject): String? {
    val sources = mutableListOf<org.json.JSONObject>()
    event.optJSONObject("arguments")?.let { sources.add(it) }
    event.optString("arguments").takeIf { it.startsWith("{") }?.let {
        try {
            sources.add(org.json.JSONObject(it))
        } catch (_: Exception) {
        }
    }
    event.optJSONObject("metadata")?.optJSONObject("arguments")?.let { sources.add(it) }
    for (src in sources) {
        for (key in listOf("path", "file_path", "query", "url", "command", "expression", "title", "name")) {
            val v = src.optString(key).trim()
            if (v.isNotEmpty() && v != "null") {
                val shown = if (key == "path" || key == "file_path") v.substringAfterLast('/') else v
                return shown.replace('\n', ' ').take(80)
            }
        }
    }
    return null
}

// ECLIPSE_TOOL_SHARP
@Composable
private fun EclipseToolGlyph(kind: String, tint: Color, progress: Float = 1f) {
    androidx.compose.foundation.Canvas(modifier = Modifier.size(16.dp)) {
        val w = this.size.width
        val sw = 1.8f.dp.toPx()
        val cap = androidx.compose.ui.graphics.StrokeCap.Round
        val outline = androidx.compose.ui.graphics.drawscope.Stroke(
            width = sw,
            cap = cap,
            join = androidx.compose.ui.graphics.StrokeJoin.Round
        )
        fun pt(x: Float, y: Float) =
            androidx.compose.ui.geometry.Offset(x / 24f * w, y / 24f * w)
        fun seg(x1: Float, y1: Float, x2: Float, y2: Float) {
            drawLine(color = tint, start = pt(x1, y1), end = pt(x2, y2), strokeWidth = sw, cap = cap)
        }
        when (kind) {
            "search" -> {
                drawCircle(tint, radius = 7f / 24f * w, center = pt(11f, 11f), style = outline)
                seg(16.5f, 16.5f, 21f, 21f)
            }
            "file" -> {
                seg(6f, 3f, 14f, 3f); seg(14f, 3f, 19f, 8f); seg(19f, 8f, 19f, 21f)
                seg(19f, 21f, 6f, 21f); seg(6f, 21f, 6f, 3f); seg(14f, 3f, 14f, 8f)
                seg(14f, 8f, 19f, 8f)
            }
            "save" -> {
                seg(12f, 4f, 12f, 15f); seg(7f, 11f, 12f, 16f); seg(17f, 11f, 12f, 16f)
                seg(5f, 20f, 19f, 20f)
            }
            "code" -> {
                seg(8f, 7f, 3f, 12f); seg(3f, 12f, 8f, 17f)
                seg(16f, 7f, 21f, 12f); seg(21f, 12f, 16f, 17f)
            }
            "check" -> {
                val p = progress.coerceIn(0f, 1f)
                val split = 0.32f
                val a = (p / split).coerceIn(0f, 1f)
                seg(5f, 12.5f, 5f + 4.5f * a, 12.5f + 4.5f * a)
                if (p > split) {
                    val b = ((p - split) / (1f - split)).coerceIn(0f, 1f)
                    seg(9.5f, 17f, 9.5f + 9.5f * b, 17f - 9.5f * b)
                }
            }
            "cross" -> {
                seg(6f, 6f, 18f, 18f); seg(18f, 6f, 6f, 18f)
            }
            "chevron" -> {
                seg(9f, 5f, 16f, 12f); seg(16f, 12f, 9f, 19f)
            }
            else -> {
                drawCircle(tint, radius = 3f / 24f * w, center = pt(12f, 12f))
            }
        }
    }
}

// ECLIPSE_TOOL_POLISH
private val eclipseSeenToolRows: MutableSet<Long> =
    java.util.Collections.synchronizedSet(java.util.HashSet<Long>())

@Composable
private fun EclipseToolRow(message: ChatMessage) {
    val running = message.role == "process"
    val rawTool = message.toolName ?: message.processId?.removePrefix("tool:") ?: ""
    val realTool = rawTool.isNotBlank() && rawTool != "null"
    val info = eclipseToolInfo(rawTool)
    val failed = !running && !message.toolOk
    val accent = if (failed) Color(0xFFE5484D) else EclipsePurple
    val startMs = if (message.toolStartMs > 0L) message.toolStartMs
        else if (!realTool) message.processStartedAtMs else 0L

    val idBase = if (message.toolStartMs > 0L) message.toolStartMs else message.processStartedAtMs
    val rowId = idBase * 31L + rawTool.hashCode().toLong()
    val firstShow = remember(rowId) { eclipseSeenToolRows.add(rowId) }
    val reveal = remember(rowId) {
        androidx.compose.animation.core.Animatable(if (firstShow) 0f else 1f)
    }
    LaunchedEffect(rowId) {
        if (reveal.value < 1f) {
            reveal.animateTo(
                1f,
                tween(durationMillis = 520, easing = androidx.compose.animation.core.FastOutSlowInEasing)
            )
        }
    }

    var nowMs by remember { mutableStateOf(System.currentTimeMillis()) }
    if (running && startMs > 0L) {
        LaunchedEffect(startMs) {
            while (true) {
                nowMs = System.currentTimeMillis()
                kotlinx.coroutines.delay(200)
            }
        }
    }

    val fx = if (running) rememberInfiniteTransition(label = "toolRowFx") else null
    val pulseState = fx?.animateFloat(
        initialValue = 0.35f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 900, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "toolRowPulseValue"
    )
    val shimmerState = fx?.animateFloat(
        initialValue = -260f,
        targetValue = 620f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1500, easing = LinearEasing)
        ),
        label = "toolRowShimmerValue"
    )

    val sharp = remember { androidx.compose.animation.core.Animatable(if (running) 0f else 1f) }
    LaunchedEffect(running) {
        if (running) {
            sharp.snapTo(0f)
            sharp.animateTo(
                1f,
                tween(durationMillis = 1600, easing = androidx.compose.animation.core.FastOutSlowInEasing)
            )
        } else {
            sharp.snapTo(1f)
        }
    }
    val sharpness = sharp.value
    val blurDp = (1f - sharpness) * 2.5f

    val recentlyDone = !running && !failed && message.toolDoneAtMs > 0L &&
        System.currentTimeMillis() - message.toolDoneAtMs < 1500L
    val checkProgress = remember {
        androidx.compose.animation.core.Animatable(if (recentlyDone) 0f else 1f)
    }
    LaunchedEffect(Unit) {
        if (checkProgress.value < 1f) {
            checkProgress.animateTo(1f, tween(durationMillis = 300, easing = LinearEasing))
        }
    }

    val label = when {
        !realTool -> if (running && message.processId == "thinking") "" else message.text.ifBlank { "Working…" } // ECLIPSE_DOTS_ONLY
        running -> info.running
        failed -> "Failed: " + info.running.lowercase()
        else -> info.done
    }
    val timeText: String? = when {
        !realTool && running && message.processId == "thinking" -> null
        running ->
            if (startMs > 0L) {
                eclipseFormatDuration((nowMs - startMs).coerceAtLeast(0L))
            } else {
                null
            }
        message.toolDurationMs >= 0L -> eclipseFormatDuration(message.toolDurationMs)
        else -> null
    }
    val detail = message.toolDetail
    val iconKind = when {
        failed -> "cross"
        !running -> if (realTool && (info.icon == "file" || info.icon == "save")) "file" else "check"
        realTool -> info.icon
        else -> "dot"
    }
    val useOrbit = running && (iconKind == "dot" || ECLIPSE_ORBIT_ON_TOOLS)

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .graphicsLayer {
                alpha = reveal.value
                translationY = (1f - reveal.value) * 8.dp.toPx()
            }
            .then(
                if (reveal.value < 0.99f) {
                    Modifier.blur(((1f - reveal.value) * 7f).dp, BlurredEdgeTreatment.Unbounded)
                } else {
                    Modifier
                }
            )
            .padding(start = 3.dp, end = 3.dp, top = 6.dp, bottom = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Box(
            modifier = Modifier
                .size(16.dp)
                .graphicsLayer { alpha = if (running && !useOrbit) (pulseState?.value ?: 1f) else 1f }
        ) {
            if (useOrbit) {
                EclipseOrbitDots()
            } else {
                EclipseToolGlyph(
                    kind = iconKind,
                    tint = accent,
                    progress = if (iconKind == "check") checkProgress.value else 1f
                )
            }
        }
        val labelMod = (if (!realTool) Modifier.weight(1f) else Modifier)
            .graphicsLayer { alpha = 0.7f + 0.3f * sharpness }
            .then(
                if (blurDp > 0.05f) {
                    Modifier.blur(blurDp.dp, BlurredEdgeTreatment.Unbounded)
                } else {
                    Modifier
                }
            )
        if (running) {
            val x = shimmerState?.value ?: 0f
            val base = EclipseText.copy(alpha = 0.5f)
            val brush = androidx.compose.ui.graphics.Brush.linearGradient(
                colors = listOf(base, EclipseText, base),
                start = androidx.compose.ui.geometry.Offset(x, 0f),
                end = androidx.compose.ui.geometry.Offset(x + 240f, 0f)
            )
            androidx.compose.foundation.text.BasicText(
                text = label,
                modifier = labelMod,
                style = androidx.compose.ui.text.TextStyle(brush = brush, fontSize = 14.sp),
                overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
                maxLines = 1
            )
        } else {
            Text(
                text = label,
                color = EclipseText,
                fontSize = 14.sp,
                maxLines = 1,
                overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
                modifier = labelMod
            )
        }
        if (realTool) {
            if (!detail.isNullOrBlank()) {
                Text(
                    text = detail,
                    color = EclipseMuted,
                    fontSize = 13.sp,
                    maxLines = 1,
                    overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f, fill = false)
                )
            
                            val chevName = detail.orEmpty().substringAfterLast('/')
                            val chevExt = chevName.substringAfterLast('.', "").lowercase()
                            val chevUri = if (!running && !failed && realTool &&
                                (info.icon == "file" || info.icon == "save") &&
                                chevExt in setOf("txt", "text", "log", "md", "markdown", "csv", "json", "html", "htm", "xml", "py", "js", "ts", "kt", "java", "css", "yml", "yaml", "sh")
                            ) eclipseOpenableFiles[chevName] else null
                            if (chevUri != null) {
                                var showChevViewer by remember { mutableStateOf(false) }
                                TextButton(
                                    onClick = { showChevViewer = true },
                                    contentPadding = PaddingValues(0.dp),
                                    modifier = Modifier.size(28.dp)
                                ) {
                                    EclipseToolGlyph("chevron", EclipseMuted)
                                }
                                if (showChevViewer) {
                                    EclipseFileViewerDialog(name = chevName, uri = chevUri, ext = chevExt) { showChevViewer = false }
                                }
                            }
                            Spacer(modifier = Modifier.weight(1f))
                        } else {
                            Spacer(modifier = Modifier.weight(1f))
                        }
        }
        if (timeText != null) {
            Text(
                text = timeText,
                color = EclipseMuted,
                fontSize = 12.sp,
                maxLines = 1
            )
        }
    }
}

// ECLIPSE_CMD_APPROVAL: Allow / Deny window for commands the AI wants to run.
private var eclipseApprovalGeneration = 0
private val eclipseApprovalSeen: MutableSet<String> =
    java.util.Collections.synchronizedSet(HashSet<String>())

// ECLIPSE_CMD_APPROVAL_V2: own request helper (does not depend on authorizedGet) + visible status toasts.
private fun eclipseApprovalToast(activity: android.app.Activity, text: String) {
    activity.runOnUiThread {
        try {
            android.widget.Toast.makeText(activity, text, android.widget.Toast.LENGTH_LONG).show()
        } catch (_: Exception) {
        }
    }
}

private fun eclipseCmdRequest(token: String, method: String, path: String): JSONObject {
    val connection = java.net.URL(API_BASE_URL + path).openConnection() as java.net.HttpURLConnection
    try {
        connection.requestMethod = method
        connection.connectTimeout = 8000
        connection.readTimeout = 15000
        connection.setRequestProperty("Authorization", "Bearer " + token)
        connection.setRequestProperty("Accept", "application/json")
        if (method == "POST") {
            connection.doOutput = true
            connection.setRequestProperty("Content-Type", "application/json; charset=utf-8")
            connection.outputStream.use { it.write("{}".toByteArray(Charsets.UTF_8)) }
        }
        val code = connection.responseCode
        val stream = if (code in 200..299) connection.inputStream else connection.errorStream
        val text = stream?.bufferedReader()?.use { it.readText() } ?: ""
        if (code !in 200..299) throw Exception("HTTP " + code + " " + text.take(100))
        return if (text.isBlank()) JSONObject() else JSONObject(text)
    } finally {
        connection.disconnect()
    }
}

private fun eclipseJobText(job: JSONObject, vararg keys: String): String {
    for (key in keys) {
        val value = job.opt(key)
        if (value != null && value != JSONObject.NULL) {
            val text = value.toString().trim()
            if (text.isNotEmpty()) return text
        }
    }
    return ""
}

// ECLIPSE_INLINE_APPROVAL: approval card shown inside the chat while the reply streams.
private class EclipseApprovalCard(
    val id: String,
    val token: String,
    val command: String,
    val cwd: String,
    val canAllow: Boolean
) {
    var status by mutableStateOf("pending")
    var detail by mutableStateOf("")
    var tracking = false
}

private val eclipseApprovalCards = mutableStateListOf<EclipseApprovalCard>()
private val eclipseMainHandler by lazy { android.os.Handler(android.os.Looper.getMainLooper()) }

// ECLIPSE_INLINE_APPROVAL_V2: compact premium approval card; it disappears once you decide.
private fun eclipseDecideCard(card: EclipseApprovalCard, allow: Boolean) {
    card.detail = ""
    card.status = "sending"
    Thread {
        try {
            val action = if (allow) "/approve" else "/deny"
            eclipseCmdRequest(card.token, "POST", "/api/commands/" + java.net.URLEncoder.encode(card.id, "UTF-8") + action)
            eclipseMainHandler.post { eclipseApprovalCards.remove(card) }
        } catch (e: Exception) {
            eclipseMainHandler.post {
                card.detail = (e.message ?: "Could not send").take(80)
                card.status = "pending"
            }
        }
    }.apply { isDaemon = true }.start()
}

private fun eclipseStartCommandApproval(activity: android.app.Activity) {
    val generation = ++eclipseApprovalGeneration
    Thread {
        while (generation == eclipseApprovalGeneration && !activity.isFinishing && !activity.isDestroyed) {
            try {
                Thread.sleep(1200)
                val token = loadSession(activity)
                if (token.isNullOrBlank()) continue
                val jobs = eclipseCmdRequest(token, "GET", "/api/commands/pending").optJSONArray("jobs") ?: continue
                val pendingIds = HashSet<String>()
                for (i in 0 until jobs.length()) {
                    val job = jobs.optJSONObject(i) ?: continue
                    val id = eclipseJobText(job, "id")
                    if (id.isEmpty()) continue
                    pendingIds.add(id)
                    if (!eclipseApprovalSeen.add(id)) continue
                    val command = eclipseJobText(job, "command", "cmd", "commandLine", "line").ifEmpty { job.toString() }
                    val cwd = eclipseJobText(job, "cwd")
                    val tooLong = command.length > 2000
                    val shown = if (tooLong) command.take(2000) + "\n... (cut off)" else command
                    eclipseMainHandler.post {
                        eclipseApprovalCards.add(EclipseApprovalCard(id, token, shown, cwd, !tooLong))
                    }
                }
                eclipseMainHandler.post {
                    for (card in eclipseApprovalCards.toList()) {
                        if (card.status == "pending" && !pendingIds.contains(card.id)) eclipseApprovalCards.remove(card)
                    }
                }
            } catch (_: InterruptedException) {
                return@Thread
            } catch (_: Exception) {
            }
        }
    }.apply { isDaemon = true; name = "eclipse-approval" }.start()
}

@Composable
private fun EclipseApprovalCardView(card: EclipseApprovalCard) {
    if (card.status != "pending") return
    val violet = androidx.compose.ui.graphics.Color(0xFF4A2BC4)
    val violetDark = androidx.compose.ui.graphics.Color(0xFF26215C)
    val violetLight = androidx.compose.ui.graphics.Color(0xFF7F77DD)
    val violetSoft = androidx.compose.ui.graphics.Color(0xFFCECBF6)
    val folder = card.cwd.trimEnd('/').split("/").takeLast(2).joinToString("/")
    androidx.compose.material3.Surface(
        modifier = Modifier.fillMaxWidth().padding(start = 20.dp, end = 12.dp, top = 2.dp, bottom = 6.dp),
        color = EclipseCard,
        shape = RoundedCornerShape(16.dp),
        shadowElevation = 2.dp,
        border = androidx.compose.foundation.BorderStroke(0.5.dp, violetSoft)
    ) {
        Column {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(3.dp)
                    .background(
                        androidx.compose.ui.graphics.Brush.horizontalGradient(
                            listOf(violetDark, violet, violetLight)
                        )
                    )
            )
            Column(
                modifier = Modifier.padding(13.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(9.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(26.dp)
                            .clip(RoundedCornerShape(8.dp))
                            .background(violetDark),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = ">_",
                            color = violetSoft,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                            fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Run this command?",
                            color = EclipseText,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Medium
                        )
                        Text(
                            text = "Your approval is required",
                            color = EclipseMuted,
                            fontSize = 11.sp
                        )
                    }
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(50))
                            .background(violet.copy(alpha = 0.12f))
                            .padding(horizontal = 9.dp, vertical = 3.dp)
                    ) {
                        Text(
                            text = "WAITING",
                            color = violet,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Medium
                        )
                    }
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .background(EclipseBackground),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(modifier = Modifier.width(2.dp).height(34.dp).background(violet))
                    Text(
                        text = "\$",
                        color = violet,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium,
                        fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace,
                        modifier = Modifier.padding(start = 9.dp)
                    )
                    Text(
                        text = card.command,
                        color = EclipseText,
                        fontSize = 12.sp,
                        maxLines = 3,
                        overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
                        fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace,
                        modifier = Modifier.padding(horizontal = 7.dp, vertical = 9.dp)
                    )
                }
                if (folder.isNotEmpty()) {
                    Text("in " + folder, color = EclipseMuted, fontSize = 11.sp)
                }
                if (!card.canAllow) {
                    Text("Too long to review here, so it can only be denied.", color = EclipseMuted, fontSize = 11.sp)
                }
                if (card.detail.isNotEmpty()) {
                    Text("Could not send: " + card.detail, color = MaterialTheme.colorScheme.error, fontSize = 11.sp)
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    androidx.compose.material3.OutlinedButton(
                        onClick = { eclipseDecideCard(card, false) },
                        modifier = Modifier.weight(1f).height(38.dp),
                        shape = RoundedCornerShape(11.dp),
                        border = androidx.compose.foundation.BorderStroke(1.dp, violetLight.copy(alpha = 0.7f)),
                        colors = androidx.compose.material3.ButtonDefaults.outlinedButtonColors(contentColor = violet),
                        contentPadding = androidx.compose.foundation.layout.PaddingValues(0.dp)
                    ) { Text("Deny", fontSize = 13.sp, fontWeight = FontWeight.Medium) }
                    androidx.compose.material3.Button(
                        onClick = { eclipseDecideCard(card, true) },
                        enabled = card.canAllow,
                        modifier = Modifier.weight(1f).height(38.dp),
                        shape = RoundedCornerShape(11.dp),
                        contentPadding = androidx.compose.foundation.layout.PaddingValues(0.dp),
                        colors = androidx.compose.material3.ButtonDefaults.buttonColors(
                            containerColor = violet,
                            contentColor = androidx.compose.ui.graphics.Color.White
                        )
                    ) { Text("Allow", fontSize = 13.sp, fontWeight = FontWeight.Medium) }
                }
            }
        }
    }
}

// ECLIPSE_ORBIT_DOTS: three dots orbiting a tilted ring, used as the "working" indicator icon.
private val ECLIPSE_ORBIT_COLOR = Color(0xFF00BFFF)
private const val ECLIPSE_ORBIT_ON_TOOLS = false

private fun eclipseOrbitEase(x: Double): Double {
    val c = Math.max(0.0, Math.min(1.0, x))
    return 1.0 - Math.pow(1.0 - c, 3.0)
}

@Composable
private fun EclipseOrbitDots(tint: Color = ECLIPSE_ORBIT_COLOR) {
    var seconds by remember { mutableStateOf(0f) }
    LaunchedEffect(Unit) {
        val start = androidx.compose.runtime.withFrameNanos { it }
        while (true) {
            androidx.compose.runtime.withFrameNanos { now -> seconds = (now - start) / 1_000_000_000f }
        }
    }
    androidx.compose.foundation.Canvas(modifier = Modifier.size(16.dp)) {
        val t = seconds.toDouble()
        val u = 1.dp.toPx()
        val cx = size.width / 2f
        val cy = size.height / 2f
        val spread = eclipseOrbitEase((t - 0.4) / 0.12)
        val clock = t + 0.5026
        val tilt = Math.max(0.0, Math.sin(2.0 * Math.PI * clock / 1.8346 + 0.0301) + 0.1384) / 1.1384
        val pop = 1.0 + 0.45 * (1.0 - Math.min(1.0, Math.max(0.0, t / 0.2))) * (1.0 - spread)
        val dots = ArrayList<FloatArray>(3)
        for (i in 0 until 3) {
            val th = 2.359 - 3.843 * clock + 2.0 * Math.PI * i / 3.0
            val z = Math.sin(th)
            val px = 5.86 * Math.cos(th) * spread
            val py = 3.48 * tilt * z * spread
            val d = (3.2 + (2.8 + 0.95 * z - 3.2) * spread) * pop
            dots.add(floatArrayOf(z.toFloat(), px.toFloat(), py.toFloat(), d.toFloat()))
        }
        dots.sortBy { it[0] }
        for (dot in dots) {
            val center = androidx.compose.ui.geometry.Offset(cx + dot[1] * u, cy + dot[2] * u)
            drawCircle(color = tint.copy(alpha = 0.18f), radius = (dot[3] / 2f + 2.5f) * u, center = center)
            drawCircle(color = tint, radius = dot[3] / 2f * u, center = center)
        }
    }
}
