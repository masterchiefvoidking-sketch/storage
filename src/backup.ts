import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { STORAGE_DIRS } from "./paths.js";
import { listJsonRecords } from "./json-store.js";
import type { StorageBackup } from "./types.js";

interface BackupManifest {
  id: string;
  createdAt: string;
  collections: string[];
  recordCount: number;
}

/**
 * Create a snapshot backup of all collections in a storage root.
 */
export async function createBackup(root: string): Promise<StorageBackup> {
  const backupId = randomUUID();
  const createdAt = new Date().toISOString();
  const backupDir = join(root, STORAGE_DIRS.backups, backupId);
  const collectionsSrc = join(root, STORAGE_DIRS.collections);

  await mkdir(backupDir, { recursive: true });

  const collectionNames = await listCollectionNames(collectionsSrc);
  let recordCount = 0;

  for (const name of collectionNames) {
    const src = join(collectionsSrc, name);
    const dest = join(backupDir, name);
    await cp(src, dest, { recursive: true });

    const ids = await listJsonRecords(dest);
    recordCount += ids.filter((id) => id !== "_collection" && !id.startsWith("_")).length;
  }

  const manifest: BackupManifest = {
    id: backupId,
    createdAt,
    collections: collectionNames,
    recordCount,
  };

  const manifestPath = join(backupDir, "manifest.json");
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2), "utf8");

  return {
    id: backupId,
    root,
    path: backupDir,
    createdAt,
    collections: collectionNames,
    recordCount,
  };
}

/**
 * Restore collections from a backup into a storage root.
 */
export async function restoreBackup(
  root: string,
  backupId: string,
): Promise<StorageBackup> {
  const backupDir = join(root, STORAGE_DIRS.backups, backupId);
  const manifestPath = join(backupDir, "manifest.json");

  const manifestContent = await readFile(manifestPath, "utf8");
  const manifest = JSON.parse(manifestContent) as BackupManifest;

  const collectionsDest = join(root, STORAGE_DIRS.collections);
  await mkdir(collectionsDest, { recursive: true });

  for (const name of manifest.collections) {
    const src = join(backupDir, name);
    const dest = join(collectionsDest, name);
    await cp(src, dest, { recursive: true, force: true });
  }

  return {
    id: manifest.id,
    root,
    path: backupDir,
    createdAt: manifest.createdAt,
    collections: manifest.collections,
    recordCount: manifest.recordCount,
  };
}

async function listCollectionNames(collectionsDir: string): Promise<string[]> {
  try {
    const entries = await readdir(collectionsDir, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error as NodeJS.ErrnoException).code === "ENOENT"
    ) {
      return [];
    }
    throw error;
  }
}
