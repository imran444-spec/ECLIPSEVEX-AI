const { spawn } = require('child_process');
const path = require('path');

const WRAPPER = path.join(process.env.HOME || '/data/data/com.termux/files/home', 'bin', 'copilot-run');
const DEFAULT_TIMEOUT_MS = 5 * 60 * 1000;
const MAX_PROMPT_CHARS = 4000;
const SAFE_NAME = /^[A-Za-z0-9._-]+$/;

const TOOL_LINE = /^\s*(\/|\$|\{\}|[A-Z]{1,3})\s+(Read|Search|Shell|Edit|Create|Write|List|Fetch|Run|Check)\b.*$/;
const NOISE_LINE = /^\s*(proot warning:.*|.*sanitize binding.*|[❯>]?\s*Thought for .*)$/;
const FOOTER = /\n*\s*Changes\s+\+\d+\s+-\d+[\s\S]*$/;

function makeFilter() {
  let footerSeen = false;
  let started = false;
  return function filter(text) {
    if (footerSeen) return '';
    const m = text.match(FOOTER);
    if (m) { footerSeen = true; text = text.slice(0, m.index); }
    let out = text.split('\n').filter(l => !TOOL_LINE.test(l) && !NOISE_LINE.test(l)).join('\n');
    if (!started) {
      out = out.replace(/^\s+/, '');
      if (out) started = true;
    }
    return out;
  };
}

function runCopilot(project, prompt, opts = {}) {
  return new Promise((resolve, reject) => {
    if (!SAFE_NAME.test(project || '') || project.includes('..')) {
      return reject(new Error('Invalid project name'));
    }
    if (!prompt || typeof prompt !== 'string' || prompt.length > MAX_PROMPT_CHARS) {
      return reject(new Error('Invalid or too long prompt'));
    }
    const child = spawn(WRAPPER, [project, prompt], { stdio: ['ignore', 'pipe', 'pipe'] });
    const filter = makeFilter();
    let output = '';
    const onChunk = (buf) => {
      const text = filter(buf.toString());
      if (!text) return;
      output += text;
      if (opts.onData) opts.onData(text);
    };
    child.stdout.on('data', onChunk);
    child.stderr.on('data', onChunk);
    const timer = setTimeout(() => {
      child.kill('SIGTERM');
      reject(new Error('Copilot timed out'));
    }, opts.timeoutMs || DEFAULT_TIMEOUT_MS);
    child.on('error', (err) => { clearTimeout(timer); reject(err); });
    child.on('close', (code) => { clearTimeout(timer); resolve({ code, output: output.trim() }); });
  });
}

module.exports = { runCopilot };
