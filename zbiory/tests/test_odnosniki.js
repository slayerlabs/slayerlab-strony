// W ramce Hugging Face odnośnik bez nowej karty pokazuje pustą stronę.
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "public/index.html"), "utf8");
assert(html.includes('<base target="_blank">'), "brak otwierania w nowej karcie");
assert(html.indexOf("<base ") < html.indexOf("<link"), "base musi być przed resztą nagłówka");
for (const a of html.match(/<a [^>]*href="#[^>]*>/g) || []) assert(a.includes('target="_self"'), a);
const js = fs.readFileSync(path.join(__dirname, "..", path.dirname("public/index.html"), "app.js"), "utf8");
assert(!/_self|_top|_parent/.test(js), "app.js nadpisuje sposób otwierania");
assert(html.includes("https://github.com/adgr3") && html.includes("https://huggingface.co/adegier"), "brak autora w stopce");
console.log("odnośniki: OK");
