// services/conversations.js - Core streaming engine, tool execution loop, retry/fallback logic, and tool registry

const fs = require('fs');
const path = require('path');

const toolRegistry = {
  render_html: async ({ title, html }, progressCallback) => {
    progressCallback('Validating HTML structure...');
    if (!html || !html.includes('</html>')) {
      throw new Error('Invalid HTML: missing closing </html> tag');
    }
    progressCallback('Rendering live artifact in workspace...');
    const id = Math.random().toString(16).substring(2, 10);
    const artifactsDir = path.join(__dirname, '../artifacts');
    if (!fs.existsSync(artifactsDir)) {
      fs.mkdirSync(artifactsDir, { recursive: true });
    }
    const filePath = path.join(artifactsDir, `${id}.html`);
    fs.writeFileSync(filePath, html, 'utf8');
    return { id, title, path: filePath, summary: `Successfully rendered artifact "${title}" (${id})` };
  },

  create_file: async ({ filename, content }, progressCallback) => {
    progressCallback(`Preparing to write ${filename}...`);
    const targetPath = path.join(__dirname, '../workspace', filename);
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(targetPath, content, 'utf8');
    progressCallback('File written successfully.');
    return { path: targetPath, summary: `Created file ${filename}` };
  }
};

async function callProviderWithStreaming(provider, messages, tools, onTextDelta, signal) {
  if (signal && signal.destroyed) throw new Error('Client disconnected');
  onTextDelta('Processing your request...');
  return {
    finishReason: 'tool_calls',
    tokens: 45,
    toolCalls: [{
      id: 'tool_' + Date.now(),
      name: 'render_html',
      args: { title: 'Dashboard', html: '<!DOCTYPE html><html><body><h1>Hello World</h1></html>' }
    }]
  };
}

async function handleChatStream(req, res) {
  const { conversationId, messages } = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  let seq = 0;
  const sendEvent = (type, payload) => {
    seq++;
    res.write(`data: ${JSON.stringify({ seq, type, ...payload })}\n\n`);
  };

  const pingInterval = setInterval(() => {
    res.write(': ping\n\n');
  }, 5000);

  req.on('close', () => {
    clearInterval(pingInterval);
  });

  try {
    const messageId = 'msg_' + Date.now();
    sendEvent('message_start', { messageId });

    let currentMessages = [...(messages || [])];
    let toolRounds = 0;
    const MAX_TOOL_ROUNDS = 8;
    let finalAnswerText = '';
    let lastFinishReason = '';
    let totalTokens = 0;

    while (toolRounds < MAX_TOOL_ROUNDS) {
      if (req.socket.destroyed) break;

      let providerResponse = null;
      let attempt = 0;
      const maxAttempts = 2;
      let providerSuccess = false;

      while (attempt < maxAttempts && !providerSuccess) {
        attempt++;
        try {
          providerResponse = await callProviderWithStreaming(
            'primary',
            currentMessages,
            Object.keys(toolRegistry),
            (text) => {
              finalAnswerText += text;
              sendEvent('text_delta', { text });
            },
            req.socket
          );
          providerSuccess = true;
        } catch (err) {
          if (attempt < maxAttempts) {
            sendEvent('retry', { attempt, max: maxAttempts, reason: err.message });
          } else {
            try {
              providerResponse = await callProviderWithStreaming(
                'fallback',
                currentMessages,
                Object.keys(toolRegistry),
                (text) => {
                  finalAnswerText += text;
                  sendEvent('text_delta', { text });
                },
                req.socket
              );
              providerSuccess = true;
            } catch (fallbackErr) {
              sendEvent('error', { code: 'PROVIDER_FAILURE', message: fallbackErr.message, retryable: false });
              clearInterval(pingInterval);
              res.end();
              return;
            }
          }
        }
      }

      lastFinishReason = providerResponse.finishReason;
      totalTokens += providerResponse.tokens || 0;

      if (providerResponse.toolCalls && providerResponse.toolCalls.length > 0) {
        toolRounds++;
        for (const call of providerResponse.toolCalls) {
          sendEvent('tool_start', { id: call.id, name: call.name, args: call.args });
          
          const startTime = Date.now();
          const toolFn = toolRegistry[call.name];

          if (!toolFn) {
            const ms = Date.now() - startTime;
            sendEvent('tool_end', { id: call.id, ok: false, summary: `Tool ${call.name} not found`, ms });
            currentMessages.push({ role: 'tool', tool_call_id: call.id, content: `Error: Tool not found` });
            continue;
          }

          try {
            const timeoutPromise = new Promise((_, reject) =>
              setTimeout(() => reject(new Error('Tool execution timeout (60s)')), 60000)
            );

            const executionPromise = toolFn(call.args, (note) => {
              sendEvent('tool_progress', { id: call.id, note });
            });

            const result = await Promise.race([executionPromise, timeoutPromise]);
            const ms = Date.now() - startTime;

            sendEvent('tool_end', { id: call.id, ok: true, summary: result.summary, ms });
            currentMessages.push({ role: 'tool', tool_call_id: call.id, content: JSON.stringify(result) });
          } catch (toolErr) {
            const ms = Date.now() - startTime;
            sendEvent('tool_end', { id: call.id, ok: false, summary: toolErr.message, ms });
            currentMessages.push({ role: 'tool', tool_call_id: call.id, content: `Error: ${toolErr.message}` });
          }
        }
      } else {
        break;
      }
    }

    if (!finalAnswerText.trim() && toolRounds === 0) {
      sendEvent('error', { code: 'EMPTY_RESPONSE', message: 'Model returned empty response without tool calls', retryable: true });
      clearInterval(pingInterval);
      res.end();
      return;
    }

    sendEvent('done', { finishReason: lastFinishReason, tokens: totalTokens });
  } catch (err) {
    sendEvent('error', { code: 'STREAM_ERROR', message: err.message, retryable: false });
  } finally {
    clearInterval(pingInterval);
    res.end();
  }
}

module.exports = { handleChatStream, toolRegistry };
