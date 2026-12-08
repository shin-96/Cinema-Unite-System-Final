import { describe, expect, it } from "vitest";
import { profileDobError } from "./profileDob";

describe("profile birthday eligibility", () => {
  const today = new Date(2026, 9, 23);
  it.each(["2027-03-10", "2026-10-24", "2013-10-24", "2026-02-30", "", "1925-10-22"])("rejects %s", value => {
    expect(profileDobError(value, today)).not.toBeNull();
  });
  it.each(["2013-10-23", "1990-01-01", "2000-02-29"])("accepts %s", value => {
    expect(profileDobError(value, today)).toBeNull();
  });
});
