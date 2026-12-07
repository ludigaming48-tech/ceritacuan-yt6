// P12 probe renderer: bundle ONCE, then render a list of single frames (dpr 0.5,
// local SwiftShader) for the pre-render gate. Usage:
//   node scripts/render-probes.mjs <outDir> <f1,f2,f3,...> [inputPropsJson]
// Frames are written as element-<frame>.jpeg in outDir.
import fs from "node:fs";
import path from "node:path";
import { globSync } from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";

const remTmp = process.env.REMOTION_TMP || path.resolve("remotion-tmp");
fs.mkdirSync(remTmp, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP = remTmp;

const outDir = path.resolve(process.argv[2] || "out/emasproperti/probe");
const frames = (process.argv[3] || "0").split(",").map(Number);
const inputProps = process.argv[4] ? JSON.parse(process.argv[4]) : { post: { dpr: 0.5 } };
fs.mkdirSync(outDir, { recursive: true });

const browserExecutable =
  process.env.CHROME_EXECUTABLE ||
  globSync("node_modules/.remotion/chrome-headless-shell/**/chrome-headless-shell")[0];
if (!browserExecutable) {
  console.error("no chrome-headless-shell found: run `npx remotion browser ensure` or set CHROME_EXECUTABLE");
  process.exit(1);
}
console.log("browser:", browserExecutable);
console.log("frames:", frames.join(","), "inputProps:", JSON.stringify(inputProps));

const chromiumOptions = {
  gl: "swangle",
  flags: { "enable-unsafe-swiftshader": true, "disable-dev-shm-usage": true, "no-sandbox": true },
};

console.log("Bundling...");
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});

console.log("Selecting composition EmasPropertiShort...");
const composition = await selectComposition({
  serveUrl,
  id: "EmasPropertiShort",
  browserExecutable,
  chromiumOptions,
  inputProps,
});
console.log("composition:", composition.id, composition.width + "x" + composition.height,
  composition.durationInFrames + "f @" + composition.fps + "fps");

const t0 = Date.now();
for (const f of frames) {
  const ft0 = Date.now();
  await renderFrames({
    composition,
    serveUrl,
    outputDir: outDir,
    imageFormat: "jpeg",
    jpegQuality: 85,
    scale: 1,
    concurrency: 1,
    frameRange: [f, f],
    browserExecutable,
    chromiumOptions,
    inputProps,
    timeoutInMilliseconds: 600000,
  });
  console.log(`frame ${f} done in ${((Date.now() - ft0) / 1000).toFixed(1)}s (total ${((Date.now() - t0) / 1000).toFixed(1)}s)`);
}
console.log(`All ${frames.length} probe frames done in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${outDir}`);
