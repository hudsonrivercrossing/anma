import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";
export function setup(url = "https://example.org/") {
  const dom = new JSDOM(readFileSync("index.html", "utf8"), {
    url,
    runScripts: "dangerously",
  });
  const w = dom.window;
  w.scrollTo = () => {};
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  for (const el of [...w.document.querySelectorAll("script[src]")]) {
    const tag = w.document.createElement("script");
    tag.textContent = readFileSync(
      el.getAttribute("src").split("?")[0],
      "utf8",
    );
    w.document.body.append(tag);
  }
  return w;
}
