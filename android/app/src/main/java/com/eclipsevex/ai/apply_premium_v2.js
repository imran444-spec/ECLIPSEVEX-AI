// Usage: node apply_premium_v2.js [MainActivity.kt]
// Premium slide-up attachment sheet (vector icons) + canvas-drawn glowing send orb.
const fs = require("fs");
const file = process.argv[2] || "MainActivity.kt";
let s = fs.readFileSync(file, "utf8");
const fail = (m) => { console.log(m); process.exit(1); };
if (s.includes("ECLIPSE_PREMIUM_V2")) { console.log("already applied"); process.exit(0); }
const bal = (t, a, b) => t.split(a).length - t.split(b).length;
const before = [bal(s, "{", "}"), bal(s, "(", ")")];
function matchClose(str, openIdx, open, close) {
  let d = 0, q = null;
  for (let i = openIdx; i < str.length; i++) {
    const c = str[i];
    if (q) { if (c === "\\") i++; else if (c === q) q = null; continue; }
    if (c === '"') { q = c; continue; }
    if (c === open) d++;
    else if (c === close && --d === 0) return i;
  }
  return -1;
}
function splitArgs(inner) {
  const out = []; let d = 0, q = null, cur = "";
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i];
    if (q) { cur += c; if (c === "\\") { cur += inner[++i]; } else if (c === q) q = null; continue; }
    if (c === '"') { q = c; cur += c; continue; }
    if ("([{".includes(c)) d++;
    if (")]}".includes(c)) d--;
    if (c === "," && d === 0) { out.push(cur); cur = ""; continue; }
    cur += c;
  }
  if (cur.trim()) out.push(cur);
  return out;
}
function replaceFun(sig, text) {
  const a = s.indexOf(sig);
  if (a < 0 || s.indexOf(sig, a + 1) >= 0) fail(sig + " not found exactly once");
  const pe = matchClose(s, s.indexOf("(", a), "(", ")");
  const bo = pe < 0 ? -1 : s.indexOf("{", pe);
  const be = bo < 0 ? -1 : matchClose(s, bo, "{", "}");
  if (be < 0) fail("could not find the end of " + sig);
  let start = a;
  const head = s.slice(0, a).replace(/\s+$/, "");
  if (head.endsWith("@Composable")) start = head.length - "@Composable".length;
  s = s.slice(0, start) + text + s.slice(be + 1);
}

const ORB = `// ECLIPSE_PREMIUM_V2
@Composable
private fun EclipseSendOrb(active: Boolean, busy: Boolean) {
    val transition = rememberInfiniteTransition(label = "sendGlow")
    val breathe by transition.animateFloat(
        initialValue = 0.4f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = if (busy) 650 else 1700, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "sendBreathe"
    )
    val spin by transition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1000, easing = LinearEasing)
        ),
        label = "sendSpin"
    )
    val level by androidx.compose.animation.core.animateFloatAsState(
        targetValue = if (active) 1f else 0f,
        animationSpec = tween(durationMillis = 300),
        label = "sendLevel"
    )
    val plane = remember {
        androidx.compose.ui.graphics.vector.PathParser()
            .parsePathString("m22 2-7 20-4-9-9-4z").toPath()
    }
    val fold = remember {
        androidx.compose.ui.graphics.vector.PathParser()
            .parsePathString("M22 2 11 13").toPath()
    }
    val purple = EclipsePurple
    val muted = EclipseMuted
    val border = EclipseBorder
    androidx.compose.foundation.Canvas(modifier = Modifier.requiredSize(48.dp)) {
        val c = center
        val r = size.minDimension / 2f
        val disc = r - 7.dp.toPx()
        if (level > 0f) {
            drawCircle(
                brush = androidx.compose.ui.graphics.Brush.radialGradient(
                    colors = listOf(
                        purple.copy(alpha = 0.65f * breathe * level),
                        Color.Transparent
                    ),
                    center = c,
                    radius = r
                ),
                radius = r,
                center = c
            )
        }
        drawCircle(
            brush = androidx.compose.ui.graphics.Brush.linearGradient(
                colors = listOf(
                    androidx.compose.ui.graphics.lerp(border, Color(0xFF8B5CF6), level),
                    androidx.compose.ui.graphics.lerp(border, Color(0xFF5B21B6), level)
                ),
                start = androidx.compose.ui.geometry.Offset(c.x - disc, c.y - disc),
                end = androidx.compose.ui.geometry.Offset(c.x + disc, c.y + disc)
            ),
            radius = disc,
            center = c
        )
        drawCircle(
            color = Color.White.copy(alpha = 0.22f * level),
            radius = disc,
            center = c,
            style = androidx.compose.ui.graphics.drawscope.Stroke(width = 1.dp.toPx())
        )
        if (busy) {
            val rr = disc + 4.dp.toPx()
            rotate(spin, c) {
                drawArc(
                    color = Color.White.copy(alpha = 0.95f),
                    startAngle = 0f,
                    sweepAngle = 100f,
                    useCenter = false,
                    topLeft = androidx.compose.ui.geometry.Offset(c.x - rr, c.y - rr),
                    size = androidx.compose.ui.geometry.Size(rr * 2f, rr * 2f),
                    style = androidx.compose.ui.graphics.drawscope.Stroke(
                        width = 2.dp.toPx(),
                        cap = androidx.compose.ui.graphics.StrokeCap.Round
                    )
                )
            }
        }
        val iconPx = 18.dp.toPx()
        val k = iconPx / 24f
        val iconColor = androidx.compose.ui.graphics.lerp(muted, Color.White, level)
            .copy(alpha = if (busy) 0.6f else 1f)
        withTransform({
            translate(c.x - iconPx / 2f, c.y - iconPx / 2f)
            scale(k, k, androidx.compose.ui.geometry.Offset.Zero)
        }) {
            drawPath(path = plane, color = iconColor, style = androidx.compose.ui.graphics.drawscope.Fill)
            drawPath(
                path = fold,
                color = androidx.compose.ui.graphics.lerp(border, Color(0xFF5B21B6), level),
                style = androidx.compose.ui.graphics.drawscope.Stroke(
                    width = 1.6f,
                    cap = androidx.compose.ui.graphics.StrokeCap.Round
                )
            )
        }
    }
}
`;

