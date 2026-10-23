const fs = require("fs");
const path = require("path");

const kotlinFile = path.join(
  __dirname,
  "app/src/main/java/com/eclipsevex/ai/MainActivity.kt"
);

let source = fs.readFileSync(kotlinFile, "utf8");

function removeFunction(source, functionName) {
  const declaration = `private fun ${functionName}(`;
  const start = source.indexOf(declaration);

  if (start === -1) {
    throw new Error(`${functionName}: declaration not found`);
  }

  // Ensure there is exactly one declaration.
  if (source.indexOf(declaration, start + declaration.length) !== -1) {
    throw new Error(`${functionName}: multiple declarations found`);
  }

  // Find the next top-level private function.
  const nextPrivate = /^private\s+(?:suspend\s+)?fun\s+\w+\s*\(/gm;
  nextPrivate.lastIndex = start + declaration.length;

  const nextMatch = nextPrivate.exec(source);

  if (!nextMatch) {
    throw new Error(
      `${functionName}: next top-level private function not found`
    );
  }

  const end = nextMatch.index;
  const block = source.slice(start, end);

  if (block.length > 100000) {
    throw new Error(
      `${functionName}: refusing to remove ${block.length} characters`
    );
  }

  console.log(
    `Removing ${functionName}: ${block.length} characters`
  );

  return source.slice(0, start) + source.slice(end);
}

// Remove the obsolete local detector first.
source = removeFunction(
  source,
  "isEclipseVideoRequest"
);

// Remove the obsolete direct video generator.
source = removeFunction(
  source,
  "generateEclipseVideo"
);

// Final safety verification.
if (source.includes("private fun isEclipseVideoRequest(")) {
  throw new Error("Safety check failed: video detector remains");
}

if (source.includes("private fun generateEclipseVideo(")) {
  throw new Error("Safety check failed: video generator remains");
}

// Create backup only after all safety checks pass.
const backupFile =
  `${kotlinFile}.before-obsolete-video-cleanup`;

if (!fs.existsSync(backupFile)) {
  fs.copyFileSync(kotlinFile, backupFile);
  console.log(`Backup created: ${backupFile}`);
} else {
  console.log(`Backup already exists: ${backupFile}`);
}

fs.writeFileSync(kotlinFile, source, "utf8");

console.log("");
console.log("SUCCESS: obsolete Android video functions removed.");
