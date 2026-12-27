import fs from "node:fs";
import { build } from "esbuild";
const core = fs.readFileSync("engine/core.js", "utf8");
fs.writeFileSync(
  "server/generated.mjs",
  "export function instance(){\n" +
    fs.readFileSync("engine/results.js", "utf8") +
    "\n" +
    core +
    "\n" +
    fs.readFileSync("server/actions.js", "utf8") +
    "\n}",
);
await build({
  stdin: {
    contents: "import QR from 'qrcode';window.drawQR=QR.toCanvas",
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  outfile: "qr.js",
});