const PANEL = `private val EclipseIconPaths: Map<String, List<String>> = mapOf(
    "clip" to listOf("m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"),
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
private fun EclipseIcon(
    name: String,
    tint: Color,
    iconSize: androidx.compose.ui.unit.Dp = 22.dp
) {
    val paths = remember(name) {
        (EclipseIconPaths[name] ?: emptyList()).map {
            androidx.compose.ui.graphics.vector.PathParser().parsePathString(it).toPath()
        }
    }
    androidx.compose.foundation.Canvas(modifier = Modifier.size(iconSize)) {
        val k = size.minDimension / 24f
        withTransform({
            scale(k, k, androidx.compose.ui.geometry.Offset.Zero)
        }) {
            paths.forEach { p ->
                drawPath(
                    path = p,
                    color = tint,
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

@Composable
private fun EclipseAttachTile(
    iconName: String,
    from: Color,
    to: Color,
    title: String,
    subtitle: String,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 5.dp)
            .clip(RoundedCornerShape(18.dp))
            .background(EclipseInput)
            .border(1.dp, EclipseBorder, RoundedCornerShape(18.dp))
            .clickable { onClick() }
            .padding(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(46.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(
                    androidx.compose.ui.graphics.Brush.linearGradient(listOf(from, to))
                ),
            contentAlignment = Alignment.Center
        ) {
            EclipseIcon(iconName, Color.White, 24.dp)
        }
        Spacer(modifier = Modifier.width(14.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                color = EclipseText,
                fontSize = 15.5.sp,
                fontWeight = FontWeight.SemiBold
            )
            Text(
                text = subtitle,
                color = EclipseMuted,
                fontSize = 12.sp,
                maxLines = 1,
                overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
            )
        }
        EclipseIcon("chevron", EclipseMuted, 18.dp)
    }
}

@Composable
private fun AttachmentChooserPanel(
    onClose: () -> Unit,
    onImages: () -> Unit,
    onDocuments: () -> Unit,
    onAllFiles: () -> Unit
) {
    var shown by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    LaunchedEffect(Unit) { shown = true }
    val progress by androidx.compose.animation.core.animateFloatAsState(
        targetValue = if (shown) 1f else 0f,
        animationSpec = androidx.compose.animation.core.tween(
            durationMillis = 300,
            easing = androidx.compose.animation.core.FastOutSlowInEasing
        ),
        label = "attachSheet"
    )
    val close: () -> Unit = {
        if (shown) {
            shown = false
            scope.launch {
                kotlinx.coroutines.delay(280)
                onClose()
            }
        }
    }
    val sheetShape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp)
    Box(modifier = Modifier.fillMaxSize()) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color.Black.copy(alpha = 0.45f * progress))
                .clickable(
                    interactionSource = remember {
                        androidx.compose.foundation.interaction.MutableInteractionSource()
                    },
                    indication = null
                ) { close() }
        )
        Column(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .imePadding()
                .graphicsLayer {
                    translationY = (1f - progress) * size.height
                    alpha = progress
                }
                .clip(sheetShape)
                .background(EclipseCard)
                .border(1.dp, EclipseBorder, sheetShape)
                .clickable(
                    interactionSource = remember {
                        androidx.compose.foundation.interaction.MutableInteractionSource()
                    },
                    indication = null
                ) { }
                .padding(start = 18.dp, end = 18.dp, top = 10.dp, bottom = 22.dp)
        ) {
            Box(
                modifier = Modifier
                    .align(Alignment.CenterHorizontally)
                    .width(42.dp)
                    .height(4.dp)
                    .clip(RoundedCornerShape(4.dp))
                    .background(EclipseBorder)
            )
            Spacer(modifier = Modifier.height(14.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Add attachment",
                        color = EclipseText,
                        fontSize = 19.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "Choose what you want to attach",
                        color = EclipseMuted,
                        fontSize = 12.sp
                    )
                }
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .border(1.dp, EclipseBorder, RoundedCornerShape(12.dp))
                        .clickable { close() },
                    contentAlignment = Alignment.Center
                ) {
                    EclipseIcon("x", EclipseMuted, 20.dp)
                }
            }
            Spacer(modifier = Modifier.height(12.dp))
            EclipseAttachTile("image", Color(0xFF8B5CF6), Color(0xFF6D28D9), "Images", "Photos and image files", onImages)
            EclipseAttachTile("doc", Color(0xFF3B82F6), Color(0xFF1D4ED8), "Documents", "PDF, text, Word and spreadsheet files", onDocuments)
            EclipseAttachTile("folder", Color(0xFF14B8A6), Color(0xFF0F766E), "All files", "Choose any supported file", onAllFiles)
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "Up to 10 files per message",
                color = EclipseMuted,
                fontSize = 11.sp,
                modifier = Modifier.align(Alignment.CenterHorizontally)
            )
        }
    }
}
`;

