import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { join } from "node:path";
import { writeFile } from "node:fs/promises";
import {
  writeJsonRecord,
  readJsonRecord,
  deleteJsonRecord,
  listJsonRecords,
} from "../src/json-store.js";
import { createTempDir, removeTempDir, makeRecord } from "./helpers.js";

describe("json-store", () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await createTempDir();
  });

  afterEach(async () => {
    await removeTempDir(tempDir);
  });

  describe("writeJsonRecord / readJsonRecord", () => {
    it("writes and reads a JSON record", async () => {
      const record = makeRecord();
      const filePath = join(tempDir, "record.json");

      const writeResult = await writeJsonRecord(filePath, record);
      expect(writeResult.ok).toBe(true);
      expect(writeResult.recordId).toBe(record.id);

      const readResult = await readJsonRecord(filePath);
      expect(readResult.ok).toBe(true);
      expect(readResult.record?.id).toBe(record.id);
      expect(readResult.record?.data).toEqual({ value: "hello" });
      expect(readResult.status).toBe("active");
    });
  });

  describe("missing record handling", () => {
    it("returns missing status for non-existent files", async () => {
      const result = await readJsonRecord(join(tempDir, "missing.json"));
      expect(result.ok).toBe(false);
      expect(result.status).toBe("missing");
      expect(result.error).toBe("Record not found");
    });
  });

  describe("invalid JSON handling", () => {
    it("returns corrupt status for invalid JSON", async () => {
      const filePath = join(tempDir, "bad.json");
      await writeFile(filePath, "{ not valid json", "utf8");

      const result = await readJsonRecord(filePath);
      expect(result.ok).toBe(false);
      expect(result.status).toBe("corrupt");
      expect(result.error).toBe("Invalid JSON");
    });

    it("returns corrupt status for invalid record shape", async () => {
      const filePath = join(tempDir, "shape.json");
      await writeFile(filePath, JSON.stringify({ foo: "bar" }), "utf8");

      const result = await readJsonRecord(filePath);
      expect(result.ok).toBe(false);
      expect(result.status).toBe("corrupt");
      expect(result.error).toBe("Invalid record shape");
    });
  });

  describe("deleteJsonRecord", () => {
    it("deletes an existing record", async () => {
      const record = makeRecord();
      const filePath = join(tempDir, "to-delete.json");
      await writeJsonRecord(filePath, record);

      expect(await deleteJsonRecord(filePath)).toBe(true);
      const result = await readJsonRecord(filePath);
      expect(result.status).toBe("missing");
    });

    it("returns false for missing files", async () => {
      expect(await deleteJsonRecord(join(tempDir, "nope.json"))).toBe(false);
    });
  });

  describe("listJsonRecords", () => {
    it("lists record IDs from a directory", async () => {
      await writeJsonRecord(join(tempDir, "alpha.json"), makeRecord({ id: "alpha" }));
      await writeJsonRecord(join(tempDir, "beta.json"), makeRecord({ id: "beta" }));

      const ids = await listJsonRecords(tempDir);
      expect(ids).toEqual(["alpha", "beta"]);
    });

    it("returns empty array for missing directory", async () => {
      const ids = await listJsonRecords(join(tempDir, "nonexistent"));
      expect(ids).toEqual([]);
    });
  });
});
