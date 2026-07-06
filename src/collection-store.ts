import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { collectionDir, recordFilePath } from "./paths.js";
import {
  listJsonRecords,
  readJsonRecord,
  writeJsonRecord,
} from "./json-store.js";
import type {
  StorageCollection,
  StorageReadResult,
  StorageRecord,
  StorageWriteResult,
} from "./types.js";

const COLLECTION_META_FILE = "_collection.json";
const COLLECTION_META_ID = "_collection";

interface CollectionMeta {
  name: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Create a new collection within a storage root.
 */
export async function createCollection(
  root: string,
  name: string,
): Promise<StorageCollection> {
  const dir = collectionDir(root, name);
  await mkdir(dir, { recursive: true });

  const now = new Date().toISOString();
  const meta: CollectionMeta = { name, createdAt: now, updatedAt: now };
  const metaPath = join(dir, COLLECTION_META_FILE);

  await writeFile(metaPath, JSON.stringify(meta, null, 2), "utf8");

  return {
    name,
    path: dir,
    recordCount: 0,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Write a record into a named collection.
 */
export async function writeCollectionRecord<T>(
  root: string,
  collectionName: string,
  record: StorageRecord<T>,
): Promise<StorageWriteResult> {
  const filePath = recordFilePath(root, collectionName, record.id);
  const result = await writeJsonRecord(filePath, {
    ...record,
    collection: collectionName,
  });

  if (result.ok) {
    await touchCollectionMeta(root, collectionName);
  }

  return result;
}

/**
 * Read a record from a named collection.
 */
export async function readCollectionRecord<T>(
  root: string,
  collectionName: string,
  recordId: string,
): Promise<StorageReadResult<T>> {
  const filePath = recordFilePath(root, collectionName, recordId);
  return readJsonRecord<T>(filePath);
}

/**
 * List all records in a collection.
 */
export async function listCollectionRecords(
  root: string,
  collectionName: string,
): Promise<StorageRecord[]> {
  const dir = collectionDir(root, collectionName);
  const ids = await listJsonRecords(dir);
  const records: StorageRecord[] = [];

  for (const id of ids) {
    const result = await readCollectionRecord(root, collectionName, id);
    if (result.ok && result.record) {
      records.push(result.record);
    }
  }

  return records;
}

/**
 * Load collection metadata if it exists.
 */
export async function getCollection(
  root: string,
  name: string,
): Promise<StorageCollection | null> {
  const dir = collectionDir(root, name);
  const metaPath = join(dir, COLLECTION_META_FILE);

  try {
    const content = await readFile(metaPath, "utf8");
    const meta = JSON.parse(content) as CollectionMeta;
    const ids = await listJsonRecords(dir).then((all) =>
      all.filter((id) => id !== COLLECTION_META_ID),
    );
    const stats = await stat(dir);

    return {
      name: meta.name,
      path: dir,
      recordCount: ids.length,
      createdAt: meta.createdAt,
      updatedAt: stats.mtime.toISOString(),
    };
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error as NodeJS.ErrnoException).code === "ENOENT"
    ) {
      return null;
    }
    throw error;
  }
}

async function touchCollectionMeta(
  root: string,
  collectionName: string,
): Promise<void> {
  const dir = collectionDir(root, collectionName);
  const metaPath = join(dir, COLLECTION_META_FILE);
  const now = new Date().toISOString();

  try {
    const content = await readFile(metaPath, "utf8");
    const meta = JSON.parse(content) as CollectionMeta;
    meta.updatedAt = now;
    await writeFile(metaPath, JSON.stringify(meta, null, 2), "utf8");
  } catch {
    const meta: CollectionMeta = {
      name: collectionName,
      createdAt: now,
      updatedAt: now,
    };
    await writeFile(metaPath, JSON.stringify(meta, null, 2), "utf8");
  }
}
