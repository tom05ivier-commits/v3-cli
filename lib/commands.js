// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tomi Vier (CEO/Owner) - The SCM Project Authors
//
// Implementasi perintah v3.

import { existsSync, readFileSync } from "node:fs"
import { createInterface } from "node:readline/promises"
import { inRange, MAX, MIN, supportedLine } from "./compat.js"
import {
  capture,
  inherit,
  resolveOpencodeBin,
  tryCapture,
  tryJson,
  versionLine,
  which,
} from "./exec.js"
import { opencodePaths } from "./paths.js"

export const VERSION = "3.0.0"

function printJson(value) {
  console.log(JSON.stringify(value, null, 2))
}

function printRows(rows) {
  const width = Math.max(...rows.map(([key]) => key.length))
  for (const [key, value] of rows) console.log(`${key.padEnd(width)} : ${value}`)
}

function installedOpencodeVersion() {
  return capture(resolveOpencodeBin(), ["--version"])
}

function compatInfo(target) {
  return {
    opencode: String(target).trim(),
    supported: { min: MIN, max: MAX },
    compatible: inRange(target),
  }
}

function compatText(info) {
  console.log(`OpenCode: ${info.opencode}`)
  console.log(`Didukung: ${supportedLine()}`)
  console.log(info.compatible ? "STATUS: KOMPATIBEL ✅" : "STATUS: TIDAK kompatibel ❌")
}

// --- parsing output CLI lain -------------------------------------------------

// console-cli whoami: bagian "=== NAMA ===" diikuti JSON.
export function parseConsoleWhoami(text) {
  const sections = {}
  let current = null
  let buffer = []
  const flush = () => {
    if (!current) return
    const raw = buffer.join("\n").trim()
    try {
      sections[current] = JSON.parse(raw)
    } catch {
      sections[current] = raw
    }
  }
  for (const line of String(text).split("\n")) {
    const match = /^=== (.+) ===$/.exec(line.trim())
    if (match) {
      flush()
      current = match[1]
      buffer = []
    } else if (current) {
      buffer.push(line)
    }
  }
  flush()
  return sections
}

// gh-cli whoami: baris token (disamarkan) lalu objek JSON user.
export function parseGhWhoami(text) {
  const raw = String(text)
  const start = raw.indexOf("{")
  if (start < 0) return { raw: raw.trim() }
  try {
    return JSON.parse(raw.slice(start))
  } catch {
    return { raw: raw.trim() }
  }
}

function whoamiData() {
  const service = tryJson("opencode-cli", ["status"])
  const consoleResult = tryCapture("console-cli", ["whoami"])
  const ghResult = tryCapture("gh-cli", ["whoami"])
  return {
    service: service.ok ? service.value : { error: service.error },
    console: consoleResult.ok
      ? parseConsoleWhoami(consoleResult.value)
      : { error: consoleResult.error },
    github: ghResult.ok ? parseGhWhoami(ghResult.value) : { error: ghResult.error },
  }
}

// --- daftar perintah --------------------------------------------------------

