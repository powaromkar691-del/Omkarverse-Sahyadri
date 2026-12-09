import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const manifestPath = resolve("src/experience/assets/manifest.ts");
const source = await readFile(manifestPath, "utf8");
const assetPattern = /\{\s*id:\s*"([^"]+)"[\s\S]*?src:\s*"([^"]+)"[\s\S]*?status:\s*"(planned|ready)"[\s\S]*?category:\s*"(character|architecture|environment|prop)"[\s\S]*?maxTextureSize:\s*(1024|2048|4096)/g;
const assets = [...source.matchAll(assetPattern)];

if (assets.length === 0) {
  console.error("Asset manifest is empty or no longer matches the validation contract.");
  process.exit(1);
}

let failed = false;
const ids = new Set();
const paths = new Set();

for (const [, id, src, status, category, textureSize] of assets) {
  if (ids.has(id)) {
    console.error(`[DUPLICATE] asset id appears more than once: ${id}`);
    failed = true;
  }
  ids.add(id);

  if (paths.has(src)) {
    console.error(`[DUPLICATE] asset path is assigned more than once: ${src}`);
    failed = true;
  }
  paths.add(src);

  if (!["planned", "ready"].includes(status)) {
    console.error(`[INVALID] ${id}: unsupported lifecycle status ${status}`);
    failed = true;
    continue;
  }
  if (!["character", "architecture", "environment", "prop"].includes(category)) {
    console.error(`[INVALID] ${id}: unsupported category ${category}`);
    failed = true;
    continue;
  }
  if (![1024, 2048, 4096].includes(Number(textureSize))) {
    console.error(`[INVALID] ${id}: unsupported texture budget ${textureSize}`);
    failed = true;
    continue;
  }
  if (!src.startsWith("/models/") || !src.endsWith(".glb")) {
    console.error(`[INVALID] ${id}: expected a /models/*.glb path, received ${src}`);
    failed = true;
    continue;
  }
  if (status === "planned") {
    console.log(`[PLANNED] ${id} (${category}, max texture ${textureSize})`);
    continue;
  }
  try {
    await access(resolve("public", src.slice(1)));
    console.log(`[READY]   ${id} (${category}, max texture ${textureSize})`);
  } catch {
    console.error(`[MISSING] ${id}: marked ready but file does not exist at public${src}`);
    failed = true;
  }
}

if (failed) process.exit(1);
console.log(`Asset contract valid: ${assets.length} entries checked.`);
