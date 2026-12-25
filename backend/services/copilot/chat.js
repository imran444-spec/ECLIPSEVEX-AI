const { runCopilot } = require('./index');
const PROJECT = process.env.COPILOT_PROJECT || 'ECLIPSEVEX-AI';

function parse(message) {
  const m = /^\s*\/copilot(?:\s+([\s\S]*))?$/i.exec(String(message || ''));
  return m ? String(m[1] || '').trim() : null;
}
function isOwner(req) {
  const owner = String(process.env.ECLIPSE_SANDBOX_OWNER || '').trim().toLowerCase();
  if (!owner || !req.user) return false;
  return owner === String(req.user.id || '').toLowerCase() ||
         owner === String(req.user.email || '').toLowerCase();
}
async function answer(req, prompt) {
  if (!isOwner(req)) return 'Copilot is limited to the server owner.';
  if (!prompt) return 'Usage: /copilot [your question]';
  try {
    const r = await runCopilot(PROJECT, prompt);
    return r.output || 'Copilot returned no answer.';
  } catch (e) {
    return 'Copilot error: ' + e.message;
  }
}
function startSse(res) {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') res.flushHeaders();
}
function sse(res, event) {
  if (!res.writableEnded && !res.destroyed) res.write('data: ' + JSON.stringify(event) + '\n\n');
}
module.exports = { parse, answer, startSse, sse };