const COMMANDS = {
  doctor: {
    usage: "",
    summary: "Cek binary, service, dan kompatibilitas",
    async run(_args, { json }) {
      const binaries = Object.fromEntries(
        ["opencode", "opencode-cli", "console-cli", "gh-cli"].map((name) => [name, which(name)]),
      )
      const service = tryJson("opencode-cli", ["status"])
      let compat = null
      try {
        compat = compatInfo(installedOpencodeVersion())
      } catch (error) {
        compat = { error: error.message }
      }
      const report = {
        node: process.version,
        v3: { version: VERSION, directory: process.cwd() },
        binaries,
        service: service.ok ? service.value : { error: service.error },
        compat,
      }
      if (json) return printJson(report)

      console.log("=== v3 doctor ===")
      console.log("node        :", report.node)
      console.log("v3          :", `${VERSION} (${report.v3.directory})`)
      for (const [name, bin] of Object.entries(binaries)) {
        console.log(`${name.padEnd(12)}:`, bin ? `terpasang (${bin})` : "TIDAK ditemukan")
      }
      if (service.ok) {
        console.log("service     :", service.value.version, service.value.urls?.[0] ?? "-")
      } else {
        console.log("service     : ERROR", service.error)
      }
      if (compat?.error) console.log("kompatibilitas: ERROR", compat.error)
      else {
        console.log(
          "kompatibilitas:",
          compat.compatible ? "KOMPATIBEL ✅" : "TIDAK kompatibel ❌",
          `(${compat.opencode.trim()} vs ${MIN} – ${MAX})`,
        )
      }
    },
  },

  version: {
    usage: "",
    summary: "Versi v3 dan komponen",
    run(_args, { json }) {
      const components = {
        opencode: versionLine("opencode-cli"),
        console: versionLine("console-cli"),
        gh: versionLine("gh-cli"),
      }
      if (json) {
        return printJson({ name: "v3", version: VERSION, project: "SCM Project", components })
      }
      console.log(`v3 ${VERSION} (SCM Project)`)
      console.log("opencode :", components.opencode)
      console.log("console  :", components.console)
      console.log("gh       :", components.gh)
    },
  },

  compat: {
    usage: "[versi]",
    summary: `Cek kompatibilitas OpenCode (${MIN} – ${MAX})`,
    run(args, { json }) {
      const info = compatInfo(args[0] ?? installedOpencodeVersion())
      if (!info.compatible) process.exitCode = 1
      if (json) return printJson(info)
      compatText(info)
    },
  },

  status: {
    usage: "",
    summary: "Status OpenCode service",
    run() {
      inherit("opencode-cli", ["status"])
    },
  },

  models: {
    usage: "[filter]",
    summary: "Daftar model via opencode-cli",
    run(args) {
      inherit("opencode-cli", ["models", ...args])
    },
  },

  agents: {
    usage: "",
    summary: "Daftar agent",
    run() {
      inherit("opencode-cli", ["agents"])
    },
  },

  providers: {
    usage: "",
    summary: "Daftar provider",
    run() {
      inherit("opencode-cli", ["providers"])
    },
  },

  sessions: {
    usage: "",
    summary: "Daftar sesi",
    run() {
      inherit("opencode-cli", ["sessions"])
    },
  },

  run: {
    usage: "<teks>",
    summary: "Jalankan prompt via opencode-cli",
    run(args) {
      if (!args.length) throw new Error("Pakai: v3 run <teks>")
      inherit("opencode-cli", ["run", ...args])
    },
  },

  console: {
    usage: "<cmd...>",
    summary: "Teruskan ke console-cli",
    run(args) {
      inherit("console-cli", args)
    },
  },

  gh: {
    usage: "<cmd...>",
    summary: "Teruskan ke gh-cli",
    run(args) {
      inherit("gh-cli", args)
    },
  },

  install: {
    usage: "[versi]",
    summary: "Pasang OpenCode v2 lewat installer resmi",
    run(args) {
      const wanted = args[0]
      if (wanted && !inRange(wanted)) {
        throw new Error(`Versi ${wanted} di luar rentang ${supportedLine()}`)
      }
      if (wanted) {
        console.log(`Memasang OpenCode ${wanted} via installer resmi v2 ...`)
        inherit("bash", [
          "-c",
          `curl -fsSL https://opencode.ai/v2/install | bash -s -- --version ${wanted} --no-modify-path`,
        ])
        return
      }
      console.log(`OpenCode resmi belum merilis v3.
Installer resmi yang tersedia:
  curl -fsSL https://opencode.ai/v2/install | bash

Versi terpasang saat ini: ${installedOpencodeVersion()}
Rentang didukung: ${supportedLine()}`)
    },
  },

  whoami: {
    usage: "",
    summary: "Identitas gabungan: service, Console, GitHub",
    run(_args, { json }) {
      const data = whoamiData()
      if (json) return printJson(data)

      if (data.service.error) console.log("Service : tidak tersedia", `(${data.service.error})`)
      else {
        console.log(
          "Service :",
          data.service.version,
          "@",
          data.service.urls?.[0] ?? "-",
          `(pid ${data.service.pid ?? "?"})`,
        )
      }
      if (data.console.error) console.log("Console : tidak tersedia", `(${data.console.error})`)
      else {
        const user = data.console.USER ?? {}
        const org = data.console.ORG ?? {}
        const orgInfo = org.org ?? {}
        console.log(
          "Console :",
          `${user.name ?? "?"} <${user.email ?? "?"}>`,
          "·",
          `role ${org.role ?? user.role ?? "?"}`,
          "·",
          `${orgInfo.name ?? "?"} (${orgInfo.id ?? "?"})`,
        )
      }
      if (data.github.error) console.log("GitHub  : tidak tersedia", `(${data.github.error})`)
      else {
        const gh = data.github
        console.log(
          "GitHub  :",
          `${gh.login ?? "?"} (${gh.name ?? "?"})`,
          "·",
          gh.html_url ?? "-",
        )
      }
    },
  },

  paths: {
    usage: "",
    summary: "Lokasi config, data, log, dan binary",
    run(_args, { json }) {
      const paths = opencodePaths()
      const rows = Object.entries(paths).map(([key, value]) => [
        key,
        `${value}${existsSync(value) ? "" : " (tidak ada)"}`,
      ])
      if (json) {
        return printJson(
          Object.fromEntries(
            Object.entries(paths).map(([key, value]) => [
              key,
              { path: value, exists: key === "home" || key === "cwd" ? true : existsSync(value) },
            ]),
          ),
        )
      }
      printRows(rows)
    },
  },

  logs: {
    usage: "[opsi]",
    summary: "Baca log OpenCode (--lines N, --follow)",
    run(args, { json }) {
      let lines = 30
      let follow = false
      for (let i = 0; i < args.length; i++) {
        const arg = args[i]
        if (arg === "--follow" || arg === "-f") follow = true
        else if (arg === "--lines" || arg === "-n") lines = Number(args[++i])
        else if (arg.startsWith("--lines=")) lines = Number(arg.slice("--lines=".length))
        else throw new Error(`Opsi tidak dikenal: ${arg}. Pakai --lines N atau --follow.`)
      }
      if (!Number.isInteger(lines) || lines < 1) throw new Error("--lines harus bilangan bulat >= 1")

      const file = opencodePaths().log
      if (!existsSync(file)) throw new Error(`Log tidak ditemukan: ${file}`)
      if (follow && !json) return inherit("tail", ["-n", String(lines), "-f", file])

      const all = readFileSync(file, "utf8").split("\n")
      if (all.at(-1) === "") all.pop()
      const tail = all.slice(-lines)
      if (json) return printJson({ file, lines: tail })
      console.log(`# ${file} (${tail.length} baris terakhir)`)
      console.log(tail.join("\n"))
    },
  },

  menu: {
    usage: "",
    summary: "Menu bernomor interaktif",
    async run() {
      const items = [
        ["doctor", []],
        ["whoami", []],
        ["status", []],
        ["models", []],
        ["sessions", []],
        ["paths", []],
        ["logs", ["--lines", "15"]],
        ["help", []],
      ]
      const rl = createInterface({ input: process.stdin, output: process.stdout })
      const lines = rl[Symbol.asyncIterator]()
      try {
        while (true) {
          console.log("\n=== v3 menu ===")
          items.forEach(([name], i) => console.log(`  ${i + 1}) ${name}`))
          console.log("  0) keluar")
          process.stdout.write("Pilih nomor: ")
          const next = await lines.next()
          if (next.done) break
          const answer = String(next.value).trim()
          if (answer === "0" || answer.toLowerCase() === "q") break
          const index = Number(answer)
          const item = items[index - 1]
          if (!item) {
            console.log("Pilihan tidak valid.")
            continue
          }
          console.log()
          await runCommand(item[0], item[1], { json: false })
        }
      } finally {
        rl.close()
      }
    },
  },

  help: {
    usage: "[perintah]",
    summary: "Bantuan umum / per perintah",
    run(args) {
      if (!args.length) return process.stdout.write(mainHelp())
      const name = args[0]
      const entry = COMMANDS[name]
      if (!entry) throw new Error(`Perintah tidak dikenal: ${name}. Jalankan 'v3 help'.`)
      console.log(`v3 ${name}${entry.usage ? " " + entry.usage : ""}`)
      console.log(`  ${entry.summary}`)
    },
  },
}

