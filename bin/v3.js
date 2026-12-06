#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tomi Vier (CEO/Owner) - The SCM Project Authors
//
// v3 — entrypoint tunggal SCM Project.
// Ini BUKAN rilis OpenCode v3 resmi (belum ada). Ini CLI v3 milik SCM yang
// menggabungkan opencode-cli, console-cli, dan gh-cli yang sudah dibangun.

import { execFileSync, spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import { inRange, supportedLine } from "../lib/compat.js"

const VERSION = "3.0.0"
const HELP = `v3 v${VERSION} — SCM Project unified CLI

Bukan OpenCode v3 resmi. OpenCode resmi saat ini v2.x; ini entrypoint SCM.

Perintah:
  doctor                Cek semua CLI & service
  version               Versi v3 dan komponen
  compat [versi]        Cek kompatibilitas OpenCode (${supportedLine()})
  status                Status OpenCode service
  models [filter]       Daftar model via opencode-cli
  run <teks>            Jalankan prompt via opencode-cli
  console <cmd...>      Teruskan ke console-cli
  gh <cmd...>           Teruskan ke gh-cli
  install [versi]       Pasang OpenCode v2 lewat installer resmi
  help                  Bantuan ini

Versi OpenCode yang didukung: ${supportedLine()}

Contoh:
  v3 doctor
  v3 models subq
  v3 console whoami
  v3 gh repos
  v3 run "Balas OK"
`

function run(bin, args, opts = {}) {
  const r = spawnSync(bin, args, {
    stdio: "inherit",
    encoding: "utf8",
    ...opts,
  })
  if (r.error) throw r.error
  if (r.status !== 0) process.exit(r.status ?? 1)
}

function versionLine(bin) {
  try {
    return execFileSync(bin, ["version"], { encoding: "utf8", timeout: 10000 }).trim()
  } catch {
    return "tidak terpasang"
  }
}

const [cmd = "help", ...args] = process.argv.slice(2)

try {
  switch (cmd) {
    case "help": case "-h": case "--help":
      process.stdout.write(HELP)
      break

    case "version":
      console.log(`v3 ${VERSION} (SCM Project)`)
      console.log("opencode :", versionLine("opencode-cli"))
      console.log("console  :", versionLine("console-cli"))
      console.log("gh       :", versionLine("gh-cli"))
      break

    case "doctor": {
      console.log("=== v3 doctor ===")
      console.log("node     :", process.version)
      for (const bin of ["opencode", "opencode-cli", "console-cli", "gh-cli"]) {
        const found = existsSync(`/usr/local/bin/${bin}`) || existsSync(`/root/.opencode/bin/${bin}`)
        console.log(`${bin.padEnd(13)}:`, found ? "terpasang" : "TIDAK ditemukan")
      }
      try {
        const info = execFileSync("opencode-cli", ["status"], { encoding: "utf8", timeout: 15000 })
        const j = JSON.parse(info)
        console.log("service  :", j.version, j.urls?.[0] ?? "-")
      } catch (e) {
        console.log("service  : ERROR", e.message)
      }
      break
    }

    case "status":
      run("opencode-cli", ["status"])
      break

    case "models":
      run("opencode-cli", ["models", ...args])
      break

    case "run":
      if (!args.length) throw new Error("Pakai: v3 run <teks>")
      run("opencode-cli", ["run", ...args])
      break

    case "console":
      run("console-cli", args)
      break

    case "gh":
      run("gh-cli", args)
      break

    case "compat": {
      const target = args[0] ?? execFileSync("opencode", ["--version"], { encoding: "utf8" }).trim()
      console.log(`OpenCode: ${String(target).trim()}`)
      console.log(`Didukung: ${supportedLine()}`)
      console.log(inRange(target) ? "STATUS: KOMPATIBEL ✅" : "STATUS: TIDAK kompatibel ❌")
      if (!inRange(target)) process.exitCode = 1
      break
    }

    case "install": {
      const wanted = args[0]
      if (wanted && !inRange(wanted)) {
        throw new Error(`Versi ${wanted} di luar rentang ${supportedLine()}`)
      }
      if (wanted) {
        console.log(`Memasang OpenCode ${wanted} via installer resmi v2 ...`)
        run("bash", ["-c", `curl -fsSL https://opencode.ai/v2/install | bash -s -- --version ${wanted} --no-modify-path`])
      } else {
        console.log(`OpenCode resmi belum merilis v3.
Installer resmi yang tersedia:
  curl -fsSL https://opencode.ai/v2/install | bash

Versi terpasang saat ini: ${execFileSync("opencode", ["--version"], { encoding: "utf8" }).trim()}
Rentang didukung: ${supportedLine()}`)
      }
      break
    }

    default:
      throw new Error(`Perintah tidak dikenal: ${cmd}. Jalankan 'v3 help'.`)
  }
} catch (err) {
  console.error("ERROR:", err?.stderr?.toString?.() || err?.message || err)
  process.exit(1)
}
