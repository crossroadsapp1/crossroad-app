import { runBruteForce } from "./strategies/brute-force";
import { runDirect } from "./strategies/direct";
import { LruCache } from "./utils/lru-cache";
import { getMemoryUsage } from "./utils/memory";

const CACHE_LIMIT = Number(process.env.FLIP_CACHE_LIMIT || 200);
const STRATEGY = process.env.FLIP_STRATEGY || "original";
const DEBUG = process.env.DEBUG_FLIP === "1";

const unboundedCache = new Map();
const lruCache = new LruCache(CACHE_LIMIT);

export function whatWouldFlip (decision) {
  const t0 = performance.now();
  const key = JSON.stringify(decision);
  let result;
  let cacheEntries = 0;

  if (STRATEGY === "direct") {
    result = runDirect(decision);
  } else if (STRATEGY === "direct-cached") {
    const hit = lruCache.get(key);
    if (hit !== undefined) {
      result = hit;
    } else {
      result = runDirect(decision);
      lruCache.set(key, result);
    }
    cacheEntries = lruCache.size;
  } else if (STRATEGY === "bounded-cache") {
    const hit = lruCache.get(key);
    if (hit !== undefined) {
      result = hit;
    } else {
      const out = runBruteForce(decision, false);
      result = out.result;
      lruCache.set(key, result);
    }
    cacheEntries = lruCache.size;
  } else {
    const hit = unboundedCache.get(key);
    if (hit) {
      result = hit.result;
    } else {
      const out = runBruteForce(decision, true);
      unboundedCache.set(key, out);
      result = out.result;
      cacheEntries = unboundedCache.size;
    }
  }

  if (DEBUG) {
    const mem = getMemoryUsage();
    console.log(
      `[flip] strategy=${STRATEGY} ${decision.id} ms=${(performance.now() - t0).toFixed(1)} ` +
      `cacheEntries=${cacheEntries} heapUsedMB=${mem.heapUsedMB} rssMB=${mem.rssMB}`,
    );
  }

  return result;
}

export const flipStrategy = STRATEGY;