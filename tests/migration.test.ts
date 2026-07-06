import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createStorageRoot } from "../src/paths.js";
import { applyMigration, listMigrations } from "../src/migration.js";
import { createTempDir, removeTempDir } from "./helpers.js";

describe("migration", () => {
  let root: string;

  beforeEach(async () => {
    root = await createTempDir();
    await createStorageRoot(root);
  });

  afterEach(async () => {
    await removeTempDir(root);
  });

  describe("applyMigration", () => {
    it("records migration metadata", async () => {
      const migration = await applyMigration(root, {
        id: "001-init",
        version: "0.1.0",
        description: "Initial schema",
      });

      expect(migration.id).toBe("001-init");
      expect(migration.version).toBe("0.1.0");
      expect(migration.appliedAt).toBeTruthy();
      expect(migration.path).toContain("migrations");
    });
  });

  describe("listMigrations", () => {
    it("lists applied migrations in order", async () => {
      await applyMigration(root, {
        id: "001-init",
        version: "0.1.0",
        description: "Initial",
      });
      await applyMigration(root, {
        id: "002-add-field",
        version: "0.2.0",
        description: "Add field",
      });

      const migrations = await listMigrations(root);
      expect(migrations).toHaveLength(2);
      expect(migrations[0]?.id).toBe("001-init");
      expect(migrations[1]?.id).toBe("002-add-field");
    });

    it("returns empty array when no migrations exist", async () => {
      const migrations = await listMigrations(root);
      expect(migrations).toEqual([]);
    });
  });
});