// 1) send orb
replaceFun("private fun EclipseSendOrb(", ORB);

// 2) attachment sheet
replaceFun("private fun AttachmentChooserPanel(", PANEL);

// 3) paperclip emoji -> vector icon
const needle = 'text = "\u{1F4CE}"';
const cnt = s.split(needle).length - 1;
if (cnt === 1) {
  const ni = s.indexOf(needle);
  const st = s.lastIndexOf("Text(", ni);
  if (st < 0 || ni - st > 400 || /[A-Za-z0-9_]/.test(s[st - 1] || " ")) fail("could not locate the Text( call around the paperclip");
  const end = matchClose(s, st + 4, "(", ")");
  if (end < 0) fail("could not find the end of the paperclip call");
  const call = s.slice(st, end + 1);
  let mod = "Modifier";
  for (const arg of splitArgs(call.slice(5, -1))) {
    const m = /^\s*modifier\s*=\s*([\s\S]*)$/.exec(arg);
    if (m) mod = m[1].trim();
  }
  s = s.slice(0, st) + "Box(modifier = " + mod + ", contentAlignment = Alignment.Center) {\n    EclipseIcon(\"clip\", EclipsePurple, 24.dp)\n}" + s.slice(end + 1);
} else if (cnt > 1) {
  fail("paperclip text found " + cnt + " times, expected 1");
} else {
  console.log("note: paperclip emoji not found, skipped");
}

// 4) imports
const imps = [
  "androidx.compose.ui.graphics.graphicsLayer",
  "androidx.compose.ui.graphics.drawscope.withTransform",
  "androidx.compose.ui.graphics.drawscope.rotate",
  "androidx.compose.runtime.rememberCoroutineScope",
  "androidx.compose.runtime.LaunchedEffect",
  "androidx.compose.runtime.getValue",
  "androidx.compose.runtime.setValue",
  "androidx.compose.runtime.mutableStateOf",
  "androidx.compose.runtime.remember",
  "androidx.compose.foundation.clickable",
  "androidx.compose.foundation.border",
  "androidx.compose.foundation.background",
  "androidx.compose.ui.draw.clip",
  "kotlinx.coroutines.launch"
];
const im = /^import .*$/m.exec(s);
if (!im) fail("no import block found");
const add = imps.filter((x) => !s.includes("import " + x + "\n")).map((x) => "import " + x + "\n").join("");
s = s.slice(0, im.index) + add + s.slice(im.index);

const after = [bal(s, "{", "}"), bal(s, "(", ")")];
if (after[0] !== before[0] || after[1] !== before[1]) fail("bracket balance changed, nothing written");
const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
fs.copyFileSync(file, file + ".bak-v2-" + stamp);
fs.writeFileSync(file, s);
console.log("patched OK. Backup: " + file + ".bak-v2-" + stamp);
