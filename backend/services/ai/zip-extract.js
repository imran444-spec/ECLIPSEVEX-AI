const fsp = require("fs").promises;
const os = require("os");
const path = require("path");
const { execFile } = require("child_process");

async function eclipseExtractZip(file) {
  const name = file.originalname || "archive.zip";
  const run = (args) => new Promise((resolve, reject) =>
    execFile("unzip", args, { timeout: 30000, maxBuffer: 5 * 1024 * 1024 },
      (e, out) => (e ? reject(e) : resolve(out))));
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "eclipse-zip-"));
  try {
    const zipPath = path.join(dir, "in.zip");
    await fsp.writeFile(zipPath, file.buffer);
    const listing = await run(["-l", zipPath]);
    const tot = listing.trim().split("\n").pop().trim().match(/^(\d+)\s+(\d+)\s+files?/);
    if (tot && Number(tot[1]) > 100 * 1024 * 1024) {
      return `[ZIP: ${name}] rejected: larger than 100 MB when unpacked.`;
    }
    const dest = path.join(dir, "x");
    await run(["-qq", "-o", zipPath, "-d", dest]);
    const files = [];
    const walk = async (d) => {
      for (const ent of await fsp.readdir(d, { withFileTypes: true })) {
        if (files.length >= 300) return;
        if (["node_modules", ".git", "__pycache__"].includes(ent.name)) continue;
        const full = path.join(d, ent.name);
        if (ent.isDirectory()) await walk(full);
        else if (ent.isFile()) files.push(full);
      }
    };
    await walk(dest);
    const TEXT = /\.(txt|md|py|js|jsx|ts|tsx|json|html|css|kt|java|xml|yml|yaml|toml|sh|sql|csv|gradle|properties)$/i;
    let out = `[ZIP: ${name}] ${files.length} files\n`;
    const sizes = [];
    for (const f of files) {
      const st = await fsp.stat(f);
      sizes.push(st.size);
      out += `- ${path.relative(dest, f)} (${st.size} B)\n`;
    }
    let budget = 120000;
    for (let i = 0; i < files.length && budget > 0; i++) {
      if (!TEXT.test(files[i]) || sizes[i] > 60000) continue;
      const txt = await fsp.readFile(files[i], "utf8");
      out += `\n=== ${path.relative(dest, files[i])} ===\n${txt}`;
      budget -= txt.length;
    }
    return out;
  } catch (e) {
    return `[ZIP: ${name}] could not be unpacked: ${e.message}`;
  } finally {
    await fsp.rm(dir, { recursive: true, force: true });
  }
}
module.exports = { eclipseExtractZip };
