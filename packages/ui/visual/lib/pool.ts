/** Gives every item to one of the `workers`. Each of them does one item at a time. */
export async function share<W, T>(workers: readonly W[], items: readonly T[], work: (worker: W, item: T) => Promise<void>) {
  const left = items.values();
  await Promise.all(workers.map(async (worker) => { for (const item of left) await work(worker, item); }));
}
