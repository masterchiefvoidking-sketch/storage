import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import { createStorageRoot } from "../src/paths.js";
import { createCollection, writeCollectionRecord } from "../src/collection-store.js";
import { createBackup, restoreBackup } from "../src/backup.js";
import { createTempDir, removeTempDir, makeRecord } from "./helpers.js";

describe("backup", () => {
  let root: string;

  beforeEach(async () => {
    root = await createTempDir();
    await createStorageRoot(root);
  });

  afterEach(async () => {
    await removeTempDir(root);
  });

  describe("createBackup", () => {
    it("creates a backup with manifest", async () => {
      await createCollection(root, "notes");
      await writeCollectionRecord(
        root,
        "notes",
        makeRecord({ id: "n1", collection: "notes" }),
      );

      const backup = await createBackup(root);
      expect(backup.id).toBeTruthy();
      expect(backup.collections).toContain("notes");
      expect(backup.recordCount).toBe(1);
      expect(backup.path).toContain("backups");
    });
  });

  describe("restoreBackup", () => {
    it("restores collections from a backup", async () => {
      await createCollection(root, "notes");
      await writeCollectionRecord(
        root,
        "notes",
        makeRecord({ id: "n1", collection: "notes", data: { value: "original" } }),
      );

      const backup = await createBackup(root);

      const recordPath = join(root, "collections", "notes", "n1.json");
      await writeFile(
        recordPath,
        JSON.stringify(
          makeRecord({ id: "n1", collection: "notes", data: { value: "modified" } }),
          null,
          2,
        ),
        "utf8",
      );

      const restored = await restoreBackup(root, backup.id);
      expect(restored.id).toBe(backup.id);
      expect(restored.collections).toContain("notes");

      const content = await readFile(recordPath, "utf8");
      const record = JSON.parse(content) as { data: { value: string } };
      expect(record.data.value).toBe("original");
    });
  });
});
