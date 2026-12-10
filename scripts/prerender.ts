import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { App } from "../src/client/App";

const indexPath = resolve(import.meta.dir, "../build/client/index.html");
const html = readFileSync(indexPath, "utf8");
const marker = '<div id="root"></div>';

if (!html.includes(marker)) {
  throw new Error(`Expected ${marker} in ${indexPath}`);
}

const rendered = renderToString(createElement(App));
const out = html.replace(marker, () => `<div id="root">${rendered}</div>`);
writeFileSync(indexPath, out, "utf8");
console.log(`Prerendered ${rendered.length} bytes into build/client/index.html`);
