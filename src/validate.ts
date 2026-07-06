import type { StorageStatus } from "./types.js";

const VALID_STATUSES: ReadonlySet<StorageStatus> = new Set([
  "active",
  "missing",
  "corrupt",
  "archived",
  "migrated",
  "restored",
]);

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validate that a value conforms to the StorageRecord shape.
 */
export function validateStorageRecord(value: unknown): ValidationResult {
  const errors: string[] = [];

  if (typeof value !== "object" || value === null) {
    return { valid: false, errors: ["Record must be a non-null object"] };
  }

  const record = value as Record<string, unknown>;

  if (typeof record.id !== "string" || record.id.trim().length === 0) {
    errors.push("id must be a non-empty string");
  }

  if (
    typeof record.collection !== "string" ||
    record.collection.trim().length === 0
  ) {
    errors.push("collection must be a non-empty string");
  }

  if (typeof record.createdAt !== "string" || !isIsoDate(record.createdAt)) {
    errors.push("createdAt must be a valid ISO 8601 date string");
  }

  if (typeof record.updatedAt !== "string" || !isIsoDate(record.updatedAt)) {
    errors.push("updatedAt must be a valid ISO 8601 date string");
  }

  if (record.status !== undefined) {
    if (
      typeof record.status !== "string" ||
      !VALID_STATUSES.has(record.status as StorageStatus)
    ) {
      errors.push(
        `status must be one of: ${[...VALID_STATUSES].join(", ")}`,
      );
    }
  }

  if (!("data" in record)) {
    errors.push("data field is required");
  }

  return { valid: errors.length === 0, errors };
}

function isIsoDate(value: string): boolean {
  const date = new Date(value);
  return !Number.isNaN(date.getTime());
}
