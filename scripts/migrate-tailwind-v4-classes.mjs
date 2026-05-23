import fs from "fs";
import path from "path";

const SRC = path.join(process.cwd(), "src");

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (/\.(tsx|ts|jsx|js)$/.test(ent.name)) {
      const content = fs.readFileSync(p, "utf8");
      const next = content.replace(/\[var\((--[^)]+)\)\]/g, "($1)");
      if (next !== content) {
        fs.writeFileSync(p, next);
        console.log("updated:", path.relative(process.cwd(), p));
      }
    }
  }
}

walk(SRC);
