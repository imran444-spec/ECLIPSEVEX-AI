#!/usr/bin/env python3
import os, re, sys, glob

def read(p):
    try:
        return open(p, encoding="utf-8", errors="ignore").read()
    except Exception:
        return ""

args = sys.argv[1:]
expect = []
if "--expect" in args:
    i = args.index("--expect")
    if i + 1 < len(args):
        expect = [x.strip().lower() for x in args[i + 1].split(",") if x.strip()]
    del args[i:i + 2]
proj = os.path.abspath(args[0]) if args else os.getcwd()
req = " ".join(args[1:]).lower()

mans = [p for p in glob.glob(proj + "/**/src/main/AndroidManifest.xml", recursive=True) if "/build/" not in p]
if not mans:
    print("No AndroidManifest.xml under", proj)
    sys.exit(2)
mp = mans[0]
mf = read(mp)
app_dir = mp.split("/src/main/")[0]
srcs = []
for ext in ("kt", "java"):
    srcs += glob.glob(app_dir + "/src/main/**/*." + ext, recursive=True)
code = "\n".join(read(p) for p in srcs)
gradle = read(app_dir + "/build.gradle.kts") + read(app_dir + "/build.gradle")
m = re.search(r"targetSdk\s*=?\s*(\d+)", gradle)
target = int(m.group(1)) if m else 34
perms = set(re.findall(r'<uses-permission[^>]*android:name="([^"]+)"', mf))
short = {p.split(".")[-1] for p in perms}
out = []

def need(cond, name):
    out.append(("PASS" if cond else "FAIL", name))

def warn(name):
    out.append(("WARN", name))

def blocks(tag):
    res = []
    for mm in re.finditer(r"<%s\b[^>]*>" % tag, mf):
        if mm.group(0).endswith("/>"):
            res.append(mm.group(0))
        else:
            e = mf.find("</%s>" % tag, mm.end())
            res.append(mf[mm.start(): (e + len(tag) + 3) if e >= 0 else mm.end()])
    return res

classes = {}
for mm in re.finditer(r"\bclass\s+(\w+)\s*(?:\([^)]*\))?\s*(?::\s*([^{\n]+))?", code):
    classes[mm.group(1)] = mm.group(2) or ""

declared = set()
for tag in ("activity", "service", "receiver"):
    for b in blocks(tag):
        nm = re.search(r'android:name="([^"]+)"', b)
        if not nm:
            continue
        raw = nm.group(1)
        simple = raw.split(".")[-1]
        declared.add(simple)
        local = raw.startswith(".") or "." not in raw
        if local or simple in classes:
            need(simple in classes, "manifest <%s> %s has a class in the code" % (tag, simple))

for n, sup in classes.items():
    if re.search(r"\b(\w*Service|BroadcastReceiver)\s*\(", sup) and n not in declared:
        need(False, "class %s is a Service/Receiver but is not declared in the manifest" % n)

need("android.intent.category.LAUNCHER" in mf, "a launcher activity exists")

DANGER = "RECORD_AUDIO CAMERA READ_CONTACTS WRITE_CONTACTS CALL_PHONE READ_PHONE_STATE ACCESS_FINE_LOCATION ACCESS_COARSE_LOCATION READ_EXTERNAL_STORAGE WRITE_EXTERNAL_STORAGE POST_NOTIFICATIONS READ_MEDIA_IMAGES READ_MEDIA_VIDEO READ_MEDIA_AUDIO SEND_SMS READ_SMS READ_CALENDAR BLUETOOTH_CONNECT BLUETOOTH_SCAN BODY_SENSORS".split()
has_req = any(k in code for k in ("requestPermissions", "RequestPermission", "RequestMultiplePermissions"))
for p in DANGER:
    if p in short:
        need(has_req and p in code, "runtime request for " + p)

USES = [
    ("INTERNET", r"HttpURLConnection|OkHttp|Retrofit|openConnection|WebView"),
    ("RECORD_AUDIO", r"SpeechRecognizer|AudioRecord|MediaRecorder"),
    ("READ_CONTACTS", r"ContactsContract"),
    ("CALL_PHONE", r"ACTION_CALL\b"),
    ("CAMERA", r"ProcessCameraProvider|CameraManager"),
    ("ACCESS_FINE_LOCATION|ACCESS_COARSE_LOCATION", r"LocationManager|FusedLocation"),
]
for alt, rx in USES:
    if re.search(rx, code):
        need(any(a in short for a in alt.split("|")), "code uses an API that needs " + alt)

overlay = ("WindowManager" in code and re.search(r"TYPE_APPLICATION_OVERLAY|TYPE_PHONE|\.addView\(", code)) or re.search(r"overlay|floating", req)
if overlay:
    need("WindowManager" in code, "overlay: WindowManager code exists")
    if "TYPE_ACCESSIBILITY_OVERLAY" not in code:
        need("SYSTEM_ALERT_WINDOW" in short, "overlay: SYSTEM_ALERT_WINDOW in the manifest")
        need("canDrawOverlays" in code, "overlay: canDrawOverlays is checked")
        need("ACTION_MANAGE_OVERLAY_PERMISSION" in code, "overlay: user is sent to the overlay settings screen")

fg = "startForeground" in code or re.search(r"foreground service|24/7|always listening|keep listening|in the background|background service", req)
if fg:
    need("startForeground" in code, "foreground service: startForeground() is called")
    need("FOREGROUND_SERVICE" in short, "foreground service: FOREGROUND_SERVICE permission")
    types = re.findall(r'foregroundServiceType="([^"]+)"', mf)
    need(bool(types), "foreground service: foregroundServiceType declared on the <service>")
    if target >= 34:
        for grp in types:
            for t in grp.split("|"):
                perm = "FOREGROUND_SERVICE_" + re.sub(r"([a-z])([A-Z])", r"\1_\2", t.strip()).upper()
                need(perm in short, "foreground service: " + perm)
    if target >= 33:
        need("POST_NOTIFICATIONS" in short, "foreground service: POST_NOTIFICATIONS declared")
    need("NotificationChannel" in code, "foreground service: notification channel created")

for b in blocks("service"):
    if "BIND_ACCESSIBILITY_SERVICE" in b:
        mm = re.search(r'android:resource="@xml/(\w+)"', b)
        need(bool(mm) and os.path.exists(os.path.join(app_dir, "src/main/res/xml", mm.group(1) + ".xml")), "accessibility: config xml exists")
        need("ACTION_ACCESSIBILITY_SETTINGS" in code, "accessibility: user is sent to the Accessibility settings screen")
if "BIND_ACCESSIBILITY_SERVICE" in perms:
    warn("BIND_ACCESSIBILITY_SERVICE is declared as uses-permission; it belongs only on the <service>")

if re.search(r"hey siri|hi siri|wake ?word|hotword|hey google|always listening", req):
    eng = re.search(r"porcupine|vosk|openwakeword|pocketsphinx|snowboy", code + gradle, re.I)
    need(bool(eng), "wake word: a real engine is present (SpeechRecognizer alone is unreliable in the background)")

low = code.lower()
for k in expect:
    need(k in low, "feature evidence: '%s' appears in the code" % k)

fails = 0
print("manifest: %s | targetSdk %s | %d source files" % (mp, target, len(srcs)))
for lvl, name in out:
    print("%-4s %s" % (lvl, name))
    fails += lvl == "FAIL"
print("RESULT: %d failed, %d passed" % (fails, sum(1 for l, _ in out if l == "PASS")))
sys.exit(1 if fails else 0)
