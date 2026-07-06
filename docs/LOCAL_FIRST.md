# Local-First

Storage follows a local-first architecture: the filesystem is the source of truth.

## Principles

### Data lives locally

All records are stored as JSON files on the local machine. No network calls, no remote database, no cloud dependency.

### Offline by default

Storage works without internet connectivity. Read and write operations use Node.js `fs/promises` exclusively.

### Human-inspectable

Every record is a plain JSON file. You can open, edit, or delete files directly with any text editor or file manager. This is a feature, not a risk — transparency aids debugging and recovery.

### Consumer-chosen roots

Storage does not hardcode a global data directory. Each consumer provides a root path:

```typescript
const root = await createStorageRoot("/home/user/.my-app/storage");
```

This allows multiple applications to maintain isolated storage roots or share one intentionally.

### Tests use temporary directories

The `.storage/` layout described in documentation is a convention, not a runtime default. Tests always create isolated temporary directories to avoid polluting the workspace.

## Why Local-First?

The personal digital ecosystem prioritizes:

- **Ownership** — your data stays on your machine
- **Durability** — files survive application restarts and updates
- **Portability** — copy a directory to move all data
- **Simplicity** — no server to run, no credentials to manage
- **Debuggability** — inspect files directly when things go wrong

## What Local-First Does Not Mean

- It does not prohibit future sync layers (those belong in separate repos)
- It does not mean data is never backed up (backup helpers are included)
- It does not mean single-device only forever (but that is out of scope here)

## Future Considerations

When cloud sync or multi-device support is needed, it will be built as a separate layer that reads and writes through storage's APIs — not by replacing the local filesystem as source of truth.
