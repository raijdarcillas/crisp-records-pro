import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const frames = process.argv.slice(2).map((f) => parseInt(f, 10));
if (frames.length === 0) frames.push(60);

const bundled = await bundle({
  entryPoint: path.resolve(__dirname, "../src/index.ts"),
  webpackOverride: (config) => config,
});

const browser = await openBrowser("chrome", {
  browserExecutable: "/bin/chromium",
  chromiumOptions: {
    args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
  },
  chromeMode: "chrome-for-testing",
});

const composition = await selectComposition({
  serveUrl: bundled,
  id: "main",
  puppeteerInstance: browser,
});

for (const f of frames) {
  await renderStill({
    composition,
    serveUrl: bundled,
    output: `/tmp/check-${f}.png`,
    frame: f,
    puppeteerInstance: browser,
  });
  console.log("rendered", f);
}

await browser.close({ silent: false });
