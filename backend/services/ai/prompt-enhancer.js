"use strict";

/**
 * ECLIPSEVEX AI — lightweight image prompt enhancer.
 *
 * This module uses transparent rules only. It does not load a model,
 * make network requests, or change the user's requested subject.
 */

const MAX_PROMPT_LENGTH = 8000;

function classifyPrompt(prompt) {
  const text = prompt.toLowerCase();

  if (
    /\b(meme|memes|reaction image|funny post|caption)\b/.test(text)
  ) {
    return "meme";
  }

  if (
    /\b(logo|wordmark|brand identity|brand mark|icon design)\b/.test(text)
  ) {
    return "logo";
  }

  if (
    /\b(wallpaper|phone background|desktop background|lock screen)\b/.test(text)
  ) {
    return "wallpaper";
  }

  if (
    /\b(wildlife|wildlife photography|nature photography|bird photography|animal photography|landscape photography|photography|photograph|photographic|photorealistic|realistic photo|realistic photograph|realistic picture|realistic image|realistic portrait|photo of|picture of|photograph of|close-up photo|macro photography)\b/.test(text)
  ) {
    return "photography";
  }

  if (
    /\b(poster|social media graphic|instagram post|facebook post|banner|thumbnail|infographic)\b/.test(text)
  ) {
    return "graphic";
  }

  if (
    /\b(anime|illustration|watercolor|watercolour|oil painting|digital painting|pixel art|cartoon|3d render|3d illustration)\b/.test(text)
  ) {
    return "illustration";
  }

  return "general";
}

const GUIDANCE = {
  meme:
    "Composition: make the main subject immediately recognizable and leave clear, uncluttered caption space. Visual hierarchy: strong subject separation and readable contrast. Preserve the requested joke, scene, and intended caption.",

  logo:
    "Design priorities: a clear silhouette, deliberate visual hierarchy, balanced spacing, and a simple memorable composition. Avoid unnecessary decorative clutter. Preserve the requested brand name and symbols. Prefer a clean background unless the request specifies otherwise.",

  wallpaper:
    "Composition: create a cohesive, immersive scene with intentional focal placement and balanced negative space. Use refined lighting, depth, natural detail, and harmonious colors. Keep important elements away from likely clock and icon areas when appropriate.",

  photography:
    "Photography priorities: believable lighting, coherent perspective, natural textures, realistic depth, precise subject focus, and a carefully composed frame. Preserve the requested subject, environment, and action.",

  graphic:
    "Design priorities: a clear focal point, strong visual hierarchy, balanced spacing, a cohesive color palette, and clean edges. Preserve requested wording, layout, branding, and other specified elements.",

  illustration:
    "Art direction: maintain a consistent visual style, intentional composition, clear silhouettes, coherent perspective, controlled color relationships, and carefully rendered details. Preserve the requested medium and artistic characteristics.",

  general:
    "Visual priorities: a clearly defined focal subject, intentional composition, coherent perspective, balanced lighting, harmonious colors, useful depth, and carefully rendered details. Follow the requested medium and style."
};

function enhancePrompt(input) {
  if (typeof input !== "string") {
    throw new TypeError("Image prompt must be a string");
  }

  const original = input.trim();

  if (!original) {
    throw new Error("Image prompt is required");
  }

  if (original.length > MAX_PROMPT_LENGTH) {
    throw new Error(
      `Image prompt must be ${MAX_PROMPT_LENGTH} characters or fewer`
    );
  }

  const category = classifyPrompt(original);
  const guidance = GUIDANCE[category];

  // Avoid duplicating guidance if the same enhancer is applied repeatedly.
  const marker = "[ECLIPSEVEX VISUAL GUIDANCE]";
  if (original.includes(marker)) {
    return {
      originalPrompt: original,
      enhancedPrompt: original,
      category,
      enhanced: false
    };
  }

  return {
    originalPrompt: original,
    enhancedPrompt: [
      original,
      "",
      marker,
      guidance,
      "Do not replace or contradict the user's requested subject, objects, actions, text, composition, or style."
    ].join("\n"),
    category,
    enhanced: true
  };
}

module.exports = {
  enhancePrompt,
  classifyPrompt
};
