import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { repoRoot } from "@lap/db";
import { MAX_IMAGE_BYTES, MAX_VIDEO_BYTES } from "@lap/core";

/*
 * Upload storage. Files live in <repo>/storage/uploads, shared by all three apps.
 * Each app serves them from /uploads/<name> through the same helper.
 * Random names mean the original filename never reaches the disk or the URL.
 */

export type UploadKind = "image" | "video";

interface DetectedFile {
  kind: UploadKind;
  extension: "jpg" | "png" | "webp" | "mp4" | "webm";
}

export function uploadDirectory(): string {
  return path.join(repoRoot(), "storage", "uploads");
}

/** Detects the real file type from its leading bytes. Browser-supplied types are not trusted. */
export function detectFileType(bytes: Uint8Array): DetectedFile | null {
  const startsWith = (signature: number[], offset = 0) =>
    signature.every((byte, index) => bytes[offset + index] === byte);
  const ascii = (text: string, offset = 0) =>
    [...text].every((char, index) => bytes[offset + index] === char.charCodeAt(0));

  if (startsWith([0xff, 0xd8, 0xff])) return { kind: "image", extension: "jpg" };
  if (startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { kind: "image", extension: "png" };
  if (ascii("RIFF") && ascii("WEBP", 8)) return { kind: "image", extension: "webp" };
  if (ascii("ftyp", 4)) return { kind: "video", extension: "mp4" };
  if (startsWith([0x1a, 0x45, 0xdf, 0xa3])) return { kind: "video", extension: "webm" };
  return null;
}

export type SaveResult = { ok: true; url: string; kind: UploadKind } | { ok: false; error: string };

export async function saveUpload(file: File): Promise<SaveResult> {
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const detected = detectFileType(head);
  if (!detected) {
    return { ok: false, error: "Upload a JPG, PNG, WebP image, or an MP4 or WebM video." };
  }

  const limit = detected.kind === "image" ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
  if (file.size === 0 || file.size > limit) {
    const mb = Math.round(limit / (1024 * 1024));
    return { ok: false, error: `${detected.kind === "image" ? "Images" : "Videos"} must be under ${mb} MB.` };
  }

  const name = `${randomBytes(12).toString("hex")}.${detected.extension}`;
  const directory = uploadDirectory();
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, name), new Uint8Array(await file.arrayBuffer()));

  return { ok: true, url: `/uploads/${name}`, kind: detected.kind };
}

const SAFE_NAME = /^[a-f0-9]{24}\.(jpg|png|webp|mp4|webm)$/;
const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm",
};

/** Serves one stored file. Names that don't match the upload pattern are refused. */
export async function readUpload(name: string): Promise<{ body: ArrayBuffer; contentType: string } | null> {
  if (!SAFE_NAME.test(name)) return null;
  try {
    const file = await readFile(path.join(uploadDirectory(), name));
    const body = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
    const extension = name.split(".").pop() ?? "";
    return { body, contentType: CONTENT_TYPES[extension] ?? "application/octet-stream" };
  } catch {
    return null;
  }
}
