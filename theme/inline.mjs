// Returns theme.css with its fonts embedded as data URIs, for builds that write
// a standalone index.html that must work offline.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

export function themeCss() {
  return readFileSync(join(HERE, "theme.css"), "utf8").replace(
    /url\((fonts\/[^)]+\.woff2)\)/g,
    (_, file) => `url(data:font/woff2;base64,${readFileSync(join(HERE, file)).toString("base64")})`,
  );
}
