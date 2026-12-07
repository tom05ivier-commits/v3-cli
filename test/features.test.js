// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tomi Vier (CEO/Owner) - The SCM Project Authors

import test from "node:test"
import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"

const CLI = "/root/v3-cli/bin/v3.js"

function v3(args, env = {}) {
  return execFileSync(process.execPath, [CLI, ...args], {
    encoding: "utf8",
    env: { ...process.env, ...env },
  })
}

function v3Raw(args, env = {}) {
  return spawnSync(process.execPath, [CLI, ...args], {
    encoding: "utf8",
    env: { ...process.env, ...env },
  })
}

function tempHome() {
  return mkdtempSync(path.join(os.tmpdir(), "v3-test-"))
}

test("help menampilkan perintah v3 baru", () => {
  const out = v3(["help"])
  for (const cmd of ["whoami", "paths", "logs", "menu", "doctor", "compat"]) {
    assert.match(out, new RegExp(`\\b${cmd}\\b`))
  }
})

test("help <perintah> menampilkan usage dan ringkasan", () => {
  const out = v3(["help", "logs"])
  assert.match(out, /v3 logs \[opsi\]/)
  assert.match(out, /--lines N/)
})

test("version --json", () => {
  const data = JSON.parse(v3(["version", "--json"]))
  assert.equal(data.version, "3.0.0")
  assert.match(data.components.console, /console-cli v1\.0\.0/)
})

test("compat --json kompatibel dan tidak", () => {
  const ok = JSON.parse(v3(["compat", "2.4.5", "--json"]))
  assert.equal(ok.compatible, true)
  assert.deepEqual(ok.supported, { min: "2.0.0", max: "2.4.5" })

  const bad = v3Raw(["compat", "1.19.6", "--json"])
  assert.equal(bad.status, 1)
  assert.equal(JSON.parse(bad.stdout).compatible, false)
})

test("paths --json mengikuti XDG", () => {
  const tmp = tempHome()
  const env = {
    XDG_CONFIG_HOME: path.join(tmp, "cfg"),
    XDG_DATA_HOME: path.join(tmp, "data"),
    XDG_STATE_HOME: path.join(tmp, "state"),
    XDG_CACHE_HOME: path.join(tmp, "cache"),
  }
  const data = JSON.parse(v3(["paths", "--json"], env))
  assert.equal(data.config.path, path.join(tmp, "cfg", "opencode"))
  assert.equal(data.data.path, path.join(tmp, "data", "opencode"))
  assert.equal(data.state.path, path.join(tmp, "state", "opencode"))
  assert.equal(data.log.path, path.join(tmp, "data", "opencode", "log", "opencode.log"))
})

test("logs --json membaca baris terakhir log", () => {
  const tmp = tempHome()
  const logDir = path.join(tmp, "data", "opencode", "log")
  mkdirSync(logDir, { recursive: true })
  writeFileSync(path.join(logDir, "opencode.log"), "satu\ndua\ntiga\n")
  const data = JSON.parse(v3(["logs", "--lines", "2", "--json"], { XDG_DATA_HOME: path.join(tmp, "data") }))
  assert.deepEqual(data.lines, ["dua", "tiga"])
})

test("menu bisa keluar dengan 0 lewat stdin", () => {
  const r = spawnSync(process.execPath, [CLI, "menu"], { encoding: "utf8", input: "0\n" })
  assert.equal(r.status, 0)
  assert.match(r.stdout, /=== v3 menu ===/)
  assert.match(r.stdout, /0\) keluar/)
})

test("perintah tidak dikenal gagal", () => {
  const r = v3Raw(["tidak-ada"])
  assert.equal(r.status, 1)
  assert.match(r.stderr, /Perintah tidak dikenal/)
})
