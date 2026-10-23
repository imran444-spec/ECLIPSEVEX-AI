async function generateResponse({ message, model }) {
  return {
    response:
      "ECLIPSEVEX AI received your message through the AI provider layer. Real AI providers will be connected next.",
    provider: "mock",
    model,
  };
}

module.exports = {
  generateResponse,
};
