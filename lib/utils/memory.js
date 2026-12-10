export function getMemoryUsage () {
  const { heapUsed, rss } = process.memoryUsage();

  return {
    heapUsedMB: (heapUsed / 1048576).toFixed(1),
    rssMB: (rss / 1048576).toFixed(1),
  };
}