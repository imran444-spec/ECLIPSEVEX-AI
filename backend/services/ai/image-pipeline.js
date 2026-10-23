"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFile } = require("child_process");
const { promisify } = require("util");
const axios = require("axios");
const dns = require("node:dns").promises;
const net = require("node:net");

const execFileAsync = promisify(execFile);
const PYTHON = "/data/data/com.termux/files/usr/bin/python";
const RENDERER = path.join(__dirname, "meme-renderer.py");
const MAX_SOURCE_BYTES = 25 * 1024 * 1024;

const MAX_REDIRECTS = 4;

function isPublicIPv4(ip) {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some(n => n < 0 || n > 255)) return false;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
  if (a === 100 && b >= 64 && b <= 127) return false;
  if (a === 169 && b === 254) return false;
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (a === 192 && b === 168) return false;
  if (a === 192 && b === 0) return false;
  if (a === 198 && (b === 18 || b === 19)) return false;
  if (a === 198 && b === 51) return false;
  if (a === 203 && b === 0) return false;
  return true;
}

function isPublicIPv6(ip) {
  const s = ip.toLowerCase().split("%")[0];
  if (s === "::" || s === "::1") return false;
  if (s.startsWith("fc") || s.startsWith("fd") || s.startsWith("fe8") ||
      s.startsWith("fe9") || s.startsWith("fea") || s.startsWith("feb") ||
      s.startsWith("ff")) return false;

  if (s.startsWith("::ffff:")) {
    const mapped = s.slice(7);
    if (net.isIP(mapped) === 4) return isPublicIPv4(mapped);
    return false;
  }
  return s.startsWith("2") || s.startsWith("3");
}

async function validateImageUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Image provider returned an invalid image URL");
  }

  if (url.protocol !== "https:" || url.username || url.password ||
      !url.hostname || url.hostname.endsWith(".") ||
      url.hostname === "localhost" ||
      url.hostname.endsWith(".localhost") ||
      url.hostname.endsWith(".local")) {
    throw new Error("Image provider returned a disallowed image URL");
  }

  const literalType = net.isIP(url.hostname);
  let addresses;

  if (literalType) {
    addresses = [{ address: url.hostname, family: literalType }];
  } else {
    try {
      addresses = await dns.lookup(url.hostname, { all: true, verbatim: true });
    } catch {
      throw new Error("Image URL hostname could not be resolved");
    }
  }

  if (!addresses.length || addresses.some(record => {
    if (record.family === 4) return !isPublicIPv4(record.address);
    if (record.family === 6) return !isPublicIPv6(record.address);
    return true;
  })) {
    throw new Error("Image URL resolves to a non-public address");
  }

  return url;
}

async function downloadImage(value) {
  let url = value;

  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
    const validated = await validateImageUrl(url);

    const response = await axios.get(validated.href, {
      responseType: "arraybuffer",
      timeout: 60000,
      maxContentLength: MAX_SOURCE_BYTES,
      maxBodyLength: MAX_SOURCE_BYTES,
      maxRedirects: 0,
      validateStatus: status => status >= 200 && status < 300,
      headers: { Accept: "image/png,image/jpeg,image/webp,image/*" }
    }).catch(error => {
      if (error.response && [301, 302, 303, 307, 308].includes(error.response.status)) {
        return error.response;
      }
      throw error;
    });

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      if (redirects === MAX_REDIRECTS) {
        throw new Error("Image URL exceeded the redirect limit");
      }
      const location = response.headers && response.headers.location;
      if (typeof location !== "string" || !location) {
        throw new Error("Image URL returned an invalid redirect");
      }
      url = new URL(location, validated).href;
      continue;
    }

    const bytes = Buffer.from(response.data);
    if (!bytes.length || bytes.length > MAX_SOURCE_BYTES) {
      throw new Error("Downloaded image is empty or exceeds the size limit");
    }
    return bytes;
  }

  throw new Error("Image download failed");
}

async function processGeneratedImage({
  generated,
  prompt,
  width = 1024,
  height = 1024,
  topText = "",
  bottomText = ""
}) {
  if (!generated || typeof generated !== "object") {
    throw new Error("Image provider returned no image data");
  }

  const workDir = await fs.promises.mkdtemp(
    path.join(os.homedir(), ".eclipsevex-image-")
  );

  const inputPath = path.join(workDir, "input-image");
  const outputPath = path.join(workDir, "processed.png");

  try {
    let bytes;

    if (typeof generated.b64_json === "string" && generated.b64_json) {
      const encoded = generated.b64_json.replace(/\s/g, "");

      if (
        encoded.length > Math.ceil(MAX_SOURCE_BYTES * 4 / 3) ||
        !/^[A-Za-z0-9+/]*={0,2}$/.test(encoded)
      ) {
        throw new Error("Generated image contains invalid or oversized base64 data");
      }

      bytes = Buffer.from(encoded, "base64");

      if (!bytes.length || bytes.length > MAX_SOURCE_BYTES) {
        throw new Error("Generated image is empty or exceeds the size limit");
      }
    } else if (typeof generated.url === "string" && generated.url) {
      bytes = await downloadImage(generated.url);
    } else {
      throw new Error("Image provider returned no usable image");
    }

    await fs.promises.writeFile(inputPath, bytes, { mode: 0o600 });

    const args = [
      RENDERER,
      "--input", inputPath,
      "--output", outputPath
    ];

    if (typeof topText === "string" && topText.trim()) {
      args.push("--top", topText.trim().slice(0, 500));
    }

    if (typeof bottomText === "string" && bottomText.trim()) {
      args.push("--bottom", bottomText.trim().slice(0, 500));
    }

    await execFileAsync(PYTHON, args, {
      timeout: 60000,
      maxBuffer: 1024 * 1024
    });

    const outputStat = await fs.promises.stat(outputPath);

    if (!outputStat.isFile() || outputStat.size === 0) {
      throw new Error("Image processor produced no output");
    }

    if (outputStat.size > MAX_SOURCE_BYTES) {
      throw new Error("Processed image exceeds the size limit");
    }

    const processed = await fs.promises.readFile(outputPath);

    return {
      dataUrl: `data:image/png;base64,${processed.toString("base64")}`,
      mimeType: "image/png",
      size: processed.length
    };
  } finally {
    await fs.promises.rm(workDir, {
      recursive: true,
      force: true
    }).catch(() => {});
  }
}

module.exports = { processGeneratedImage };
