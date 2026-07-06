/**
 * Status of a stored record or collection entry.
 */
export type StorageStatus =
  | "active"
  | "missing"
  | "corrupt"
  | "archived"
  | "migrated"
  | "restored";

/**
 * A persisted record with identity and payload.
 */
export interface StorageRecord<T = unknown> {
  id: string;
  collection: string;
  data: T;
  createdAt: string;
  updatedAt: string;
  status: StorageStatus;
}

/**
 * Metadata describing a named collection within a storage root.
 */
export interface StorageCollection {
  name: string;
  path: string;
  recordCount: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Resolved filesystem location within a storage root.
 */
export interface StorageLocation {
  root: string;
  relativePath: string;
  absolutePath: string;
}

/**
 * Result of a write operation.
 */
export interface StorageWriteResult {
  ok: boolean;
  recordId: string;
  path: string;
  writtenAt: string;
  error?: string;
}

/**
 * Result of a read operation.
 */
export interface StorageReadResult<T = unknown> {
  ok: boolean;
  record?: StorageRecord<T>;
  status: StorageStatus;
  path?: string;
  error?: string;
}

/**
 * Metadata for a point-in-time backup snapshot.
 */
export interface StorageBackup {
  id: string;
  root: string;
  path: string;
  createdAt: string;
  collections: string[];
  recordCount: number;
}

/**
 * Metadata for an applied storage migration.
 */
export interface StorageMigration {
  id: string;
  version: string;
  description: string;
  appliedAt: string;
  path: string;
}
