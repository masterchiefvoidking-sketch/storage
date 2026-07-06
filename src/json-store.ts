import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { StorageReadResult, StorageRecord, StorageWriteResult } from "./types.js";
import { normalizeStoragePath } from "./paths.js";

/**
 * Write a JSON record to an arbitrary file path.
 */
export async function writeJsonRecord<T>(
  filePath: string,
  record: StorageRecord<T>,
): Promise<StorageWriteResult> {
  const writtenAt = new Date().toISOString();

  try {
    await mkdir(dirname(filePath), { recursive: true });
    const content = JSON.stringify(record, null, 2);
    await writeFile(filePath, content, "utf8");

    return {
      ok: true,
      recordId: record.id,
      path: filePath,
      writtenAt,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      recordId: record.id,
      path: filePath,
      writtenAt,
      error: message,
    };
  }
}

/**
 * Read a JSON record from a file path.
 */
export async function readJsonRecord<T>(
  filePath: string,
): Promise<StorageReadResult<T>> {
  try {
    const content = await readFile(filePath, "utf8");
    const parsed: unknown = JSON.parse(content);

    if (!isRecordShape(parsed)) {
      return {
        ok: false,
        status: "corrupt",
        path: filePath,
        error: "Invalid record shape",
      };
    }

    return {
      ok: true,
      record: parsed as StorageRecord<T>,
      status: parsed.status ?? "active",
      path: filePath,
    };
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return {
        ok: false,
        status: "missing",
        path: filePath,
        error: "Record not found",
      };
    }

    if (error instanceof SyntaxError) {
      return {
        ok: false,
        status: "corrupt",
        path: filePath,
        error: "Invalid JSON",
      };
    }

    const message = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      status: "corrupt",
      path: filePath,
      error: message,
    };
  }
}

/**
 * Delete a JSON record file.
 */
export async function deleteJsonRecord(filePath: string): Promise<boolean> {
  try {
    await unlink(filePath);
    return true;
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return false;
    }
    throw error;
  }
}

/**
 * List record IDs from a directory of JSON files.
 */
export async function listJsonRecords(dirPath: string): Promise<string[]> {
  try {
    const entries = await readdir(dirPath, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
      .map((entry) => normalizeStoragePath(entry.name.replace(/\.json$/, "")))
      .sort();
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

function isRecordShape(value: unknown): value is StorageRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.collection === "string" &&
    typeof record.createdAt === "string" &&
    typeof record.updatedAt === "string"
  );
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
