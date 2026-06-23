import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "./hash";

describe("hashPassword", () => {
  it("should return a string in 'salt:hash' format", async () => {
    const hash = await hashPassword("mypassword");
    const parts = hash.split(":");
    expect(parts).toHaveLength(2);
    expect(parts[0]).toHaveLength(32); // 16 bytes → 32 hex chars
    expect(parts[1]).toHaveLength(128); // 64 bytes → 128 hex chars
  });

  it("should produce different hashes for the same password (random salt)", async () => {
    const hash1 = await hashPassword("samepassword");
    const hash2 = await hashPassword("samepassword");
    expect(hash1).not.toBe(hash2);
  });

  it("should produce different hashes for different passwords", async () => {
    const hash1 = await hashPassword("password1");
    const hash2 = await hashPassword("password2");
    expect(hash1).not.toBe(hash2);
  });
});

describe("verifyPassword", () => {
  it("should return true for a correct password", async () => {
    const password = "correct-horse-battery-staple";
    const hash = await hashPassword(password);
    const result = await verifyPassword(password, hash);
    expect(result).toBe(true);
  });

  it("should return false for a wrong password", async () => {
    const hash = await hashPassword("correctpassword");
    const result = await verifyPassword("wrongpassword", hash);
    expect(result).toBe(false);
  });

  it("should return false for a malformed hash (no colon separator)", async () => {
    const result = await verifyPassword("anypassword", "nodivider");
    expect(result).toBe(false);
  });

  it("should return false for an empty hash string", async () => {
    const result = await verifyPassword("anypassword", "");
    expect(result).toBe(false);
  });

  it("should return false for a hash with empty salt", async () => {
    const result = await verifyPassword("anypassword", ":somehashvalue");
    expect(result).toBe(false);
  });

  it("should return false when only the hash part is missing", async () => {
    const result = await verifyPassword("anypassword", "somesalt:");
    expect(result).toBe(false);
  });
});
