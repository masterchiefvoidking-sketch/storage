import { describe, it, expect } from "vitest";
import { validateStorageRecord } from "../src/validate.js";
import { makeRecord } from "./helpers.js";

describe("validateStorageRecord", () => {
  it("accepts a valid record", () => {
    const result = validateStorageRecord(makeRecord());
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("rejects non-object values", () => {
    expect(validateStorageRecord(null).valid).toBe(false);
    expect(validateStorageRecord("string").valid).toBe(false);
    expect(validateStorageRecord(42).valid).toBe(false);
  });

  it("rejects missing id", () => {
    const record = makeRecord({ id: "" });
    const result = validateStorageRecord(record);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("id must be a non-empty string");
  });

  it("rejects missing collection", () => {
    const record = makeRecord({ collection: "" });
    const result = validateStorageRecord(record);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("collection must be a non-empty string");
  });

  it("rejects invalid dates", () => {
    const record = makeRecord({ createdAt: "not-a-date" });
    const result = validateStorageRecord(record);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain(
      "createdAt must be a valid ISO 8601 date string",
    );
  });

  it("rejects invalid status", () => {
    const record = makeRecord({ status: "unknown" as "active" });
    const result = validateStorageRecord(record);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("status"))).toBe(true);
  });

  it("rejects missing data field", () => {
    const { data: _, ...recordWithoutData } = makeRecord();
    const result = validateStorageRecord(recordWithoutData);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("data field is required");
  });
});
