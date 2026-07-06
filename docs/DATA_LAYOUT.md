# Data Layout

Storage uses a predictable directory structure under a consumer-provided root.

## Directory Tree

```
<storage-root>/
  collections/
    <collection-name>/
      _collection.json       # collection metadata
      <record-id>.json       # individual records
      <record-id>.json
  backups/
    <backup-id>/
      manifest.json          # backup metadata
      <collection-name>/     # copied collection directories
        _collection.json
        <record-id>.json
  migrations/
    <migration-id>.json      # applied migration records
  logs/
    (reserved for future use)
```

## File Formats

### Record File (`<record-id>.json`)

```json
{
  "id": "note-001",
  "collection": "notes",
  "data": {
    "title": "Example",
    "body": "Content here"
  },
  "createdAt": "2026-07-06T00:00:00.000Z",
  "updatedAt": "2026-07-06T00:00:00.000Z",
  "status": "active"
}
```

### Collection Metadata (`_collection.json`)

```json
{
  "name": "notes",
  "createdAt": "2026-07-06T00:00:00.000Z",
  "updatedAt": "2026-07-06T00:00:00.000Z"
}
```

### Backup Manifest (`manifest.json`)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "createdAt": "2026-07-06T00:00:00.000Z",
  "collections": ["notes", "tasks"],
  "recordCount": 42
}
```

### Migration Record (`<migration-id>.json`)

```json
{
  "id": "001-init",
  "version": "0.1.0",
  "description": "Initial schema",
  "appliedAt": "2026-07-06T00:00:00.000Z"
}
```

## Path Rules

- Collection names and record IDs are normalized via `normalizeStoragePath()`
- Path traversal (`..`, `.`) is rejected
- Null bytes are rejected
- Slashes in names are collapsed to the platform separator
- Record files always use the `.json` extension

## Naming Conventions

- Collection names: lowercase, hyphen-separated (e.g., `user-notes`)
- Record IDs: assigned by identity layer; storage accepts any safe string
- Backup IDs: UUID v4
- Migration IDs: sequential prefix (e.g., `001-init`, `002-add-tags`)

## Reserved Files

| File | Purpose |
|---|---|
| `_collection.json` | Collection metadata (not a record) |
| `manifest.json` | Backup manifest (inside backup directories) |

Files prefixed with `_` are metadata, not records.
