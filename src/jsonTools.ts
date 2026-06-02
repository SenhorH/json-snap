export interface JsonSuccess {
  ok: true;
  value: unknown;
}

export interface JsonFailure {
  ok: false;
  message: string;
  line?: number;
  column?: number;
}

export type JsonParseResult = JsonSuccess | JsonFailure;

export interface DiffEntry {
  path: string;
  left: unknown;
  right: unknown;
  kind: "added" | "removed" | "changed";
}

export const parseJson = (input: string): JsonParseResult => {
  try {
    return {
      ok: true,
      value: JSON.parse(input)
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid JSON";
    const positionMatch = message.match(/position (\d+)/i);

    if (!positionMatch) {
      return {
        ok: false,
        message
      };
    }

    const position = Number(positionMatch[1]);
    const beforeError = input.slice(0, position);
    const lines = beforeError.split("\n");

    return {
      ok: false,
      message,
      line: lines.length,
      column: lines[lines.length - 1].length + 1
    };
  }
};

export const formatJsonValue = (value: unknown, spaces = 2): string =>
  JSON.stringify(value, null, spaces);

export const minifyJsonValue = (value: unknown): string => JSON.stringify(value);

export const sortJsonKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(sortJsonKeys);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, nestedValue]) => [key, sortJsonKeys(nestedValue)])
    );
  }

  return value;
};

export const summarizeJson = (value: unknown): string => {
  if (Array.isArray(value)) {
    return `${value.length} array item${value.length === 1 ? "" : "s"}`;
  }

  if (value && typeof value === "object") {
    const keys = Object.keys(value);
    return `${keys.length} object key${keys.length === 1 ? "" : "s"}`;
  }

  return `${typeof value} value`;
};

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const valuesEqual = (left: unknown, right: unknown): boolean =>
  JSON.stringify(left) === JSON.stringify(right);

const pathFor = (parent: string, segment: string): string =>
  parent ? `${parent}.${segment}` : segment;

export const diffJsonValues = (
  left: unknown,
  right: unknown,
  parentPath = ""
): DiffEntry[] => {
  if (valuesEqual(left, right)) {
    return [];
  }

  if (Array.isArray(left) && Array.isArray(right)) {
    const entries: DiffEntry[] = [];
    const maxLength = Math.max(left.length, right.length);

    for (let index = 0; index < maxLength; index += 1) {
      const itemPath = `${parentPath || "$"}[${index}]`;

      if (index >= left.length) {
        entries.push({ path: itemPath, left: undefined, right: right[index], kind: "added" });
        continue;
      }

      if (index >= right.length) {
        entries.push({ path: itemPath, left: left[index], right: undefined, kind: "removed" });
        continue;
      }

      entries.push(...diffJsonValues(left[index], right[index], itemPath));
    }

    return entries;
  }

  if (isPlainObject(left) && isPlainObject(right)) {
    const entries: DiffEntry[] = [];
    const keys = new Set([...Object.keys(left), ...Object.keys(right)]);

    for (const key of [...keys].sort((a, b) => a.localeCompare(b))) {
      const itemPath = pathFor(parentPath || "$", key);

      if (!(key in left)) {
        entries.push({ path: itemPath, left: undefined, right: right[key], kind: "added" });
        continue;
      }

      if (!(key in right)) {
        entries.push({ path: itemPath, left: left[key], right: undefined, kind: "removed" });
        continue;
      }

      entries.push(...diffJsonValues(left[key], right[key], itemPath));
    }

    return entries;
  }

  return [
    {
      path: parentPath || "$",
      left,
      right,
      kind: "changed"
    }
  ];
};

