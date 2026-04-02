import { describe, it, expect } from "vitest";

describe("Supabase Configuration", () => {
  it("SUPABASE_URL should be set and valid", () => {
    const url = process.env.SUPABASE_URL;
    expect(url).toBeDefined();
    expect(url).toMatch(/^https:\/\/.*\.supabase\.co$/);
  });

  it("SUPABASE_ANON_KEY should be set", () => {
    const key = process.env.SUPABASE_ANON_KEY;
    expect(key).toBeDefined();
    expect(key?.length).toBeGreaterThan(20);
  });

  it("SUPABASE_SERVICE_KEY should be set", () => {
    const key = process.env.SUPABASE_SERVICE_KEY;
    expect(key).toBeDefined();
    expect(key?.length).toBeGreaterThan(20);
  });

  it("VERCEL_TOKEN should be set", () => {
    const token = process.env.VERCEL_TOKEN;
    expect(token).toBeDefined();
    expect(token?.length).toBeGreaterThan(10);
  });
});
