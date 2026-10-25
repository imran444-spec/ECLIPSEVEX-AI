// server.js - Express server with POST /chat/stream SSE endpoint and tool-calling loop

const express = require('express');
const http = require('http');
const { handleChatStream } = require('./services/conversations');

const app = express();
app.use(express.json());

// Streaming chat endpoint using Server-Sent Events (SSE)
app.post('/chat/stream', (req, res) => {
  handleChatStream(req, res);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
