const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");
const test = require("node:test");

const workflowPath = path.join(__dirname, "..", "..", ".github", "workflows", "release.yml");
const workflow = fs.readFileSync(workflowPath, "utf8");
const repoRoot = path.resolve(__dirname, "../..");
const bash = process.platform === "win32"
  ? path.join(process.env.ProgramFiles, "Git", "bin", "bash.exe")
  : "bash";

function jobBody(name, nextName) {
  const startMarker = `  ${name}:`;
  const start = workflow.indexOf(startMarker);
  assert.notEqual(start, -1, `missing ${name} job`);
  const end = nextName ? workflow.indexOf(`  ${nextName}:`, start + startMarker.length) : workflow.length;
  assert.notEqual(end, -1, `missing ${nextName} job`);
  return workflow.slice(start, end);
}

function shellScripts(job) {
  return [...job.matchAll(/        run: \|\r?\n((?:          .*\r?\n|\r?\n)+)/g)]
    .map((match) => match[1].replace(/^          /gm, "").replace(/\r/g, ""));
}

test("release remains draft until all assets, manifests, and checksums are ready", () => {
  const prepare = jobBody("prepare-release", "prepare-frontend");
  const finalize = jobBody("finalize-legacy-latest", "publish-release");
  const publish = jobBody("publish-release", "validate-release-artifacts");

  assert.match(prepare, /gh release create "\$\{TAG\}" --draft/);
  assert.match(prepare, /TITLE="AIFast Link v\$\{\{ steps\.app_version\.outputs\.VERSION \}\}"/);
  assert.doesNotMatch(prepare, /--draft=false/);
  assert.doesNotMatch(finalize, /--draft=false/);
  assert.match(publish, /needs:[\s\S]*finalize-legacy-latest/);
  assert.match(publish, /gh release edit "\$\{TAG\}" --draft=false --prerelease=false --latest/);
});

test("release workflow is Windows-only and verifies public updater manifests after publication", () => {
  const publish = jobBody("publish-release", "validate-release-artifacts");

  assert.doesNotMatch(workflow, /build-macos-|build-linux|update-homebrew-cask/);
  assert.match(publish, /Verify complete published updater state/);
  assert.match(publish, /verify_published_updater_manifests\.cjs/);
  assert.match(publish, /--targets "windows-x86_64-msi,windows-x86_64-nsis,windows-aarch64-nsis"/);
});

test("every release upload uses the draft-safe retry helper", () => {
  assert.doesNotMatch(workflow, /gh release upload/);
  for (const [job, next] of [
    ["build-windows", "finalize-legacy-latest"],
    ["finalize-legacy-latest", "publish-release"],
  ]) {
    const body = jobBody(job, next);
    assert.match(body, /actions\/checkout@v4/);
    assert.match(body, /actions\/setup-node@v4/);
    assert.match(body, /node scripts\/release\/upload_release_assets\.cjs/);
  }
});

test("Windows release job builds installers, portable zip, and target updater manifests without Apple secrets", () => {
  const win = jobBody("build-windows", "finalize-legacy-latest");
  assert.match(win, /x86_64-pc-windows-msvc/);
  assert.match(win, /aarch64-pc-windows-msvc/);
  assert.match(win, /build_windows_portable\.cjs/);
  assert.match(win, /build_target_latest_json\.cjs/);
  assert.doesNotMatch(win, /APPLE_PASSWORD/);
});

test("trusted main CI and release jobs share caches, with correct platform separation", () => {
  const ci = fs.readFileSync(path.join(__dirname, "../../.github/workflows/build-matrix.yml"), "utf8");
  const cache = fs.readFileSync(path.join(__dirname, "../../.github/actions/host-build-cache/action.yml"), "utf8");
  assert.match(ci, /push:\s+branches:[\s\S]*?- "main"/);
  assert.match(ci, /uses: \.\/.github\/actions\/host-build-cache\s+with:\s+target: \$\{\{ matrix.cache_target \}\}/);
  for (const target of ["windows", "windows-aarch64"]) {
    assert.ok(ci.includes(`cache_target: "${target}"`));
  }
  assert.match(cache, /shared-key: host-release-v2-\$\{\{ inputs.target \}\}/);
  assert.match(cache, /workspaces: "\. -> target"/);
  assert.match(cache, /cache-workspace-crates: "false"/);
  assert.match(cache, /save-if: .*github.event_name != 'pull_request'.*refs\/heads\/main/);
  assert.match(cache, /if: runner.os != 'macOS'/);
  assert.doesNotMatch(workflow, /Library\/Caches\/tauri|uses: swatinem\/rust-cache/);
});

