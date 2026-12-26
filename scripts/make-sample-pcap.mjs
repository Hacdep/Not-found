// scripts/make-sample-pcap.mjs
// public/samples/namuna.pcap faylini yaratadi: node scripts/make-sample-pcap.mjs (Node 22.18+)
import { mkdirSync, writeFileSync } from "node:fs";
import { buildSamplePcap } from "../lib/pcap.ts";

const target = new URL("../public/samples/namuna.pcap", import.meta.url);
mkdirSync(new URL(".", target), { recursive: true });
const bytes = buildSamplePcap();
writeFileSync(target, bytes);
console.log(`public/samples/namuna.pcap yozildi: ${bytes.length} bayt`);
