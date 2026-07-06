export type {
  StorageBackup,
  StorageCollection,
  StorageLocation,
  StorageMigration,
  StorageReadResult,
  StorageRecord,
  StorageStatus,
  StorageWriteResult,
} from "./types.js";

export {
  STORAGE_DIRS,
  collectionDir,
  createStorageRoot,
  normalizeStoragePath,
  recordFilePath,
  resolveStoragePath,
} from "./paths.js";

export {
  deleteJsonRecord,
  listJsonRecords,
  readJsonRecord,
  writeJsonRecord,
} from "./json-store.js";

export {
  createCollection,
  getCollection,
  listCollectionRecords,
  readCollectionRecord,
  writeCollectionRecord,
} from "./collection-store.js";

export { createBackup, restoreBackup } from "./backup.js";

export { applyMigration, listMigrations } from "./migration.js";

export { validateStorageRecord } from "./validate.js";
export type { ValidationResult } from "./validate.js";
