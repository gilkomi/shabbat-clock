import { build } from "esbuild";
import { cpSync, mkdirSync, rmSync } from "node:fs";

// The new look is built next to the classic one, never over it. To switch, see README.md here.
const out = "../custom_components/shabbat_clock/frontend_next";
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
