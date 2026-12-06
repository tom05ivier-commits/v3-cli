// SPDX-License-Identifier: GPL-3.0-only
import test from "node:test"
import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"

const CLI = "/root/v3-cli/bin/v3.js"

test("version menampilkan komponen", () => {
  const out = execFileSync(process.execPath, [CLI, "version"], { encoding: "utf8" })
  assert.match(out, /v3 3\.0\.0/)
  assert.match(out, /console-cli v1\.0\.0/)
  assert.match(out, /gh-cli v1\.0\.0/)
})

test("help menampilkan perintah utama", () => {
  const out = execFileSync(process.execPath, [CLI, "help"], { encoding: "utf8" })
  assert.match(out, /doctor/)
  assert.match(out, /console <cmd/)
  assert.match(out, /gh <cmd/)
})

test("compat menerima rentang 2.0.0 - 2.4.5", () => {
  for (const v of ["2.0.0", "2.1.99", "2.4.4", "opencode v2.4.5"]) {
    const out = execFileSync(process.execPath, [CLI, "compat", v], { encoding: "utf8" })
    assert.match(out, /KOMPATIBEL/)
  }
})

test("compat menolak versi di luar rentang", () => {
  for (const v of ["1.19.6", "2.5.0"]) {
    const r = spawnSync(process.execPath, [CLI, "compat", v], {
      encoding: "utf8",
    })
    assert.equal(r.status, 1)
    assert.match(r.stdout, /TIDAK kompatibel/)
  }
})

test("install menjelaskan installer resmi", () => {
  const out = execFileSync(process.execPath, [CLI, "install"], { encoding: "utf8" })
  assert.match(out, /https:\/\/opencode\.ai\/v2\/install/)
})
