# Future

Planned enhancements and out-of-scope items for future generations.

## Near-Term (Generation 2.x)

- [ ] Storage location type with full `StorageLocation` resolution helper
- [ ] Log file writing in the `logs/` directory
- [ ] Collection deletion helper
- [ ] Record deletion within collections
- [ ] Backup listing and pruning helpers
- [ ] Checksum verification for backups

## Medium-Term (Generation 3)

- [ ] SQLite adapter as an alternative backend
- [ ] Pluggable storage adapter interface
- [ ] Atomic write support (write-to-temp-then-rename)
- [ ] File locking for concurrent access
- [ ] Streaming read for large records
- [ ] Binary blob storage alongside JSON metadata

## Long-Term

- [ ] Encryption at rest layer
- [ ] Incremental backup support
- [ ] Storage health check and repair utilities
- [ ] Integration hooks for identity (ID validation)
- [ ] Integration hooks for contracts (schema validation on write)
- [ ] Watch mode for filesystem change notifications

## Dependent Repositories

These are not built here but will consume storage:

| Repository | How It Uses Storage |
|---|---|
| **identity** | Validates IDs before write; resolves references on read |
| **contracts** | Validates `data` field against schemas |
| **memory** | Reads/writes salient records; may use separate collections |
| **search** | Indexes records by reading collections |
| **workbench** | Primary consumer — UI and workflows over stored data |

## Next Recommended Repository

**contracts** — Define the exchanged shapes that storage records will carry. Contracts establishes what `data` means without storage needing to know.

After contracts, **identity** should follow to own record ID generation and reference resolution.

## Non-Goals Remain Non-Goals

Future versions of storage will not absorb responsibilities from other repos. If a feature belongs to search, memory, or identity, it stays there.
