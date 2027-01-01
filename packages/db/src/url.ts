import fs from "node:fs";
import path from "node:path";

/*
 * Locates the shared database folder and the repository root, whichever app or
 * package the code runs from. Relative "file:./..." URLs are resolved from the
 * packages/db/prisma folder, the same place the Prisma CLI uses.
 */
function findPrismaDir(start: string = process.cwd()): string {
  let dir = path.resolve(start);
  for (let depth = 0; depth < 8; depth++) {
    const fromRoot = path.join(dir, "packages", "db", "prisma");
    if (fs.existsSync(path.join(fromRoot, "schema.prisma"))) return fromRoot;

    // Running from inside packages/db itself.
    const fromPackage = path.join(dir, "prisma");
    if (fs.existsSync(path.join(fromPackage, "schema.prisma")) && fs.existsSync(path.join(dir, "src", "client.ts"))) {
      return fromPackage;
    }
    dir = path.dirname(dir);
  }
  return path.resolve(start, "prisma");
}

export function repoRoot(): string {
  return path.resolve(findPrismaDir(), "..", "..", "..");
}

export function resolveDatabaseUrl(raw: string | undefined): string {
  const value = raw?.trim() || "file:./dev.db";
  if (!value.startsWith("file:")) return value;

  const rest = value.slice("file:".length);
  if (path.isAbsolute(rest) || /^[A-Za-z]:[\\/]/.test(rest)) return value;

  return "file:" + path.resolve(findPrismaDir(), rest);
}
