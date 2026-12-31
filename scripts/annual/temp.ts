import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

/** A temp folder that's deleted when the script ends. Close any database in it first: Windows won't delete open files. */
export function tempDir() {
  const dir = mkdtempSync(path.join(tmpdir(), "annual-"))
  process.on("exit", () => {
    try {
      rmSync(dir, { recursive: true, force: true, maxRetries: 3 })
    } catch {
      console.warn(`Couldn't delete ${dir}`)
    }
  })
  return dir
}
