const axios = require("axios");

const BASE_URL = "https://gen.pollinations.ai";

function getApiKey() {
  return process.env.POLLINATIONS_API_KEY;
}

async function generateImage({
  prompt,
  model = "flux",
  width = 1024,
  height = 1024,
}) {
  const apiKey = getApiKey();

  if (!apiKey) {
    throw new Error("POLLINATIONS_API_KEY is not configured");
  }

  const response = await axios.post(
    `${BASE_URL}/v1/images/generations`,
    {
      model,
      prompt,
      size: `${width}x${height}`,
      n: 1,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: 120000,
    }
  );

  return response.data;
}


async function editImage({
  imageBuffer,
  mimeType = "image/png",
  prompt,
  model = "black-forest-labs/flux.1-kontext-pro",
  width = 1024,
  height = 1024,
}) {
  const apiKey = getApiKey();

  if (!apiKey) throw new Error("POLLINATIONS_API_KEY is not configured");
  if (!Buffer.isBuffer(imageBuffer) || imageBuffer.length === 0) {
    throw new Error("A valid source image is required");
  }
  if (imageBuffer.length > 10 * 1024 * 1024) {
    throw new Error("Source image exceeds the 10 MB limit");
  }
  if (typeof prompt !== "string" || !prompt.trim()) {
    throw new Error("An editing prompt is required");
  }
  if (
    !Number.isInteger(width) || !Number.isInteger(height) ||
    width < 256 || width > 2048 || height < 256 || height > 2048
  ) {
    throw new Error("Invalid image dimensions");
  }

  const allowedModels = new Set([
    "black-forest-labs/flux.1-kontext-pro",
    "black-forest-labs/flux.2-klein-4b",
    "openai/gpt-image-1-mini",
    "openai/gpt-image-1.5",
    "openai/gpt-image-2",
    "microsoft/mai-image-2.6",
    "microsoft/mai-image-2.6-flash"
  ]);

  if (!allowedModels.has(model)) {
    throw new Error("Unsupported image-editing model");
  }

  const extensions = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp"
  };
  const extension = extensions[mimeType];

  if (!extension) {
    throw new Error("Only PNG, JPEG, and WebP images are supported");
  }

  const FormData = require("form-data");
  const form = new FormData();

  form.append("model", model);
  form.append("prompt", prompt.trim().slice(0, 4000));
  form.append("image", imageBuffer, {
    filename: "source." + extension,
    contentType: mimeType
  });
  form.append("width", String(width));
  form.append("height", String(height));

  const response = await axios.post(
    BASE_URL + "/v1/images/edits",
    form,
    {
      headers: {
        ...form.getHeaders(),
        Authorization: "Bearer " + apiKey
      },
      timeout: 180000,
      maxBodyLength: 12 * 1024 * 1024,
      maxContentLength: 30 * 1024 * 1024
    }
  );

  const item = response.data?.data?.[0];

  if (
    !item ||
    !(
      (typeof item.b64_json === "string" && item.b64_json) ||
      (typeof item.url === "string" && item.url)
    )
  ) {
    throw new Error("Pollinations returned no usable edited image");
  }

  return item;
}

module.exports = {
  generateImage,
  editImage,
};
