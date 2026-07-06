# Migrations

Storage provides migration metadata tracking. It records that a migration was applied; it does not transform data automatically.

## Migration Model

```typescript
interface StorageMigration {
  id: string;
  version: string;
  description: string;
  appliedAt: string;
  path: string;
}
```

## Applying a Migration

```typescript
const migration = await applyMigration(root, {
  id: "001-init",
  version: "0.1.0",
  description: "Initial schema",
});
```

This writes a JSON file to `<root>/migrations/001-init.json` with the applied timestamp.

## Listing Migrations

```typescript
const migrations = await listMigrations(root);
// Returns all applied migrations sorted by appliedAt
```

## What Storage Does

- Records migration metadata (id, version, description, timestamp)
- Persists migration files in the `migrations/` directory
- Lists applied migrations in chronological order

## What Storage Does Not Do

- Does not run transformation scripts
- Does not validate that data conforms to a new schema
- Does not roll back migrations
- Does not detect duplicate migrations

## Recommended Pattern

Higher-level systems should:

1. Check `listMigrations()` for the latest applied version
2. Run their own data transformation logic
3. Call `applyMigration()` to record completion
4. Use contracts/validation to verify transformed data

```typescript
const applied = await listMigrations(root);
const latest = applied.at(-1)?.version ?? "0.0.0";

if (semver.lt(latest, "0.2.0")) {
  // Transform data (application-specific logic)
  await transformRecords(root);
  await applyMigration(root, {
    id: "002-add-tags",
    version: "0.2.0",
    description: "Add tags field to all records",
  });
}
```

## Migration IDs

Use sequential, descriptive IDs:

- `001-init`
- `002-add-tags`
- `003-rename-collection`

This makes the `migrations/` directory human-readable.
