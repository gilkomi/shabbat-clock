import { build } from "esbuild";
import { cpSync, mkdirSync, rmSync } from "node:fs";

const out = "../custom_components/shabbat_clock/frontend";
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
await build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  sourcemap: false,
  outfile: `${out}/shabbat-clock.js`,
  legalComments: "none",
});
cpSync("translations", `${out}/translations`, { recursive: true });
console.log("built");
