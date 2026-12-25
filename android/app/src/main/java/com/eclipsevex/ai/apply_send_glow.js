// Usage: node apply_send_glow.js [path/to/MainActivity.kt]
// Replaces the plain send arrow circle with a glowing, animated send orb.
const fs = require("fs");
const file = process.argv[2] || "MainActivity.kt";
let s = fs.readFileSync(file, "utf8");
const fail = (m) => { console.log(m); process.exit(1); };
if (s.includes("ECLIPSE_SEND_GLOW")) { console.log("already applied"); process.exit(0); }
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
const ORB = `// ECLIPSE_SEND_GLOW
@Composable
private fun EclipseSendOrb(active: Boolean, busy: Boolean) {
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

`;

// 1) find the old send circle (Box 34.dp containing the arrow)
const needle = 'text = "\u27A4"';
if (s.split(needle).length - 1 !== 1) fail("send arrow found " + (s.split(needle).length - 1) + " times, expected 1");
const ni = s.indexOf(needle);
let bs = -1;
for (let i = s.lastIndexOf("Box(", ni); i >= 0; i = s.lastIndexOf("Box(", i - 1)) {
  if (ni - i > 1500) break;
  if (/[A-Za-z0-9_]/.test(s[i - 1] || " ")) continue;
  if (/^Box\(\s*modifier\s*=\s*Modifier\s*\.size\(34\.dp\)/.test(s.slice(i, i + 120))) { bs = i; break; }
}
if (bs < 0) fail("could not find the 34.dp Box around the send arrow");
const pe = matchClose(s, bs + 3, "(", ")");
const ob = pe < 0 ? -1 : s.indexOf("{", pe);
if (pe < 0 || ob < 0 || !/^\s*$/.test(s.slice(pe + 1, ob))) fail("unexpected shape after Box(...)");
const be = matchClose(s, ob, "{", "}");
if (be < ni) fail("could not find the end of the send Box");
s = s.slice(0, bs) + "EclipseSendOrb(active = canSend || isSending, busy = isSending)" + s.slice(be + 1);

// 2) remove the unused EclipseSendButton from the premium patch, if present
const ex = s.indexOf("private fun EclipseSendButton(");
if (ex >= 0) {
  const pe2 = matchClose(s, s.indexOf("(", ex), "(", ")");
  const bo2 = s.indexOf("{", pe2);
  const be2 = matchClose(s, bo2, "{", "}");
  if (pe2 < 0 || bo2 < 0 || be2 < 0) fail("could not remove EclipseSendButton");
  let st2 = ex;
  const h2 = s.slice(0, ex).replace(/\s+$/, "");
  if (h2.endsWith("@Composable")) st2 = h2.length - "@Composable".length;
  s = s.slice(0, st2) + s.slice(be2 + 1);
}

// 3) add the orb before addSelectedAttachments
const anchor = "private fun addSelectedAttachments(";
if (s.split(anchor).length - 1 !== 1) fail("addSelectedAttachments anchor not found once");
const ai = s.indexOf(anchor);
s = s.slice(0, ai) + ORB + s.slice(ai);

// 4) imports
const imps = [
  "androidx.compose.animation.core.rememberInfiniteTransition",
  "androidx.compose.animation.core.animateFloat",
  "androidx.compose.animation.core.infiniteRepeatable",
  "androidx.compose.animation.core.tween",
  "androidx.compose.animation.core.LinearEasing",
  "androidx.compose.animation.core.RepeatMode",
  "androidx.compose.ui.draw.drawBehind",
  "androidx.compose.ui.graphics.drawscope.scale"
];
const im = /^import .*$/m.exec(s);
if (!im) fail("no import block found");
const add = imps.filter((x) => !s.includes("import " + x + "\n")).map((x) => "import " + x + "\n").join("");
s = s.slice(0, im.index) + add + s.slice(im.index);

const after = [bal(s, "{", "}"), bal(s, "(", ")")];
if (after[0] !== before[0] || after[1] !== before[1]) fail("bracket balance changed, nothing written");
const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
fs.copyFileSync(file, file + ".bak-sendglow-" + stamp);
fs.writeFileSync(file, s);
console.log("patched OK. Backup: " + file + ".bak-sendglow-" + stamp);
