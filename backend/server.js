const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });


const express = require("express");
const cors = require("cors");
const {
  PRIMARY_SPACE,
  FALLBACK_SPACE,
  hfToken,
  generateTryOn,
} = require("./hf-tryon");

const app = express();
const PORT = process.env.PORT || 3000;
const PROJECT_ROOT = path.join(__dirname, "..");

app.use(cors());
app.use(express.json({ limit: "25mb" }));
app.use(express.static(PROJECT_ROOT));

app.get("/health", (_req, res) => {
  const token = hfToken();
  res.json({
    ok: true,
    provider: "huggingface",
    primarySpace: PRIMARY_SPACE,
    fallbackSpace: FALLBACK_SPACE,
    hasToken: Boolean(token),
    tokenPreview: token ? `${token.slice(0, 7)}…` : null,
    billing: "free",
  });
});

app.get("/api/proxy-image", async (req, res) => {
  try {
    const imageUrl = req.query.url;
    if (!imageUrl || !String(imageUrl).startsWith("https://")) {
      return res.status(400).json({ error: "Valid https url query param required" });
    }

    const upstream = await fetch(imageUrl);
    if (!upstream.ok) {
      return res.status(502).json({ error: "Could not fetch result image" });
    }

    const contentType = upstream.headers.get("content-type") || "image/png";
    const buffer = Buffer.from(await upstream.arrayBuffer());

    res.set("Content-Type", contentType);
    res.set("Cache-Control", "public, max-age=3600");
    res.send(buffer);
  } catch (err) {
    console.error("[proxy-image] error:", err.message);
    res.status(500).json({ error: "Image proxy failed" });
  }
});

app.post("/api/try-on", async (req, res) => {
  const started = Date.now();

  try {
    const { human_img, garm_img, garment_des, category, try_on_category, seed } = req.body;
    const bodyCategory = try_on_category || category || "dresses";

    console.log("[try-on] Request received:", {
      hasHuman: Boolean(human_img),
      hasGarment: Boolean(garm_img),
      humanType: human_img ? (human_img.startsWith("data:") ? "base64" : "url") : "missing",
      garmentType: garm_img ? (garm_img.startsWith("data:") ? "base64" : "url") : "missing",
      garment_des: garment_des || "(none)",
      category: bodyCategory,
      seed: seed ?? 42,
      hfAuth: Boolean(hfToken()),
    });

    if (!human_img || !garm_img) {
      return res.status(400).json({
        success: false,
        error: "human_img and garm_img are required",
      });
    }

    if (!hfToken()) {
      console.warn("[try-on] WARNING: HUGGINGFACE_TOKEN not loaded — save backend/.env and restart server");
    }

    const { imageUrl, model } = await generateTryOn(
      PROJECT_ROOT,
      human_img,
      garm_img,
      garment_des,
      bodyCategory,
      seed
    );

    const proxiedImage = `/api/proxy-image?url=${encodeURIComponent(imageUrl)}`;

    console.log("[try-on] Done in", ((Date.now() - started) / 1000).toFixed(1), "s");
    console.log("[try-on] Model:", model);
    console.log("[try-on] Image URL:", imageUrl);

    res.json({
      success: true,
      image: proxiedImage,
      imageUrl,
      output: proxiedImage,
      model,
    });
  } catch (err) {
    console.error("[try-on] Error after", ((Date.now() - started) / 1000).toFixed(1), "s:", err.message);
    const message = err.message || "Try-on generation failed";
    let status = 500;

    if (message.includes("quota") || message.includes("busy") || message.includes("GPU")) {
      status = 503;
    }

    res.status(status).json({ success: false, error: message });
  }
});

const server = app.listen(PORT, () => {
  const token = hfToken();
  console.log(`LUMIÈRE server: http://localhost:${PORT}`);
  console.log(`AI Try-On:     http://localhost:${PORT}/ai-tryon.html`);
  console.log(`Try-on API:    Hugging Face — ${PRIMARY_SPACE}`);
  if (token) {
    console.log(`HF token:      loaded (${token.slice(0, 7)}…)`);
  } else {
    console.warn("HF token:      MISSING — add HUGGINGFACE_TOKEN to backend/.env and restart");
  }
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is in use. Stop the old server, then run: npm start`);
  } else {
    console.error("Server error:", err);
  }
  process.exit(1);
});
