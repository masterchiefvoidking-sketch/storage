# Backup and Restore

Storage provides filesystem-level backup and restore for all collections.

## Creating a Backup

```typescript
const backup = await createBackup(root);
```

This:

1. Generates a UUID backup ID
2. Copies all collection directories to `<root>/backups/<backup-id>/`
3. Writes a `manifest.json` with metadata
4. Returns a `StorageBackup` object

```typescript
interface StorageBackup {
  id: string;
  root: string;
  path: string;
  createdAt: string;
  collections: string[];
  recordCount: number;
}
```

## Restoring a Backup

```typescript
const restored = await restoreBackup(root, backupId);
```

This:

1. Reads the backup manifest
2. Copies collection directories from the backup back to `<root>/collections/`
3. Overwrites existing collection data (force copy)
4. Returns the backup metadata

## Backup Layout

```
backups/
  550e8400-e29b-41d4-a716-446655440000/
    manifest.json
    notes/
      _collection.json
      note-001.json
    tasks/
      _collection.json
      task-001.json
```

## Important Behaviors

- **Full snapshot** — backs up all collections at once
- **Non-destructive backup** — creating a backup does not modify live data
- **Destructive restore** — restoring overwrites current collection data
- **No incremental backups** — each backup is a complete copy
- **No compression** — backups are plain directory copies
- **No encryption** — backup files are readable JSON

## Recommended Practices

1. Create backups before applying migrations
2. Store critical backups outside the storage root (manual copy)
3. Verify restore in a test directory before restoring production data
4. Use backup IDs to track restore points

## What Backup Does Not Do

- Does not schedule automatic backups
- Does not prune old backups
- Does not verify data integrity beyond file copy
- Does not backup the `migrations/` or `logs/` directories (collections only)
- Does not support partial collection restore

## Future Enhancements

- Incremental backups
- Backup rotation and pruning
- Checksum verification
- External backup target support
