// Renders the icons and the link preview from the same emblems and palette the
// game uses. Run after changing emblems.js, sixth.svg or the colour script.
import { chromium } from "playwright";
import fs from "node:fs";
const root = import.meta.dirname + "/..";
const read = (f) => fs.readFileSync(root + "/" + f, "utf8");
const mark = read("sixth.svg");
const b = await chromium.launch();
for (const [n, file, inset] of [
  [180, "icon-180.png", 1],
  [192, "icon-192.png", 0.8],
  [512, "icon-512.png", 0.8],
]) {
  const p = await b.newPage({ viewport: { width: n, height: n } });
  const svg = mark
    .replace('rx="14"', 'rx="0"')
    .replace(
      'width="64" height="64"',
      `width="${n * inset}" height="${n * inset}"`,
    );
  await p.setContent(
    `<body style="margin:0;background:#112623;display:grid;place-items:center;height:${n}px">` +
      svg,
  );
  await p.screenshot({ path: root + "/" + file });
  await p.close();
}
// Link preview, 1200 x 630. The six lead, the mark signs off.
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(`<style>
 body{margin:0;width:1200px;height:630px;background:var(--bg);color:var(--ink);font-family:Georgia,"Songti SC","Noto Serif CJK SC",serif;display:grid;grid-template-rows:1fr auto;box-sizing:border-box;padding:64px 72px 56px}
 .six{display:flex;justify-content:space-between;align-items:center}
 .six svg{width:148px;height:148px}
 .foot{display:flex;align-items:flex-end;justify-content:space-between;border-top:2px solid var(--edge);padding-top:28px}
 h1{font-size:76px;margin:0;letter-spacing:.04em;line-height:1}
 h1 small{font-size:30px;letter-spacing:.2em;color:var(--accent);margin-left:22px;font-weight:400}
 p{font:500 32px system-ui,"PingFang SC",sans-serif;margin:16px 0 0;color:var(--soft)}
 p.en{font-size:24px;margin-top:6px;opacity:.8}
 .foot svg{width:84px;height:84px;overflow:visible}
</style><style>${read("brand/tokens.css")}</style><style>${read("finish.css").match(/\.animal\[data-role="A"\][\s\S]*?\.animal\[data-role="F"\] \{[^}]*\}/)[0]}</style>
<div class="six" id="six"></div>
<div class="foot"><div><h1>暗码<small>ANMA</small></h1><p>五名特工，六个代号。别信任何人。</p><p class="en">Five agents. Six codenames. Trust no one.</p></div>${mark.replace('<rect width="64" height="64" rx="14" fill="#112623"/>', "")}</div>
<script>${read("emblems.js")};six.innerHTML=[..."ABCDEF"].map(x=>animal(x,true)).join("")</script>`);
await p.screenshot({ path: root + "/express.png" });
await b.close();
