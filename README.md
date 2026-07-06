# Storage

Local-first storage infrastructure for the personal digital ecosystem.

Storage answers five foundational questions:

- **Where does data live?** In a predictable directory layout on the local filesystem.
- **How is it saved?** As JSON documents in named collections.
- **How is it loaded?** Through small, deterministic read helpers.
- **How is it backed up?** Via filesystem snapshots with manifests.
- **How is it migrated?** Through versioned migration metadata records.

## What Storage Is

Storage is **infrastructure**. It persists records. It does not interpret them.

This package provides:

- TypeScript types for storage records, collections, backups, and migrations
- Path normalization and storage root layout helpers
- JSON file-backed read/write/delete/list operations
- Named collection management
- Backup and restore snapshots
- Migration metadata tracking
- Record shape validation

## What Storage Is Not

Storage is deliberately narrow:

- **Not identity** — it does not assign or resolve record identity
- **Not memory** — it does not decide what is important
- **Not search** — it does not index or query content
- **Not authentication** — it does not verify users
- **Not permissions** — it does not enforce access control
- **Not a database server** — it is file-backed, local-only
- **Not cloud sync** — it does not replicate data remotely
- **Not an app** — it has no UI
- **Not an AI system** — it stores things; it does not decide meaning

See [docs/NON_GOALS.md](docs/NON_GOALS.md) for the full list.

## Local-First Model

All data lives on the local filesystem under a storage root. The default layout is:

```
.storage/
  collections/
    <collection-name>/
      <record-id>.json
  backups/
  migrations/
  logs/
```

Consumers choose their own root path. Tests always use temporary directories.

Read [docs/LOCAL_FIRST.md](docs/LOCAL_FIRST.md) and [docs/DATA_LAYOUT.md](docs/DATA_LAYOUT.md) for details.

## Example Usage

```typescript
import {
  createStorageRoot,
  createCollection,
  writeCollectionRecord,
  readCollectionRecord,
  listCollectionRecords,
  createBackup,
  restoreBackup,
  applyMigration,
  validateStorageRecord,
} from "storage";

const root = await createStorageRoot("/path/to/my-storage");

await createCollection(root, "notes");

const record = {
  id: "note-001",
  collection: "notes",
  data: { title: "Hello", body: "World" },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  status: "active" as const,
};

const validation = validateStorageRecord(record);
if (!validation.valid) {
  throw new Error(validation.errors.join(", "));
}

await writeCollectionRecord(root, "notes", record);

const result = await readCollectionRecord(root, "notes", "note-001");
console.log(result.record?.data);

const all = await listCollectionRecords(root, "notes");

const backup = await createBackup(root);
// ... later ...
await restoreBackup(root, backup.id);

await applyMigration(root, {
  id: "001-init",
  version: "0.1.0",
  description: "Initial schema",
});
```

## Relationship to Other Repos

| Repository | Role |
|---|---|
| **identity** | Identifies records — assigns stable IDs and resolves references |
| **contracts** | Defines exchanged shapes — schemas for data passed between systems |
| **storage** | Persists records — this repository |
| **memory** | Remembers important records — will consume storage later |
| **search** | Indexes records — will consume storage later |
| **workbench** | Consumes storage — will use this package for persistence |

Storage sits at the persistence layer. Higher-level systems build on top without reimplementing file I/O.

## Current Limitations

- JSON file-backed only — no binary blobs, no embedded database
- No concurrent write locking or transaction support
- No automatic backup scheduling
- Migration helpers record metadata only — they do not transform data
- No encryption at rest
- No cloud sync or replication
- Validation checks record shape, not business semantics

## Development

```bash
npm install
npm test
npm run build
npm run typecheck
npm run lint
```

## Documentation

- [Storage Model](docs/STORAGE_MODEL.md)
- [Local-First](docs/LOCAL_FIRST.md)
- [Data Layout](docs/DATA_LAYOUT.md)
- [Migrations](docs/MIGRATIONS.md)
- [Backup & Restore](docs/BACKUP_RESTORE.md)
- [Non-Goals](docs/NON_GOALS.md)
- [Decisions](docs/DECISIONS.md)
- [Future](docs/FUTURE.md)

## License

MIT
