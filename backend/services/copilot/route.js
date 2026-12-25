const { runCopilot } = require('./index');

function isOwner(req) {
  const owner = String(process.env.ECLIPSE_SANDBOX_OWNER || '').trim().toLowerCase();
  if (!owner || !req.user) return false;
  const id = String(req.user.id || '').toLowerCase();
  const email = String(req.user.email || '').toLowerCase();
  return owner === id || owner === email;
}

module.exports = function registerCopilotRoute(app, requireAuth) {
  app.post('/api/copilot', requireAuth, async (req, res) => {
    if (!isOwner(req)) {
      return res.status(403).json({ success: false, error: 'Owner only' });
    }
    const { project = 'ECLIPSEVEX-AI', prompt } = req.body || {};
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    try {
      const { code } = await runCopilot(project, prompt, {
        onData: (t) => res.write('data: ' + JSON.stringify({ text: t }) + '\n\n'),
      });
      res.write('data: ' + JSON.stringify({ done: true, code }) + '\n\n');
    } catch (e) {
      res.write('data: ' + JSON.stringify({ error: e.message }) + '\n\n');
    }
    res.end();
  });
};
