import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

// Compare complete Git trees, even when only the submitted data is checked out.
// Regular checkout on Windows can otherwise disguise a symlink as a text file.
function infrastructure(directory) {
  const tree = execFileSync("git", ["-C", directory, "ls-tree", "-rz", "HEAD"], {
    encoding: "utf8", maxBuffer: 4 * 1024 * 1024,
  });
  return tree.split("\0").filter(Boolean).filter(entry => {
    const name = entry.slice(entry.indexOf("\t") + 1);
    if (name !== "catalog.json" && !/^[a-z][a-z0-9-]{0,39}-(classic|thinking)\//.test(name)) return true;
    if (!entry.startsWith("100644 blob ")) throw Error("Only regular, non-executable game data is allowed.");
    return false;
  }).join("\0");
}

if (process.argv.length !== 3) throw Error("Pass a separate pull request checkout.");
if (infrastructure(resolve(import.meta.dirname, "..")) !== infrastructure(resolve(process.argv[2]))) {
  throw Error("Submit only catalog.json and top-level game folders ending in -classic or -thinking.");
}
