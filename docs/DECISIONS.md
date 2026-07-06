# Decisions

Architecture and implementation decisions for the storage repository.

## D-001: JSON File-Backed Storage

**Decision:** Use individual JSON files per record, organized in collection directories.

**Rationale:** Simple, inspectable, no external dependencies. Sufficient for generation 2 infrastructure.

**Alternatives considered:** SQLite (deferred), LevelDB (too opaque), single large JSON file (poor concurrency).

## D-002: No Runtime `.storage/` Default

**Decision:** Consumers provide their own root path. The `.storage/` layout is documentation convention only.

**Rationale:** Avoids polluting workspaces. Tests use temp directories. Apps choose appropriate locations.

## D-003: Structured Results Over Exceptions

**Decision:** Read operations return `StorageReadResult` with status codes instead of throwing for missing/corrupt files.

**Rationale:** Missing records are an expected condition, not an error. Callers handle status explicitly.

## D-004: Migration Metadata Only

**Decision:** `applyMigration()` records that a migration happened; it does not run transforms.

**Rationale:** Data transformation is application-specific. Storage should not embed business migration logic.

## D-005: Full-Copy Backups

**Decision:** Backups are complete directory copies, not incremental.

**Rationale:** Simplicity and reliability for v0.1. Incremental backups can be added later.

## D-006: ESM with NodeNext Resolution

**Decision:** Package uses ES modules with `"type": "module"` and `NodeNext` module resolution.

**Rationale:** Modern Node.js default. Aligns with ecosystem direction.

## D-007: Vitest for Testing

**Decision:** Use Vitest as the test runner.

**Rationale:** Fast, native ESM support, simple configuration.

## D-008: No Database Yet

**Decision:** Defer embedded database support to a future generation.

**Rationale:** File-backed JSON is sufficient to establish the storage API surface. Database adapters can be added without breaking the interface.

## D-009: Collection Metadata File

**Decision:** Each collection directory contains a `_collection.json` metadata file.

**Rationale:** Enables collection-level timestamps and discovery without scanning all records.

## D-010: Path Normalization Rejects Traversal

**Decision:** `normalizeStoragePath()` rejects `..`, `.`, and null bytes.

**Rationale:** Prevents directory traversal attacks when record IDs come from external input.
