import { describe, it, expect } from "vitest";
import { access } from "node:fs/promises";
import {
  createStorageRoot,
  normalizeStoragePath,
  resolveStoragePath,
  STORAGE_DIRS,
} from "../src/paths.js";
import { createTempDir, removeTempDir } from "./helpers.js";

describe("normalizeStoragePath", () => {
  it("trims whitespace", () => {
    expect(normalizeStoragePath("  my-record  ")).toBe("my-record");
  });

  it("collapses forward slashes", () => {
    const result = normalizeStoragePath("a/b/c");
    expect(result).toContain("a");
    expect(result).toContain("b");
    expect(result).toContain("c");
  });

  it("rejects empty strings", () => {
    expect(() => normalizeStoragePath("")).toThrow("non-empty string");
    expect(() => normalizeStoragePath("   ")).toThrow("whitespace");
  });

  it("rejects path traversal", () => {
    expect(() => normalizeStoragePath("..")).toThrow("Invalid path segment");
    expect(() => normalizeStoragePath("foo/../bar")).toThrow("Invalid path segment");
    expect(() => normalizeStoragePath(".")).toThrow("Invalid path segment");
  });

  it("rejects null bytes", () => {
    expect(() => normalizeStoragePath("foo\0bar")).toThrow("Invalid path segment");
  });
});

describe("createStorageRoot", () => {
  it("creates the standard directory layout", async () => {
    const root = await createTempDir();
    try {
      await createStorageRoot(root);

      for (const dir of Object.values(STORAGE_DIRS)) {
        await expect(access(resolveStoragePath(root, dir))).resolves.toBeUndefined();
      }
    } finally {
      await removeTempDir(root);
    }
  });

  it("is idempotent when called twice", async () => {
    const root = await createTempDir();
    try {
      await createStorageRoot(root);
      await expect(createStorageRoot(root)).resolves.toBe(root);
    } finally {
      await removeTempDir(root);
    }
  });
});

describe("resolveStoragePath", () => {
  it("joins segments under the resolved root", () => {
    const result = resolveStoragePath("/tmp/storage", "collections", "notes");
    expect(result).toContain("collections");
    expect(result).toContain("notes");
  });
});
