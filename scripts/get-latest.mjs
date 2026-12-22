/**
 * Runs when a Claude session opens in this folder (.claude/settings.json) and brings in the latest `main` from GitHub.
 * It only moves forward a clean `main` with nothing of its own on it. On another branch, or with unfinished work,
 * it changes no files and says how far behind the branch is. What it prints is read by Claude. It never blocks a session.
 */
import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const git = (...args) =>
  execFileSync("git", args, {
    cwd: root,
    encoding: "utf8",
    timeout: 30_000,
    stdio: ["ignore", "pipe", "ignore"],
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" }, // fail instead of waiting for a password
  }).trim();
const attempt = (...args) => {
  try {
    return git(...args);
  } catch {
    return null;
  }
};
const count = (range) => Number(attempt("rev-list", "--count", range) ?? 0);
const updates = (n) => `${n} ${n === 1 ? "commit" : "commits"}`;

function run() {
  // A ZIP download has no git of its own. Without this check, git would use a repo in a folder above it.
  const top = attempt("rev-parse", "--show-toplevel");
  if (!top || realpathSync(top) !== realpathSync(root))
    return "This folder isn't connected to GitHub (it looks like a ZIP download), so it can't get updates. Tell the person, and suggest working in a git clone.";

  if (attempt("fetch", "--quiet", "origin", "main:refs/remotes/origin/main") === null)
    return "Couldn't check GitHub for updates, so this copy may be out of date. Tell the person.";

  const behind = count("HEAD..origin/main");
  if (!behind) return "This copy has everything from the latest main.";

  const branch = attempt("branch", "--show-current") || "no branch";
  if (branch !== "main")
    return `Branch "${branch}" is missing ${updates(behind)} from the latest main. Nothing was changed. Merge origin/main into it before opening a pull request; start new work from origin/main.`;
  if (count("origin/main..HEAD"))
    return `main here has commits that aren't on GitHub, and is missing ${updates(behind)}. Nothing was changed. Ask the person before combining them.`;
  if (attempt("status", "--porcelain", "--untracked-files=no") !== "")
    return `There is unfinished work on main, which is missing ${updates(behind)}. Nothing was changed. Move the work to its own branch before getting the latest.`;

  const before = git("rev-parse", "HEAD");
  if (attempt("merge", "--ff-only", "--quiet", "origin/main") === null)
    return `Couldn't bring in ${updates(behind)} from the latest main, probably because a new file here has the same name as one of theirs. Nothing was changed.`;
  const packages = attempt("diff", "--name-only", before, "HEAD", "--", "package-lock.json");
  const titles = attempt("log", "--no-merges", "--format=- %s", "-10", `${before}..HEAD`);
  return `Brought in ${updates(behind)} from the latest main:\n${titles}${packages ? "\nPackages changed: run npm install before starting the app." : ""}`;
}

try {
  console.log(run());
} catch {
  console.log("Couldn't check GitHub for updates, so this copy may be out of date. Tell the person.");
}
