#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tomi Vier (CEO/Owner) - The SCM Project Authors
//
// v3 — entrypoint tunggal SCM Project.
// Ini BUKAN rilis OpenCode v3 resmi (belum ada). Ini CLI v3 milik SCM yang
// menggabungkan opencode-cli, console-cli, dan gh-cli yang sudah dibangun.

import { runCommand } from "../lib/commands.js"

const argv = process.argv.slice(2)
const json = argv.includes("--json")
const rest = argv.filter((arg) => arg !== "--json")
const [cmd = "help", ...args] = rest

try {
  await runCommand(cmd, args, { json })
} catch (err) {
  console.error("ERROR:", err?.stderr?.toString?.() || err?.message || err)
  process.exit(1)
}
