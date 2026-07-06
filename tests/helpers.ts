import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

/**
 * Create a temporary directory for isolated storage tests.
 */
export async function createTempDir(prefix = "storage-test-"): Promise<string> {
  return mkdtemp(join(tmpdir(), prefix));
}

/**
 * Remove a temporary directory and all contents.
 */
export async function removeTempDir(dir: string): Promise<void> {
  await rm(dir, { recursive: true, force: true });
}

/**
 * Build a minimal valid StorageRecord for tests.
 */
export function makeRecord(
  overrides: Partial<import("../src/types.js").StorageRecord<{ value: string }>> = {},
): import("../src/types.js").StorageRecord<{ value: string }> {
  const now = new Date().toISOString();
  return {
    id: "test-record-1",
    collection: "test-collection",
    data: { value: "hello" },
    createdAt: now,
    updatedAt: now,
    status: "active",
    ...overrides,
  };
}
