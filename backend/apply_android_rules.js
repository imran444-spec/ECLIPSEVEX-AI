const fs = require("fs");
const file = process.argv[2] || "services/ai/openjarvis.js";
let s = fs.readFileSync(file, "utf8");
if (s.includes("ECLIPSE_ANDROID_BUILD_1")) { console.log("already applied"); process.exit(0); }
const RULES = "ECLIPSE_ANDROID_BUILD_1. ANDROID APP BUILDS. When the user asks for a real Android app, use run_command and never claim success without proof. Steps: 1) If the brief is vague, ask the usual short questions first. 2) With the default workspace folder as cwd, run: eclipse-newapp <FolderName> [package] [App Label]. FolderName uses letters, digits, dash or underscore only. It copies a verified template with its own applicationId. 3) Use file_read on <FolderName>/TEMPLATE_README.md and <FolderName>/app/build.gradle (or build.gradle.kts) and use only the libraries listed there. 4) Write the app with file_write, only under <FolderName>/app/src/main: Kotlin in java/<package path>/, layouts, strings. The package line must equal the namespace in build.gradle. Never use the package com.eclipsevex.ai and never touch any other folder. 5) Run: eclipse-build <FolderName> with run_command, timeout 600 and wait 25. It needs the user to tap Allow in the app, so tell the user to approve it. A build takes 2 to 4 minutes: poll read_output about every 20 seconds until the status is done, failed or timeout. 6) If it fails, read the lines starting with e: in the output, fix only the files they name, and rebuild. Make at most 3 attempts, then show the user the real error. 7) Only when the output contains BUILD SUCCESSFUL, report the APK path the script printed and that a copy is in the Downloads folder. Never claim you installed it. 8) Never run gradle directly. Always use eclipse-build.";
const entry = '\n        { role: "system", content: ' + JSON.stringify(RULES) + ' },';
const anchor = 'Do not redesign." },';
let count = 0, out = "", pos = 0;
for (;;) {
  const i = s.indexOf(anchor, pos);
  if (i < 0) break;
  const end = i + anchor.length;
  out += s.slice(pos, end) + entry;
  pos = end; count++;
}
out += s.slice(pos);
if (count === 0) { console.log("anchor not found, nothing changed"); process.exit(1); }
fs.copyFileSync(file, file + ".bak-android-" + Date.now());
fs.writeFileSync(file, out);
console.log("rule inserted in " + count + " places");
