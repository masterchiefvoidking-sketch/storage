# Storage Model

Storage provides a minimal, file-backed persistence model for the personal digital ecosystem.

## Core Types

### StorageRecord

A persisted unit of data with identity, payload, and lifecycle metadata.

```typescript
interface StorageRecord<T = unknown> {
  id: string;
  collection: string;
  data: T;
  createdAt: string;   // ISO 8601
  updatedAt: string;   // ISO 8601
  status: StorageStatus;
}
```

The `data` field holds arbitrary JSON-serializable content. Storage does not validate business meaning — only structural shape.

### StorageCollection

Metadata describing a named group of records.

```typescript
interface StorageCollection {
  name: string;
  path: string;
  recordCount: number;
  createdAt: string;
  updatedAt: string;
}
```

Collections map to directories. Each record is a single JSON file named `<record-id>.json`.

### StorageLocation

A resolved filesystem path within a storage root.

```typescript
interface StorageLocation {
  root: string;
  relativePath: string;
  absolutePath: string;
}
```

### StorageStatus

Lifecycle state of a record:

| Status | Meaning |
|---|---|
| `active` | Record exists and is readable |
| `missing` | Record file does not exist |
| `corrupt` | Record file exists but cannot be parsed |
| `archived` | Record is retained but not active |
| `migrated` | Record was transformed by a migration |
| `restored` | Record was recovered from a backup |

### StorageWriteResult / StorageReadResult

Operation outcomes that always return structured results instead of throwing for expected conditions (missing files, corrupt JSON).

### StorageBackup

A point-in-time snapshot of all collections with a manifest.

### StorageMigration

Metadata for an applied schema or layout change.

## Design Principles

1. **Deterministic** — same inputs produce the same filesystem layout
2. **Explicit** — no hidden state, no magic directories
3. **Inspectable** — all data is human-readable JSON on disk
4. **Narrow** — persistence only, no business logic
5. **Composable** — higher layers (identity, memory, search) build on top

## Record Lifecycle

```
create → write (active) → read
              ↓
         archive / migrate
              ↓
         backup → restore (restored)
```

Storage tracks status but does not enforce transitions. Callers decide when to change status.
