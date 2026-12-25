"use strict";

function classifyFast(message, files = []) {
  const text = String(message || "").trim().toLowerCase();

  if (files.length > 0) return "file_analysis";
  if (!text) return "general_chat";

  // Greetings and simple conversational messages.
  const normalized = text
    .replace(/[!?.,;:]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (
    /^(hi|hello|hey|good morning|good afternoon|good evening|thanks|thank you|bye|goodbye|how are you|hi how are you)$/.test(normalized)
  ) {
    return "general_chat";
  }

  // Explicit file-analysis requests.
  if (
    /\b(analy[sz]e|inspect|summari[sz]e|read|review|extract)\b.{0,80}\b(file|document|pdf|spreadsheet|uploaded attachment)\b/i.test(text)
  ) {
    return "file_analysis";
  }

  // Existing-video analysis.
  if (
    /\b(analy[sz]e|review|describe|summari[sz]e|inspect)\b.{0,50}\b(existing\s+)?video\b/i.test(text)
  ) {
    return "video_analysis";
  }

  // Explicit video generation.
  if (
    /\b(generate|render|produce|create|make)\b.{0,70}\b(video|clip|mp4|movie)\b/i.test(text) && /* ECLIPSE_VIDEO_1 */
    !/\b(how to|how can i|how do i|ideas|plan|planning|strategy|workflow|script|schedule|advice|tips)\b/i.test(text)
  ) {
    return "video_generation";
  }

  // Video planning.
  if (
    /\b(video|videos|animation|clip)\b/i.test(text) &&
    /\b(plan|planning|ideas|strategy|workflow|script|schedule|advice|tips)\b/i.test(text)
  ) {
    return "video_planning";
  }

    // Image search / photo viewing / Banglish intents (photo, chobi, dekhao, image, picture)
  if (/\b(photo|chobi|dekhao|image|picture|pic|pics)\b/i.test(text)) {
    return "image_generation";
  }

// Image generation.
  if (
    /\b(generate|create|make|draw)\b.{0,60}\b(image|picture|illustration|artwork)\b/i.test(text)
  ) {
    return "image_generation";
  }

  // Coding.
  if (
    /\b(debug|compile|programming|javascript|typescript|python|java|kotlin|html|css|sql|stack trace|syntax error)\b/i.test(text) ||
    /\b(write|fix|review|explain|modify|implement)\b.{0,50}\b(code|function|class|api|script|bug|error)\b/i.test(text)
  ) {
    return "coding";
  }

  // Explicit research.
  if (
    /\b(research|investigate|find sources|compare sources|latest news|today.s news|current news|browse the web|search the internet)\b/i.test(text)
  ) {
    return "research";
  }

  // Ordinary questions and explanations do not need a slow
  // external intent-classification request.
  if (
    /^(explain|describe|define|what is|what are|who is|who are|why is|why are|how does|how do|how can|tell me about|teach me|summari[sz]e|give me an overview)\b/i.test(text)
  ) {
    return "general_chat";
  }

  // Most ordinary conversational questions can use the fast path.
  // Leave requests involving specialized actions to Haystack.
  if (
    !/\b(video|videos|animation|clip|image generation|generate an image|create an image|draw|upload|attachment|file|document|spreadsheet|pdf|repository|codebase|terminal|execute|run a command|deploy|install|debug|compile|programming|javascript|typescript|python|kotlin|java|html|css|sql|api|tool|browse|search the web|research|investigate)\b/i.test(text) &&
    text.length <= 500
  ) {
    return "general_chat";
  }

  // Unclear specialized requests retain the existing semantic classifier.
  return null;
}

module.exports = { classifyFast };
