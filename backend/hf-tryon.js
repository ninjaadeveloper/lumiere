const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const os = require("os");
const fs = require("fs").promises;
const { Client, handle_file } = require("@gradio/client");

const DENOISE_STEPS = Math.min(
  40,
  Math.max(20, Number(process.env.HF_DENOISE_STEPS) || 30)
);

const SPACES = [
  {
    id: process.env.HF_TRYON_SPACE || "jallenjia/Change-Clothes-AI",
    endpoint: "/tryon",
    buildPayload(human, garm, garment_des, category, seed) {
      return {
        dict: { background: human, layers: [], composite: null },
        garm_img: garm,
        garment_des: garment_des || "eastern formal outfit",
        is_checked: true,
        is_checked_crop: true,
        denoise_steps: DENOISE_STEPS,
        seed: seed ?? 42,
        category: mapCategory(category),
      };
    },
  },
  {
    id: process.env.HF_TRYON_FALLBACK_SPACE || "yisol/IDM-VTON",
    endpoint: "/tryon",
    buildPayload(human, garm, garment_des, category, seed) {
      const cat = mapCategory(category);
      if (cat !== "upper_body") {
        return null;
      }
      return {
        dict: { background: human, layers: [], composite: null },
        garm_img: garm,
        garment_des: garment_des || "eastern top",
        is_checked: true,
        is_checked_crop: true,
        denoise_steps: DENOISE_STEPS,
        seed: seed ?? 42,
      };
    },
  },
];

let cached = { space: null, client: null };

function hfToken() {
  return process.env.HUGGINGFACE_TOKEN || process.env.HF_TOKEN || null;
}

function mapCategory(category) {
  const value = String(category || "dresses").toLowerCase();
  if (["upper_body", "upperbody", "upper", "top", "kurti-only"].includes(value)) {
    return "upper_body";
  }
  if (["lower_body", "lowerbody", "lower", "shalwar-only"].includes(value)) {
    return "lower_body";
  }
  if (["dresses", "dress", "gown", "bridal", "formal", "luxury", "pret", "unstitched", "suit", "eastern"].includes(value)) {
    return "dresses";
  }
  if (value === "kurti" || value === "kurta") {
    return "upper_body";
  }
  return "dresses";
}

function parseError(err) {
  const msg = err?.message || String(err);

  const waitMatch = msg.match(/Try again in (\d+:\d+:\d+)/i);
  if (waitMatch) {
    return `Hugging Face GPU quota used for today. Try again in ${waitMatch[1]}, or restart the server after saving HUGGINGFACE_TOKEN in backend/.env`;
  }

  if (msg.includes("ZeroGPU") || msg.includes("quota")) {
    return "Hugging Face GPU quota reached. Wait for quota to reset, or add a valid HUGGINGFACE_TOKEN in backend/.env and restart npm start";
  }

  if (msg.includes("queue") || msg.includes("busy")) {
    return "Try-on service is busy. Please wait 30 seconds and try again.";
  }

  return msg.split("\n")[0];
}

function resetClientCache() {
  cached = { space: null, client: null };
}

async function getClient(space) {
  if (cached.client && cached.space === space) return cached.client;

  const token = hfToken();
  const options = { events: ["data"] };
  if (token) {
    options.token = token;
  } else {
    console.warn("[HF] No HUGGINGFACE_TOKEN — using shared quota (limited)");
  }

  console.log(`[HF] Connecting to ${space} (auth: ${token ? "yes" : "no"})`);
  const client = await Client.connect(space, options);
  cached = { space, client };
  return client;
}

async function toHandleFile(img, projectRoot) {
  if (!img || typeof img !== "string") {
    throw new Error("Invalid image input");
  }

  if (img.startsWith("data:")) {
    const match = img.match(/^data:image\/([\w+]+);base64,(.+)$/);
    if (!match) throw new Error("Invalid image data URI");
    const ext = match[1] === "jpeg" ? "jpg" : match[1];
    const tmpPath = path.join(
      os.tmpdir(),
      `lumiere-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    );
    await fs.writeFile(tmpPath, Buffer.from(match[2], "base64"));
    return handle_file(tmpPath);
  }

  const isLocal =
    img.includes("localhost") ||
    img.includes("127.0.0.1") ||
    img.startsWith("/assets/") ||
    img.startsWith("assets/");

  if (isLocal) {
    let relative = img;
    try {
      if (img.startsWith("http")) {
        const u = new URL(img);
        relative = decodeURIComponent(u.pathname.replace(/^\//, ""));
      }
    } catch {
      /* keep relative */
    }
    const filePath = path.join(projectRoot, relative.replace(/^\//, ""));
    return handle_file(filePath);
  }

  if (img.startsWith("http")) {
    return handle_file(img);
  }

  return handle_file(path.isAbsolute(img) ? img : path.join(projectRoot, img));
}

function extractResultUrl(data) {
  const items = Array.isArray(data) ? data : [data];
  for (const item of items) {
    if (typeof item === "string" && item.startsWith("http")) return item;
    if (item && typeof item === "object" && item.url) return item.url;
  }
  return null;
}

async function runSpace(spaceConfig, humanHandle, garmHandle, garment_des, category, seed, attempt = 1) {
  const { id: space, endpoint, buildPayload } = spaceConfig;
  console.log(`[HF] Calling ${space}${endpoint} (attempt ${attempt}, steps=${DENOISE_STEPS}, category=${mapCategory(category)}, seed=${seed})…`);

  try {
    const client = await getClient(space);
    const payload = buildPayload(humanHandle, garmHandle, garment_des, category, seed);
    if (!payload) {
      throw new Error(`${space} does not support category ${mapCategory(category)}`);
    }
    const result = await client.predict(endpoint, payload);
    console.log(`[HF] Raw response from ${space}:`, JSON.stringify(result?.data ?? result).slice(0, 300));

    const imageUrl = extractResultUrl(result?.data ?? result);

    if (!imageUrl) {
      if (attempt < 2) {
        console.warn(`[HF] ${space} returned empty — retrying once…`);
        resetClientCache();
        return runSpace(spaceConfig, humanHandle, garmHandle, garment_des, category, seed, attempt + 1);
      }
      throw new Error(`${space} returned no image URL`);
    }

    console.log(`[HF] Success from ${space}: ${imageUrl}`);
    return { imageUrl, model: `hf:${space}` };
  } catch (err) {
    if (attempt < 2) {
      console.warn(`[HF] ${space} failed (${err.message}) — retrying once…`);
      resetClientCache();
      return runSpace(spaceConfig, humanHandle, garmHandle, garment_des, category, seed, attempt + 1);
    }
    throw err;
  }
}

async function generateTryOn(projectRoot, human_img, garm_img, garment_des, category, seed) {
  const humanHandle = await toHandleFile(human_img, projectRoot);
  const garmHandle = await toHandleFile(garm_img, projectRoot);
  const resolvedSeed = Number.isFinite(seed) ? seed : 42;
  const errors = [];

  for (const spaceConfig of SPACES) {
    try {
      return await runSpace(spaceConfig, humanHandle, garmHandle, garment_des, category, resolvedSeed);
    } catch (err) {
      const message = parseError(err);
      errors.push(`${spaceConfig.id}: ${message}`);
      console.error(`[HF] ${spaceConfig.id} error:`, message);
      resetClientCache();
    }
  }

  throw new Error(errors.join(" | "));
}

module.exports = {
  PRIMARY_SPACE: SPACES[0].id,
  FALLBACK_SPACE: SPACES[1].id,
  hfToken,
  generateTryOn,
  mapCategory,
};
