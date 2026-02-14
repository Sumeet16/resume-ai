import type { ResumeData, CoverLetterData } from "./resumeSchema";

export type PatchOp =
  | { op: "set"; path: string; value: unknown }
  | { op: "replace"; path: string; value: unknown }
  | { op: "add"; path: string; value: unknown }
  | { op: "remove"; path: string };

export type AIResponse = {
  assistantMessage: string;
  patch: PatchOp[];
};

const ALLOWED_PREFIXES = [
  "basics.",
  "summary",
  "skills",
  "experience",
  "projects",
  "education",
  "cover.paragraphs",
  "cover.closing",
  "cover.recipient",
  "cover.company",
  "cover.role",
] as const;

export function validatePatch(patch: unknown): asserts patch is PatchOp[] {
  if (!Array.isArray(patch)) throw new Error("Patch must be an array.");

  for (const item of patch) {
    if (typeof item !== "object" || item === null) {
      throw new Error("Each patch item must be an object.");
    }

    const op = (item as { op?: unknown }).op;
    const path = (item as { path?: unknown }).path;

    if (op !== "set" && op !== "replace" && op !== "add" && op !== "remove") {
      throw new Error("Invalid patch op.");
    }
    if (typeof path !== "string") {
      throw new Error("Patch path must be a string.");
    }

    const ok = ALLOWED_PREFIXES.some((p) => path === p || path.startsWith(p));
    if (!ok) throw new Error(`Patch path not allowed: ${path}`);
  }
}

type JSONObject = Record<string, unknown>;
type JSONValue = unknown;

function isObject(v: unknown): v is JSONObject {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function isArray(v: unknown): v is unknown[] {
  return Array.isArray(v);
}
function isIndexToken(token: string): boolean {
  return token !== "" && String(Number(token)) === token;
}

function getChild(cur: unknown, token: string): unknown {
  if (isIndexToken(token)) {
    if (!isArray(cur)) throw new Error(`Expected array at token "${token}"`);
    return cur[Number(token)];
  }
  if (!isObject(cur)) throw new Error(`Expected object at token "${token}"`);
  return cur[token];
}

function setChild(cur: unknown, token: string, value: JSONValue) {
  if (isIndexToken(token)) {
    if (!isArray(cur)) throw new Error(`Expected array at token "${token}"`);
    cur[Number(token)] = value;
    return;
  }
  if (!isObject(cur)) throw new Error(`Expected object at token "${token}"`);
  cur[token] = value;
}

function removeChild(cur: unknown, token: string) {
  if (isIndexToken(token)) {
    if (!isArray(cur)) throw new Error(`Expected array at token "${token}"`);
    cur.splice(Number(token), 1);
    return;
  }
  if (!isObject(cur)) throw new Error(`Expected object at token "${token}"`);
  delete cur[token];
}

function setByPath(root: unknown, path: string, value: JSONValue) {
  const parts = path.split(".");
  if (parts.length === 0) throw new Error("Empty path");

  let cur: unknown = root;
  for (let i = 0; i < parts.length - 1; i++) {
    cur = getChild(cur, parts[i]);
    if (cur == null) throw new Error(`Invalid path: ${path}`);
  }
  setChild(cur, parts[parts.length - 1], value);
}

function removeByPath(root: unknown, path: string) {
  const parts = path.split(".");
  if (parts.length === 0) throw new Error("Empty path");

  let cur: unknown = root;
  for (let i = 0; i < parts.length - 1; i++) {
    cur = getChild(cur, parts[i]);
    if (cur == null) throw new Error(`Invalid path: ${path}`);
  }
  removeChild(cur, parts[parts.length - 1]);
}

export function applyPatch(
  resume: ResumeData,
  cover: CoverLetterData,
  patch: PatchOp[]
): { resume: ResumeData; cover: CoverLetterData } {
  const nextResume = structuredClone(resume) as unknown;
  const nextCover = structuredClone(cover) as unknown;

  for (const op of patch) {
    const isCover = op.path.startsWith("cover.");
    const target = isCover ? nextCover : nextResume;
    const realPath = isCover ? op.path.replace(/^cover\./, "") : op.path;

    if (op.op === "remove") {
      removeByPath(target, realPath);
    } else {
      setByPath(target, realPath, op.value);
    }
  }

  return {
    resume: nextResume as ResumeData,
    cover: nextCover as CoverLetterData,
  };
}
