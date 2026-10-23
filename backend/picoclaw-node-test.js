const { spawn } = require("node:child_process");
const path = require("node:path");

const home = process.env.HOME;
const message =
  "ECLIPSEVEX_PICOCLAW_NODE_OK";

const child = spawn(
  "termux-chroot",
  [
    path.join(home, "picoclaw", "picoclaw"),
    "agent",
    "--session=eclipsevex-node-test",
    `--message=${message}`
  ],
  {
    cwd: path.join(home, "picoclaw"),
    shell: false,
    stdio: ["ignore", "pipe", "pipe"]
  }
);

let stdout = "";
let stderr = "";

child.stdout.on("data", chunk => {
  stdout += chunk.toString();
});

child.stderr.on("data", chunk => {
  stderr += chunk.toString();
});

const timeout = setTimeout(() => {
  console.error("Timed out after 90 seconds");
  child.kill("SIGTERM");
}, 90000);

child.on("error", error => {
  clearTimeout(timeout);
  console.error("SPAWN_ERROR:", error.message);
  process.exitCode = 1;
});

child.on("close", code => {
  clearTimeout(timeout);
  console.log("EXIT_CODE:", code);
  console.log("STDOUT:");
  console.log(stdout.slice(-4000));

  if (stderr.trim()) {
    console.log("STDERR:");
    console.log(stderr.slice(-2000));
  }
});
