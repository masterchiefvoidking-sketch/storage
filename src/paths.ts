import { mkdir } from "node:fs/promises";
import { join, resolve, sep } from "node:path";

/** Default subdirectory names within a storage root. */
export const STORAGE_DIRS = {
  collections: "collections",
  backups: "backups",
  migrations: "migrations",
  logs: "logs",
} as const;

/**
 * Normalize a storage path segment: trim, collapse separators, reject traversal.
 */
export function normalizeStoragePath(segment: string): string {
  if (!segment || typeof segment !== "string") {
    throw new Error("Path segment must be a non-empty string");
  }

  const trimmed = segment.trim();
  if (trimmed.length === 0) {
    throw new Error("Path segment must not be empty or whitespace");
  }

  const normalized = trimmed
    .replace(/[/\\]+/g, "/")
    .replace(/^\/+/, "")
    .replace(/\/+$/, "");

  if (normalized.length === 0) {
    throw new Error("Path segment must not be empty after normalization");
  }

  const parts = normalized.split("/");
  for (const part of parts) {
    if (part === ".." || part === ".") {
      throw new Error(`Invalid path segment: ${segment}`);
    }
    if (part.includes("\0")) {
      throw new Error(`Invalid path segment: ${segment}`);
    }
  }

  return parts.join(sep);
}

/**
 * Create the standard storage root directory layout.
 */
export async function createStorageRoot(rootPath: string): Promise<string> {
  const root = resolve(rootPath);
  const dirs = [
    root,
    join(root, STORAGE_DIRS.collections),
    join(root, STORAGE_DIRS.backups),
    join(root, STORAGE_DIRS.migrations),
    join(root, STORAGE_DIRS.logs),
  ];

  for (const dir of dirs) {
    await mkdir(dir, { recursive: true });
  }

  return root;
}

/**
 * Resolve a path relative to the storage root.
 */
export function resolveStoragePath(root: string, ...segments: string[]): string {
  const normalized = segments.map(normalizeStoragePath);
  return join(resolve(root), ...normalized);
}

/**
 * Path to a collection directory.
 */
export function collectionDir(root: string, collectionName: string): string {
  return resolveStoragePath(root, STORAGE_DIRS.collections, collectionName);
}

/**
 * Path to a record file within a collection.
 */
export function recordFilePath(
  root: string,
  collectionName: string,
  recordId: string,
): string {
  const safeId = normalizeStoragePath(recordId);
  return join(collectionDir(root, collectionName), `${safeId}.json`);
}
