import esbuild from "esbuild";
import { createServer } from "node:http";
import { copyFile, mkdir, readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const webDir = fileURLToPath(new URL(".", import.meta.url));
const outDir = join(webDir, "dist");
const serve = process.argv.includes("--serve");
const context = await esbuild.context({
  absWorkingDir: root,
  entryPoints: [join(webDir, "main.ts")],
  outfile: join(outDir, "main.js"),
  bundle: true,
  format: "esm",
  platform: "browser",
  target: ["es2020"],
  alias: { obsidian: join(webDir, "obsidian-shim.ts") },
  loader: { ".json": "text" },
  sourcemap: serve ? "inline" : false,
  logLevel: "info",
});

async function copyPublicFiles() {
  await mkdir(outDir, { recursive: true });
  await Promise.all([
    copyFile(join(webDir, "index.html"), join(outDir, "index.html")),
    copyFile(join(root, "styles.css"), join(outDir, "styles.css")),
  ]);
}

await context.rebuild();
await copyPublicFiles();
if (!serve) {
  await context.dispose();
} else {
  await context.watch();
  const mime = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml" };
  createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
      const relative = normalize(pathname.replace(/^[/\\]+/, ""));
      let file = resolve(outDir, relative || "index.html");
      if (!file.startsWith(outDir)) throw new Error("Invalid path");
      try { if ((await stat(file)).isDirectory()) file = join(file, "index.html"); }
      catch { if (pathname === "/") file = join(outDir, "index.html"); }
      const body = await readFile(file);
      res.writeHead(200, { "Content-Type": mime[extname(file)] ?? "application/octet-stream", "Cache-Control": "no-store" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  }).listen(8787, "127.0.0.1", () => console.log("Qiaomu UI Learn web: http://localhost:8787"));
}
