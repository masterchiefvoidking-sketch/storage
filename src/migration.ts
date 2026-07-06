import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { STORAGE_DIRS } from "./paths.js";
import type { StorageMigration } from "./types.js";

interface MigrationManifest {
  id: string;
  version: string;
  description: string;
  appliedAt: string;
}

/**
 * Record and persist migration metadata.
 */
export async function applyMigration(
  root: string,
  migration: Pick<StorageMigration, "id" | "version" | "description">,
): Promise<StorageMigration> {
  const appliedAt = new Date().toISOString();
  const migrationsDir = join(root, STORAGE_DIRS.migrations);
  const migrationPath = join(migrationsDir, `${migration.id}.json`);

  const manifest: MigrationManifest = {
    id: migration.id,
    version: migration.version,
    description: migration.description,
    appliedAt,
  };

  await writeFile(migrationPath, JSON.stringify(manifest, null, 2), "utf8");

  return {
    ...migration,
    appliedAt,
    path: migrationPath,
  };
}

/**
 * List all applied migrations.
 */
export async function listMigrations(root: string): Promise<StorageMigration[]> {
  const migrationsDir = join(root, STORAGE_DIRS.migrations);

  try {
    const { readdir } = await import("node:fs/promises");
    const entries = await readdir(migrationsDir);
    const migrations: StorageMigration[] = [];

    for (const entry of entries.filter((f) => f.endsWith(".json"))) {
      const content = await readFile(join(migrationsDir, entry), "utf8");
      const manifest = JSON.parse(content) as MigrationManifest;
      migrations.push({
        id: manifest.id,
        version: manifest.version,
        description: manifest.description,
        appliedAt: manifest.appliedAt,
        path: join(migrationsDir, entry),
      });
    }

    return migrations.sort((a, b) => a.appliedAt.localeCompare(b.appliedAt));
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error as NodeJS.ErrnoException).code === "ENOENT"
    ) {
      return [];
    }
    throw error;
  }
}
