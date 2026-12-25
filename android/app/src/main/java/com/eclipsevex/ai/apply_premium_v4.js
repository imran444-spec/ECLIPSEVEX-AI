// Usage: node apply_premium_v4.js [MainActivity.kt]
const fs = require("fs");
const file = process.argv[2] || "MainActivity.kt";
let s = fs.readFileSync(file, "utf8");
const fail = (m) => { console.log(m); process.exit(1); };
if (s.includes("ECLIPSE_PREMIUM_V4")) { console.log("already applied"); process.exit(0); }
if (!s.includes("ECLIPSE_PREMIUM_V3")) fail("run apply_premium_v3.js first");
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
function funRange(sig) {
  const a = s.indexOf(sig);
  if (a < 0) return null;
  if (s.indexOf(sig, a + 1) >= 0) fail(sig + " found more than once");
  const pe = matchClose(s, s.indexOf("(", a), "(", ")");
  const bo = pe < 0 ? -1 : s.indexOf("{", pe);
  const be = bo < 0 ? -1 : matchClose(s, bo, "{", "}");
  if (be < 0) fail("could not find the end of " + sig);
  let start = a;
  const head = s.slice(0, a).replace(/\s+$/, "");
  if (head.endsWith("@Composable")) start = head.length - "@Composable".length;
  return [start, be + 1];
}
function replaceFun(sig, text) {
  const r = funRange(sig);
  if (!r) fail(sig + " not found");
  s = s.slice(0, r[0]) + text + s.slice(r[1]);
}
function patchFun(sig, pairs) {
  const r = funRange(sig);
  if (!r) fail(sig + " not found");
  let t = s.slice(r[0], r[1]);
  for (const [a, b] of pairs) {
    if (!t.includes(a)) { console.log("warn: not found in " + sig + ": " + a); continue; }
    t = t.split(a).join(b);
  }
  s = s.slice(0, r[0]) + t + s.slice(r[1]);
}

const ORB = `// ECLIPSE_PREMIUM_V4
@Composable
private fun EclipseSendOrb(active: Boolean, busy: Boolean) {
    val transition = rememberInfiniteTransition(label = "sendGlow")
    val breathe by transition.animateFloat(
        initialValue = 0.5f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = if (busy) 650 else 1800, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "sendBreathe"
    )
    val ripple by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2200, easing = LinearEasing)
        ),
        label = "sendRipple"
    )
    val orbit by transition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 4000, easing = LinearEasing)
        ),
        label = "sendOrbit"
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
    Box(modifier = Modifier.size(36.dp), contentAlignment = Alignment.Center) {
        androidx.compose.foundation.Canvas(modifier = Modifier.requiredSize(56.dp)) {
            val c = center
            val glowR = size.minDimension / 2f
            val disc = 15.dp.toPx()
            if (level > 0f) {
                drawCircle(
                    brush = androidx.compose.ui.graphics.Brush.radialGradient(
                        colors = listOf(
                            purple.copy(alpha = 0.9f * breathe * level),
                            Color.Transparent
                        ),
                        center = c,
                        radius = glowR
                    ),
                    radius = glowR,
                    center = c
                )
            }
            if (level > 0f && !busy) {
                drawCircle(
                    color = Color(0xFFA78BFA).copy(alpha = (1f - ripple) * 0.6f * level),
                    radius = disc + (glowR - disc) * ripple,
                    center = c,
                    style = androidx.compose.ui.graphics.drawscope.Stroke(width = 1.5.dp.toPx())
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
                brush = androidx.compose.ui.graphics.Brush.radialGradient(
                    colors = listOf(Color.White.copy(alpha = 0.35f * level), Color.Transparent),
                    center = androidx.compose.ui.geometry.Offset(c.x - disc * 0.3f, c.y - disc * 0.4f),
                    radius = disc
                ),
                radius = disc,
                center = c
            )
            drawCircle(
                color = Color(0xFFC4B5FD).copy(alpha = 0.5f * level),
                radius = disc,
                center = c,
                style = androidx.compose.ui.graphics.drawscope.Stroke(width = 1.dp.toPx())
            )
            if (level > 0f && !busy) {
                val ro = disc + 3.dp.toPx()
                rotate(orbit, c) {
                    drawArc(
                        color = Color(0xFFC4B5FD).copy(alpha = 0.9f * level),
                        startAngle = 0f,
                        sweepAngle = 120f,
                        useCenter = false,
                        topLeft = androidx.compose.ui.geometry.Offset(c.x - ro, c.y - ro),
                        size = androidx.compose.ui.geometry.Size(ro * 2f, ro * 2f),
                        style = androidx.compose.ui.graphics.drawscope.Stroke(
                            width = 2.dp.toPx(),
                            cap = androidx.compose.ui.graphics.StrokeCap.Round
                        )
                    )
                }
            }
            if (busy) {
                val rb = disc + 4.dp.toPx()
                rotate(spin, c) {
                    drawArc(
                        color = Color.White.copy(alpha = 0.95f),
                        startAngle = 0f,
                        sweepAngle = 100f,
                        useCenter = false,
                        topLeft = androidx.compose.ui.geometry.Offset(c.x - rb, c.y - rb),
                        size = androidx.compose.ui.geometry.Size(rb * 2f, rb * 2f),
                        style = androidx.compose.ui.graphics.drawscope.Stroke(
                            width = 2.dp.toPx(),
                            cap = androidx.compose.ui.graphics.StrokeCap.Round
                        )
                    )
                }
            }
            val iconPx = 16.dp.toPx()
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
}
`;

