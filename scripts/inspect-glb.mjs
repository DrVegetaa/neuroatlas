// Temporary inspection script: prints the node/mesh names stored in a GLB.
// A GLB = 12-byte header + one or more chunks. The first chunk is JSON (type
// 0x4E4F534A = "JSON") describing the whole scene. We only parse that chunk;
// we never touch the binary geometry, so this is fast and dependency-free.
import { readFileSync } from "node:fs";

const path = process.argv[2] ?? "public/models/brain.glb";
const buf = readFileSync(path);

// Header: magic (4) | version (4) | total length (4)
const magic = buf.toString("ascii", 0, 4);
if (magic !== "glTF") {
  console.error("Not a GLB file (magic was:", magic, ")");
  process.exit(1);
}

// First chunk starts at byte 12: chunk length (4) | chunk type (4) | data
const chunkLength = buf.readUInt32LE(12);
const chunkType = buf.readUInt32LE(16);
if (chunkType !== 0x4e4f534a) {
  console.error("First chunk is not JSON; unexpected GLB layout.");
  process.exit(1);
}
const json = JSON.parse(buf.toString("utf8", 20, 20 + chunkLength));

const nodeNames = (json.nodes ?? []).map((n) => n.name).filter(Boolean);
const meshNames = (json.meshes ?? []).map((m) => m.name).filter(Boolean);

console.log("=== GLB:", path, "===");
console.log("Node count:", (json.nodes ?? []).length);
console.log("Mesh count:", (json.meshes ?? []).length);
console.log("\n--- mesh.name values ---");
console.log(JSON.stringify(meshNames, null, 2));
console.log("\n--- node.name values ---");
console.log(JSON.stringify(nodeNames, null, 2));
