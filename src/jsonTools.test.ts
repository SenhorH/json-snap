import { describe, expect, it } from "vitest";
import {
  diffJsonValues,
  formatJsonValue,
  minifyJsonValue,
  parseJson,
  sortJsonKeys,
  summarizeJson
} from "./jsonTools";

describe("jsonTools", () => {
  it("parses valid JSON", () => {
    expect(parseJson('{"name":"Snap"}')).toEqual({
      ok: true,
      value: {
        name: "Snap"
      }
    });
  });

  it("returns a clear parse error", () => {
    const result = parseJson('{\n  "name":\n}');

    expect(result.ok).toBe(false);
    expect(result).toMatchObject({
      ok: false
    });

    if (!result.ok) {
      expect(result.message).toContain("JSON");
    }
  });

  it("formats and minifies JSON values", () => {
    const value = {
      name: "Snap",
      enabled: true
    };

    expect(formatJsonValue(value)).toContain('\n  "name": "Snap"');
    expect(minifyJsonValue(value)).toBe('{"name":"Snap","enabled":true}');
  });

  it("sorts object keys deeply", () => {
    expect(sortJsonKeys({ z: 1, a: { y: 2, b: 3 } })).toEqual({
      a: {
        b: 3,
        y: 2
      },
      z: 1
    });
  });

  it("summarizes root JSON values", () => {
    expect(summarizeJson([1, 2])).toBe("2 array items");
    expect(summarizeJson({ a: 1 })).toBe("1 object key");
  });

  it("diffs changed, added, and removed values", () => {
    expect(
      diffJsonValues(
        { name: "old", nested: { keep: true }, removed: 1 },
        { name: "new", nested: { keep: true }, added: 2 }
      )
    ).toEqual([
      { path: "$.added", left: undefined, right: 2, kind: "added" },
      { path: "$.name", left: "old", right: "new", kind: "changed" },
      { path: "$.removed", left: 1, right: undefined, kind: "removed" }
    ]);
  });
});
