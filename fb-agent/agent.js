'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), crypto = require('crypto');
try {
  for (const l of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch {}
const { FB_PAGE_ID, FB_PAGE_TOKEN, FB_AGENT_KEY } = process.env;
const PORT = +process.env.FB_AGENT_PORT || 3100;
const GV = process.env.FB_GRAPH_VERSION ? '/' + process.env.FB_GRAPH_VERSION : '';
const AUTO = process.env.FB_AUTO_APPROVE === '1';
const MAX_POSTS = +process.env.FB_MAX_POSTS_PER_DAY || 10;
const MAX_REPLIES = +process.env.FB_MAX_REPLIES_PER_DAY || 40;
const DB = path.join(__dirname, 'data.json');

// ---------- store ----------
function load() { try { return JSON.parse(fs.readFileSync(DB, 'utf8')); } catch { return { paused: false, items: [], log: [] }; } }
function save(d) { const t = DB + '.tmp'; fs.writeFileSync(t, JSON.stringify(d, null, 2)); fs.renameSync(t, DB); }
function log(d, msg) { d.log.push({ t: new Date().toISOString(), msg }); if (d.log.length > 200) d.log.splice(0, d.log.length - 200); }
function upd(id, patch, msg) {
  const d = load(); const it = d.items.find((x) => x.id === id);
  if (it) { Object.assign(it, patch); if (msg) log(d, msg); save(d); }
}

// ---------- Facebook Graph ----------
async function graph(method, p, params = {}) {
  const url = new URL('https://graph.facebook.com' + GV + p);
  const body = new URLSearchParams({ ...params, access_token: FB_PAGE_TOKEN });
  let res;
  if (method === 'GET') { body.forEach((v, k) => url.searchParams.set(k, v)); res = await fetch(url, { signal: AbortSignal.timeout(30000) }); }
  else res = await fetch(url, { method, body, signal: AbortSignal.timeout(30000) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) { const e = j.error || {}; throw new Error('FB ' + res.status + ' code ' + (e.code || '?') + ': ' + (e.message || 'request failed')); }
  return j;
}
const needFb = () => { if (!FB_PAGE_ID || !FB_PAGE_TOKEN) throw new Error('FB_PAGE_ID / FB_PAGE_TOKEN missing in .env'); };

// ---------- scheduler ----------
function capOk(d, type) {
  const since = Date.now() - 864e5;
  const n = d.items.filter((i) => i.type === type && (i.status === 'done' || i.status === 'scheduled') && (i.doneAt || 0) > since).length;
  return n < (type === 'post' ? MAX_POSTS : MAX_REPLIES);
}
let busy = false;
async function tick() {
  if (busy) return; busy = true;
  try {
    const d0 = load(); if (d0.paused) return;
    for (const id of d0.items.filter((i) => i.status === 'approved').map((i) => i.id)) {
      const d = load(); if (d.paused) break;
      const it = d.items.find((x) => x.id === id);
      if (!it || it.status !== 'approved' || !capOk(d, it.type)) continue;
      const now = Date.now();
      try {
        needFb();
        if (it.type === 'reply') {
          const r = await graph('POST', '/' + it.commentId + '/comments', { message: it.text });
          upd(id, { status: 'done', fbId: r.id, doneAt: now }, 'reply ' + id + ' sent');
        } else {
          const wait = it.at ? it.at - now : 0;
          if (wait > 0 && (wait < 11 * 60e3 || wait > 29 * 864e5)) continue; // too close or too far for Facebook scheduling: wait locally
          const p = { message: it.text }; if (it.link) p.link = it.link;
          if (wait > 0) { p.published = 'false'; p.scheduled_publish_time = String(Math.floor(it.at / 1000)); }
          const r = await graph('POST', '/' + FB_PAGE_ID + '/feed', p);
          upd(id, { status: wait > 0 ? 'scheduled' : 'done', fbId: r.id, doneAt: now }, 'post ' + id + (wait > 0 ? ' scheduled on Facebook' : ' published'));
        }
      } catch (e) { upd(id, { status: 'failed', error: e.message }, 'item ' + id + ' failed: ' + e.message); }
    }
  } finally { busy = false; }
}

// ---------- local API ----------
const eq = (a, b) => { a = Buffer.from(String(a)); b = Buffer.from(String(b)); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
async function readBody(req) { let s = ''; for await (const c of req) { s += c; if (s.length > 1e5) throw new Error('body too large'); } return s ? JSON.parse(s) : {}; }

function serve() {
  if (!FB_AGENT_KEY) { console.error('FB_AGENT_KEY missing in .env'); process.exit(1); }
  http.createServer(async (req, res) => {
    try {
      if (!eq(req.headers['x-agent-key'] || '', FB_AGENT_KEY)) return send(res, 401, { error: 'bad key' });
      const u = new URL(req.url, 'http://x'), p = u.pathname, m = req.method;
      if (m === 'GET' && p === '/status') {
        const d = load(); const counts = {};
        d.items.forEach((i) => { counts[i.status] = (counts[i.status] || 0) + 1; });
        return send(res, 200, { paused: d.paused, autoApprove: AUTO, pageConfigured: !!(FB_PAGE_ID && FB_PAGE_TOKEN), counts });
      }
      if (m === 'GET' && p === '/items') {
        const s = u.searchParams.get('status'); const d = load();
        return send(res, 200, d.items.filter((i) => !s || i.status === s).map((i) => ({ ...i, at: i.at ? new Date(i.at).toString() : null })));
      }
      if (m === 'GET' && p === '/log') return send(res, 200, load().log.slice(-50));
      if (m === 'POST' && p === '/draft') {
        const b = await readBody(req);
        if (!['post', 'reply'].includes(b.type)) return send(res, 400, { error: 'type must be post or reply' });
        const text = String(b.text || '').trim();
        if (!text || text.length > 5000) return send(res, 400, { error: 'text required, max 5000 chars' });
        if (b.type === 'reply' && !/^[0-9_]+$/.test(String(b.commentId || ''))) return send(res, 400, { error: 'valid commentId required' });
        if (b.at != null && !Number.isFinite(b.at)) return send(res, 400, { error: 'bad time' });
        const d = load();
        const it = { id: crypto.randomBytes(3).toString('hex'), type: b.type, text, link: b.link || null, commentId: b.commentId || null, at: b.type === 'post' ? (b.at || null) : null, status: AUTO ? 'approved' : 'draft', created: new Date().toISOString() };
        d.items.push(it); log(d, 'drafted ' + it.type + ' ' + it.id); save(d);
        return send(res, 200, it);
      }
      let mm;
      if (m === 'POST' && (mm = p.match(/^\/(approve|reject|retry)\/([0-9a-f]+)$/))) {
        const d = load(); const it = d.items.find((x) => x.id === mm[2]);
        if (!it) return send(res, 404, { error: 'not found' });
        const ok = { approve: ['draft'], reject: ['draft', 'approved'], retry: ['failed'] }[mm[1]];
        if (!ok.includes(it.status)) return send(res, 409, { error: 'cannot ' + mm[1] + ' from status ' + it.status });
        it.status = mm[1] === 'reject' ? 'rejected' : 'approved'; it.error = null; log(d, mm[1] + ' ' + it.id); save(d);
        setTimeout(tick, 100);
        return send(res, 200, it);
      }
      if (m === 'POST' && (p === '/pause' || p === '/resume')) { const d = load(); d.paused = p === '/pause'; log(d, p.slice(1)); save(d); return send(res, 200, { paused: d.paused }); }
      if (m === 'GET' && p === '/fb/posts') { needFb(); const j = await graph('GET', '/' + FB_PAGE_ID + '/posts', { fields: 'id,message,created_time,permalink_url', limit: '10' }); return send(res, 200, j.data); }
      if (m === 'GET' && p === '/fb/scheduled') { needFb(); const j = await graph('GET', '/' + FB_PAGE_ID + '/scheduled_posts', { fields: 'id,message,scheduled_publish_time', limit: '25' }); return send(res, 200, j.data); }
      if (m === 'GET' && (mm = p.match(/^\/fb\/comments\/([0-9_]+)$/))) {
        needFb();
        const j = await graph('GET', '/' + mm[1] + '/comments', { fields: 'id,message,from,created_time,like_count', order: 'reverse_chronological', limit: '25' });
        return send(res, 200, j.data.map((c) => ({ id: c.id, from: c.from && c.from.name, message: c.message, created: c.created_time, likes: c.like_count })));
      }
      send(res, 404, { error: 'unknown route' });
    } catch (e) { send(res, 500, { error: e.message }); }
  }).listen(PORT, '127.0.0.1', () => console.log('fb-agent on 127.0.0.1:' + PORT + (AUTO ? ' (AUTO-APPROVE ON)' : '')));
  setInterval(tick, 30000); setTimeout(tick, 2000);
}

// ---------- CLI ----------
async function cli(a) {
  const call = async (m, p, b) => {
    const r = await fetch('http://127.0.0.1:' + PORT + p, { method: m, headers: { 'x-agent-key': FB_AGENT_KEY || '', 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined });
    const j = await r.json(); if (!r.ok) throw new Error(j.error || r.status); return j;
  };
  const opt = (n) => { const i = a.indexOf('--' + n); return i >= 0 ? a[i + 1] : null; };
  const parseAt = (s) => { if (!s) return null; const t = new Date(s.replace(' ', 'T')).getTime(); if (!Number.isFinite(t)) throw new Error('bad --at, use "YYYY-MM-DD HH:MM"'); return t; };
  const c = a[0]; let out;
  if (c === 'status') out = await call('GET', '/status');
  else if (c === 'draft-post') out = await call('POST', '/draft', { type: 'post', text: a[1], link: opt('link'), at: parseAt(opt('at')) });
  else if (c === 'draft-reply') out = await call('POST', '/draft', { type: 'reply', commentId: a[1], text: a[2] });
  else if (c === 'list') out = await call('GET', '/items' + (a[1] ? '?status=' + a[1] : ''));
  else if (['approve', 'reject', 'retry'].includes(c)) out = await call('POST', '/' + c + '/' + a[1]);
  else if (c === 'pause' || c === 'resume') out = await call('POST', '/' + c);
  else if (c === 'posts') out = await call('GET', '/fb/posts');
  else if (c === 'scheduled') out = await call('GET', '/fb/scheduled');
  else if (c === 'comments') out = await call('GET', '/fb/comments/' + a[1]);
  else if (c === 'log') out = await call('GET', '/log');
  else { console.log('commands: serve | status | posts | scheduled | comments <postId> | draft-post "text" [--at "YYYY-MM-DD HH:MM"] [--link url] | draft-reply <commentId> "text" | list [status] | approve|reject|retry <id> | pause | resume | log'); return; }
  console.log(JSON.stringify(out, null, 2));
}
const args = process.argv.slice(2);
if (args[0] === 'serve') serve(); else cli(args).catch((e) => { console.error('Error:', e.message); process.exit(1); });
