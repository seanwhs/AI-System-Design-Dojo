import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
createServer(async (req, res) => {
  try {
    let path = new URL(req.url, "http://x").pathname;
    if (!path.startsWith(base + "/")) throw new Error("outside base path");
    path = path.slice(base.length);
    const file = join("out", normalize(path.endsWith("/") ? path + "index.html" : path));
    const body = await readFile(file);
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch { res.writeHead(404).end("not found"); }
}).listen(4173);
