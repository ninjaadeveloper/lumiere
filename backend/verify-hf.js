/**
 * Verifies free Hugging Face try-on — run: node backend/verify-hf.js
 */
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
require("dotenv").config({ path: require("path").join(__dirname, ".env") });

const { generateTryOn } = require("./hf-tryon");
const path = require("path");

const HUMAN =
  "https://raw.githubusercontent.com/levihsu/OOTDiffusion/main/run/examples/model/model_1.png";
const GARM =
  "https://raw.githubusercontent.com/levihsu/OOTDiffusion/main/run/examples/garment/00055_00.jpg";

(async () => {
  console.log("Testing free Hugging Face IDM-VTON…");
  const start = Date.now();
  const { imageUrl, model } = await generateTryOn(
    path.join(__dirname, ".."),
    HUMAN,
    GARM,
    "shirt",
    "upper_body"
  );
  console.log("OK in", ((Date.now() - start) / 1000).toFixed(1), "s");
  console.log("Model:", model);
  console.log("Image:", imageUrl);
  process.exit(0);
})().catch((err) => {
  console.error("FAIL:", err.message);
  process.exit(1);
});
