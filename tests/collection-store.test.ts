import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createStorageRoot } from "../src/paths.js";
import {
  createCollection,
  writeCollectionRecord,
  readCollectionRecord,
  listCollectionRecords,
  getCollection,
} from "../src/collection-store.js";
import { createTempDir, removeTempDir, makeRecord } from "./helpers.js";

describe("collection-store", () => {
  let root: string;

  beforeEach(async () => {
    root = await createTempDir();
    await createStorageRoot(root);
  });

  afterEach(async () => {
    await removeTempDir(root);
  });

  describe("createCollection", () => {
    it("creates a collection with metadata", async () => {
      const collection = await createCollection(root, "notes");
      expect(collection.name).toBe("notes");
      expect(collection.recordCount).toBe(0);
      expect(collection.path).toContain("notes");
    });
  });

  describe("writeCollectionRecord / readCollectionRecord", () => {
    it("writes and reads records within a collection", async () => {
      await createCollection(root, "notes");
      const record = makeRecord({ id: "note-1", collection: "notes" });

      const writeResult = await writeCollectionRecord(root, "notes", record);
      expect(writeResult.ok).toBe(true);

      const readResult = await readCollectionRecord(root, "notes", "note-1");
      expect(readResult.ok).toBe(true);
      expect(readResult.record?.data).toEqual({ value: "hello" });
    });
  });

  describe("listCollectionRecords", () => {
    it("lists all records in a collection", async () => {
      await createCollection(root, "items");
      await writeCollectionRecord(
        root,
        "items",
        makeRecord({ id: "a", collection: "items" }),
      );
      await writeCollectionRecord(
        root,
        "items",
        makeRecord({ id: "b", collection: "items" }),
      );

      const records = await listCollectionRecords(root, "items");
      expect(records).toHaveLength(2);
      expect(records.map((r) => r.id).sort()).toEqual(["a", "b"]);
    });
  });

  describe("getCollection", () => {
    it("returns collection metadata with record count", async () => {
      await createCollection(root, "tasks");
      await writeCollectionRecord(
        root,
        "tasks",
        makeRecord({ id: "t1", collection: "tasks" }),
      );

      const collection = await getCollection(root, "tasks");
      expect(collection).not.toBeNull();
      expect(collection?.recordCount).toBe(1);
    });

    it("returns null for non-existent collection", async () => {
      const collection = await getCollection(root, "ghost");
      expect(collection).toBeNull();
    });
  });
});
