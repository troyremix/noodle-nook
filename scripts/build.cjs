const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = path.join(__dirname, "..", "src");
const output = path.join(__dirname, "..", "index.html");
const template = fs.readFileSync(path.join(source, "index.html"), "utf8");
const scripts = [];
const styles = [];

function readAsset(filename) {
  // This particular game uses only sibling files in its static directory.
  if (!/^[\w.-]+\.(?:css|js)$/i.test(filename)) {
    throw new Error("Unexpected asset reference: " + filename);
  }
  const contents = fs.readFileSync(path.join(source, filename), "utf8");
  if (!contents.trim()) throw new Error("Empty asset: " + filename);
  return contents;
}

const html = template.replace(
  /<link\b[^>]*>|<script\b[^>]*>\s*<\/script\s*>/gi,
  (tag) => {
    if (tag.startsWith("<link") && /\brel=["']stylesheet["']/i.test(tag)) {
      const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
      const css = readAsset(href);
      if (/@import\b|url\(\s*["']?(?!data:|#)[a-z./]/i.test(css)) {
        throw new Error("Unbundled CSS asset in " + href);
      }
      styles.push(href);
      return "<style>\n" + css.replace(/<\/style/gi, "<\\/style") + "\n</style>";
    }
    const src = tag.match(/\bsrc=["']([^"']+)["']/i)?.[1];
    if (!src) return tag;
    const js = readAsset(src).replace(/<\/script/gi, "<\\/script");
    new vm.Script(js, { filename: src });
    if (/\b(?:fetch|import)\s*\(|new\s+(?:XMLHttpRequest|WebSocket|Worker)\b|\bimport\s+[^;]*?\s+from\s*['"]/i.test(js)) {
      throw new Error("Inspect runtime resource load in " + src);
    }
    scripts.push(src);
    return "<script>\n" + js + "\n</script>";
  }
);

// Check the assembled page as served to the browser, excluding embedded code.
const markup = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
if (/<[a-z][^>]*\b(?:src|srcset|poster|href)\s*=\s*["'](?!#|data:)[^"']+/i.test(markup)) {
  throw new Error("Found a remaining resource reference in the assembled HTML");
}
for (const match of html.matchAll(/<script([^>]*)>[\s\S]*?<\/script>/gi)) {
  if (/\bsrc\s*=/i.test(match[1])) throw new Error("External script remained");
}
if (!styles.length || !scripts.length) throw new Error("Missing game code or stylesheet");
fs.mkdirSync(path.dirname(output), { recursive: true });
// Windows and Unix checkouts should produce the same downloadable game.
fs.writeFileSync(output, html.replace(/\r\n/g, "\n"), "utf8");
console.log("Bundled " + scripts.length + " scripts and " + styles.length + " stylesheet(s), " + fs.statSync(output).size + " bytes.");
