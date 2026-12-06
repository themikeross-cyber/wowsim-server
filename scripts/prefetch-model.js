import { env, pipeline } from "@huggingface/transformers";

const started = Date.now();
await pipeline("feature-extraction", "Xenova/bge-small-en-v1.5");
const ms = Date.now() - started;

console.log(`Model cache: ${env.cacheDir}`);
console.log(`Time: ${ms} ms`);
