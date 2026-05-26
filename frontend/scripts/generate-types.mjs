import openapiTS from "openapi-typescript";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_URL = process.env.API_URL || "http://localhost:8000";
const OUTPUT_PATH = path.join(__dirname, "../lib/api/types.ts");

async function main() {
  console.log(`Fetching OpenAPI schema from ${API_URL}/openapi.json...`);

  const output = await openapiTS(new URL(`${API_URL}/openapi.json`));

  fs.writeFileSync(OUTPUT_PATH, String(output), "utf-8");
  console.log(`Types generated at ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error("Failed to generate types:", err);
  process.exit(1);
});