test("finalizes from one download, checksums the freshly generated manifest and stops if a signature is missing", {
  skip: process.platform === "win32",
}, (context) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "cockpit-release-finalize-"));
  context.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const fixtures = path.join(directory, "draft");
  const metadata = path.join(directory, "release-metadata");
  fs.mkdirSync(fixtures);
  fs.mkdirSync(metadata);
  fs.writeFileSync(path.join(metadata, "release-notes.md"), "Release notes");
  fs.writeFileSync(path.join(metadata, "published-at.txt"), "2026-11-18T02:00:00Z");
  const installers = [
    "AIFast.Link_1.2.3_x64_en-US.msi", "AIFast.Link_1.2.3_x64-setup.exe",
    "AIFast.Link_1.2.3_arm64-setup.exe",
  ];
  for (const installer of installers) {
    fs.writeFileSync(path.join(fixtures, installer), "installer");
    fs.writeFileSync(path.join(fixtures, installer + ".sig"), "test-signature");
  }
  fs.writeFileSync(path.join(fixtures, "latest.json"), "stale draft manifest");
  fs.writeFileSync(path.join(fixtures, "SHA256SUMS.txt"), "stale checksum");

  const scripts = shellScripts(jobBody("finalize-legacy-latest", "publish-release"));
  const fakeCommands = [
    'gh() { test "$1 $2" = "release download" || return 99; echo "DOWNLOAD"; cp draft/* release-assets/; }',
    'node() { if [[ "$1" == scripts/release/upload_release_assets.cjs ]]; then echo "UPLOAD $*"; else "$NODE_BIN" "$REPO_ROOT/$1" "${@:2}"; fi; }',
  ];
  const run = () => spawnSync(bash, ["--noprofile", "--norc", "-e", "-o", "pipefail", "-c", [...fakeCommands, ...scripts].join("\n")], {
    cwd: directory,
    encoding: "utf8",
    env: { ...process.env, NODE_BIN: process.execPath, REPO_ROOT: repoRoot, VERSION: "1.2.3", GITHUB_REPOSITORY: "2968687364/cockpit-tools" },
  });
  const good = run();
  assert.ifError(good.error);
  assert.equal(good.status, 0, good.stderr);
  assert.equal(good.stdout.match(/^DOWNLOAD$/gm)?.length, 1);
  assert.match(good.stdout, /UPLOAD .* v1\.2\.3 latest\.json SHA256SUMS\.txt/);
  const latest = fs.readFileSync(path.join(directory, "latest.json"));
  const checksum = crypto.createHash("sha256").update(latest).digest("hex");
  const lines = fs.readFileSync(path.join(directory, "SHA256SUMS.txt"), "utf8").trim().split("\n");
  assert.ok(lines.includes(checksum + "  latest.json"));
  assert.equal(lines.length, installers.length * 2 + 1);

  fs.rmSync(path.join(directory, "release-assets"), { recursive: true });
  fs.rmSync(path.join(fixtures, installers[0] + ".sig"));
  const missing = run();
  assert.ifError(missing.error);
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /Missing signature file/);
  assert.doesNotMatch(missing.stdout, /UPLOAD/);
});

function runPublishJob(overrides = {}) {
  const scripts = shellScripts(jobBody("publish-release", "validate-release-artifacts"));
  assert.equal(scripts.length, 2, "expected publication and verification shell steps");
  const result = spawnSync(bash, ["--noprofile", "--norc", "-e", "-o", "pipefail", "-c", `
    gh() {
      case "$1 $2" in
        "release view") printf '%s\\n' "$TEST_DRAFT"; return "$TEST_VIEW_STATUS" ;;
        "release edit") echo "EDIT $*"; return "$TEST_EDIT_STATUS" ;;
        *) echo "Unexpected gh command: $*" >&2; return 99 ;;
      esac
    }
    node() { echo "VERIFY $*"; return "$TEST_VERIFY_STATUS"; }
    ${scripts.join("\n")}
  `], {
    encoding: "utf8",
    env: {
      ...process.env,
      VERSION: "1.2.3",
      GITHUB_REPOSITORY: "2968687364/cockpit-tools",
      TEST_DRAFT: "true",
      TEST_VIEW_STATUS: "0",
      TEST_EDIT_STATUS: "0",
      TEST_VERIFY_STATUS: "0",
      ...overrides,
    },
  });
  assert.ifError(result.error);
  return result;
}

test("failed public verification can be retried without republishing the release", {
  skip: process.platform === "win32" && !fs.existsSync(bash),
}, () => {
  const first = runPublishJob({ TEST_VERIFY_STATUS: "1" });
  assert.equal(first.status, 1, first.stderr);
  assert.match(first.stdout, /EDIT release edit v1\.2\.3 --draft=false --prerelease=false --latest/);
  assert.match(first.stdout, /VERIFY scripts\/release\/verify_published_updater_manifests\.cjs/);

  const retry = runPublishJob({ TEST_DRAFT: "false" });
  assert.equal(retry.status, 0, retry.stderr);
  assert.doesNotMatch(retry.stdout, /EDIT /);
  assert.match(retry.stdout, /VERIFY scripts\/release\/verify_published_updater_manifests\.cjs --version 1\.2\.3 --repo 2968687364\/cockpit-tools/);
  assert.match(retry.stdout, /--legacy/);
});

test("verification failure still fails a retry of an already public release", {
  skip: process.platform === "win32" && !fs.existsSync(bash),
}, () => {
  const result = runPublishJob({ TEST_DRAFT: "false", TEST_VERIFY_STATUS: "1" });
  assert.equal(result.status, 1, result.stderr);
  assert.doesNotMatch(result.stdout, /EDIT /);
  assert.match(result.stdout, /VERIFY /);
});

test("release lookup and publication failures stop before public verification", {
  skip: process.platform === "win32" && !fs.existsSync(bash),
}, () => {
  for (const overrides of [
    { TEST_VIEW_STATUS: "1" },
    { TEST_EDIT_STATUS: "1" },
    { TEST_DRAFT: "null" },
  ]) {
    const result = runPublishJob(overrides);
    assert.equal(result.status, 1, result.stderr);
    assert.doesNotMatch(result.stdout, /VERIFY /);
  }
});