const ORDER = [
  "doctor",
  "version",
  "compat",
  "status",
  "models",
  "agents",
  "providers",
  "sessions",
  "run",
  "console",
  "gh",
  "install",
  "whoami",
  "paths",
  "logs",
  "menu",
  "help",
]

export function mainHelp() {
  const lines = [
    `v3 v${VERSION} — SCM Project unified CLI`,
    "",
    "Bukan OpenCode v3 resmi. OpenCode resmi saat ini v2.x; ini entrypoint SCM.",
    "",
    "Perintah:",
  ]
  for (const name of ORDER) {
    const entry = COMMANDS[name]
    const label = `${name}${entry.usage ? " " + entry.usage : ""}`
    lines.push(`  ${label.padEnd(24)}${entry.summary}`)
  }
  lines.push(
    "",
    `Versi OpenCode yang didukung: ${supportedLine()}`,
    "",
    "Contoh:",
    "  v3 doctor",
    "  v3 whoami --json",
    "  v3 models subq",
    "  v3 console whoami",
    "  v3 gh repos",
    '  v3 run "Balas OK"',
    "",
  )
  return lines.join("\n")
}

export async function runCommand(cmd, args, options = {}) {
  const name = cmd === "-h" || cmd === "--help" ? "help" : cmd === "-v" ? "version" : cmd
  const entry = COMMANDS[name]
  if (!entry) throw new Error(`Perintah tidak dikenal: ${cmd}. Jalankan 'v3 help'.`)
  return entry.run(args, { json: false, ...options })
}
