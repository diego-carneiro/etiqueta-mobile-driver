/**
 * Garante que o APK sai da branch `api-test` (app ligado ao backend real).
 *
 * O `eas build` empacota o que está no seu diretório local (a branch em que
 * você está), não uma branch do GitHub. Este script roda antes dos scripts
 * `build:*` do package.json e interrompe o build se:
 *  - a branch atual não for `api-test`, ou
 *  - houver alterações não commitadas (o APK não corresponderia a um commit).
 *
 * Para pular a checagem (não recomendado): SKIP_BRANCH_CHECK=1
 */
const { execSync } = require("node:child_process");

const EXPECTED_BRANCH = "api-test";

if (process.env.SKIP_BRANCH_CHECK === "1") {
  console.warn("[build] Checagem de branch ignorada (SKIP_BRANCH_CHECK=1).");
  process.exit(0);
}

const run = (cmd) => execSync(cmd, { encoding: "utf8" }).trim();

const branch = run("git rev-parse --abbrev-ref HEAD");
if (branch !== EXPECTED_BRANCH) {
  console.error(
    `\n[build] Você está na branch "${branch}". O APK deve sair da "${EXPECTED_BRANCH}".\n` +
      `        Rode: git switch ${EXPECTED_BRANCH}\n`,
  );
  process.exit(1);
}

const dirty = run("git status --porcelain");
if (dirty) {
  console.error(
    "\n[build] Há alterações não commitadas. Faça commit (ou stash) antes do build:\n\n" +
      dirty +
      "\n",
  );
  process.exit(1);
}

console.log(`[build] OK: branch ${branch} @ ${run("git rev-parse --short HEAD")}`);
