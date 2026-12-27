#!/usr/bin/env node
// Download the official source files into data/sources/vt/ and record when
// each was retrieved. Run this when you want fresh data, then `npm run
// towns:build` and review the diff.
//
//   npm run towns:fetch

import { mkdir, writeFile, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { SOURCES, SNAPSHOT_DIR } from "./sources.mjs";

await mkdir(SNAPSHOT_DIR, { recursive: true });

const manifestUrl = new URL("manifest.json", SNAPSHOT_DIR);
let manifest = {};
try {
  manifest = JSON.parse(await readFile(manifestUrl, "utf8"));
} catch {}

for (const [key, src] of Object.entries(SOURCES)) {
  process.stdout.write(`${key}: ${src.url} … `);
  const res = await fetch(src.url, { headers: { "user-agent": "vtvoterguide-data/1.0" } });
  if (!res.ok) throw new Error(`${key}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(new URL(src.file, SNAPSHOT_DIR), buf);
  const sha256 = createHash("sha256").update(buf).digest("hex");
  const changed = manifest[key]?.sha256 !== sha256;
  manifest[key] = {
    file: src.file,
    url: src.url,
    retrievedAt: changed || !manifest[key] ? new Date().toISOString() : manifest[key].retrievedAt,
    sha256,
  };
  console.log(changed ? "updated" : "unchanged");
}

await writeFile(manifestUrl, JSON.stringify(manifest, null, 2) + "\n");
