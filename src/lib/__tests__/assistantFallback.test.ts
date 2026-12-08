import { describe, expect, it } from "vitest";
import { extractProfileFromText } from "../assistantFallback";

describe("extractProfileFromText", () => {
  it("extracts demographics and support needs from a student query", () => {
    const { profile, updated } = extractProfileFromText(
      "I am a 19-year-old female OBC student in rural Bihar looking for scholarships",
    );

    expect(updated).toBe(true);
    expect(profile).not.toBeNull();
    expect(profile?.state).toBe("Bihar");
    expect(profile?.age).toBe(19);
    expect(profile?.gender).toBe("Female");
    expect(profile?.social_category).toBe("OBC");
    expect(profile?.residence).toBe("Rural");
    expect(profile?.occupation).toBe("Student");
    expect(profile?.support_types).toContain("Education & Scholarships");
  });

  it("extracts farmer and state abbreviation", () => {
    const { profile, updated } = extractProfileFromText(
      "I am 46 years old farmer in MP needing irrigation and crop support",
    );

    expect(updated).toBe(true);
    expect(profile?.state).toBe("Madhya Pradesh");
    expect(profile?.age).toBe(46);
    expect(profile?.occupation).toBe("Farmer");
    expect(profile?.support_types).toContain("Agriculture & Farmers");
  });

  it("returns unchanged when no attributes are present", () => {
    const { profile, updated } = extractProfileFromText("hello there");
    expect(updated).toBe(false);
    expect(profile).toBeNull();
  });
});