// 1) live orb
replaceFun("private fun EclipseSendOrb(", ORB);

// 2) compact attachment tile
patchFun("private fun EclipseAttachTile(", [
  ["fontSize = 16.sp", "fontSize = 14.sp"],
  ["fontSize = 13.sp", "fontSize = 12.sp"],
  [".size(52.dp)", ".size(40.dp)"],
  ["RoundedCornerShape(16.dp)", "RoundedCornerShape(12.dp)"],
  ["RoundedCornerShape(20.dp)", "RoundedCornerShape(16.dp)"],
  ["EclipseIcon(iconName, Color.White, 28.dp)", "EclipseIcon(iconName, Color.White, 22.dp)"],
  ["EclipseIcon(\"chevron\", EclipseMuted, 20.dp)", "EclipseIcon(\"chevron\", EclipseMuted, 16.dp)"],
  [".padding(vertical = 5.dp)", ".padding(vertical = 4.dp)"],
  [".padding(12.dp)", ".padding(10.dp)"],
  ["Modifier.width(14.dp)", "Modifier.width(12.dp)"]
]);

// 3) compact attachment sheet
patchFun("private fun AttachmentChooserPanel(", [
  ["fontSize = 12.sp", "fontSize = 11.sp"],
  ["fontSize = 13.sp", "fontSize = 12.sp"],
  ["fontSize = 20.sp", "fontSize = 17.sp"],
  [".size(40.dp)", ".size(34.dp)"],
  ["RoundedCornerShape(12.dp)", "RoundedCornerShape(10.dp)"],
  ["EclipseIcon(\"clip\", Color.White, 22.dp)", "EclipseIcon(\"clip\", Color.White, 18.dp)"],
  ["EclipseIcon(\"x\", EclipseMuted, 20.dp)", "EclipseIcon(\"x\", EclipseMuted, 16.dp)"],
  [".padding(start = 20.dp, end = 20.dp, top = 12.dp, bottom = 20.dp)", ".padding(start = 16.dp, end = 16.dp, top = 10.dp, bottom = 14.dp)"],
  ["Modifier.height(10.dp)", "Modifier.height(6.dp)"],
  ["Modifier.height(14.dp)", "Modifier.height(10.dp)"],
  ["Modifier.height(16.dp)", "Modifier.height(12.dp)"]
]);

// 4) smaller paperclip in the input bar
s = s.split('EclipseIcon("clip", EclipsePurple, 24.dp)').join('EclipseIcon("clip", EclipsePurple, 20.dp)');

const after = [bal(s, "{", "}"), bal(s, "(", ")")];
if (after[0] !== before[0] || after[1] !== before[1]) fail("bracket balance changed, nothing written");
const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
fs.copyFileSync(file, file + ".bak-v4-" + stamp);
fs.writeFileSync(file, s);
console.log("patched OK. Backup: " + file + ".bak-v4-" + stamp);
