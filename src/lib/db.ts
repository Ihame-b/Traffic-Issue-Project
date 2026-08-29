import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { createSeed } from "@/lib/seed";
import type { Store } from "@/types";

const dataDir = path.join(process.cwd(), "data");
const storePath = path.join(dataDir, "store.json");

let writeChain: Promise<void> = Promise.resolve();

function ensureStore() {
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
  if (!existsSync(storePath)) {
    writeFileSync(storePath, JSON.stringify(createSeed(), null, 2), "utf8");
  }
}

export function readStore(): Store {
  ensureStore();
  return JSON.parse(readFileSync(storePath, "utf8")) as Store;
}

export function writeStore(store: Store) {
  ensureStore();
  writeFileSync(storePath, JSON.stringify(store, null, 2), "utf8");
}

export async function updateStore<T>(mutator: (store: Store) => T): Promise<T> {
  let result!: T;
  const run = async () => {
    const store = readStore();
    result = mutator(store);
    writeStore(store);
  };
  const next = writeChain.then(run, run);
  writeChain = next.then(
    () => undefined,
    () => undefined,
  );
  await next;
  return result;
}

export function resetStore() {
  writeStore(createSeed());
}
