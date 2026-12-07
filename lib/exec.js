// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tomi Vier (CEO/Owner) - The SCM Project Authors
//
// Helper eksekusi proses: resolusi binary dari PATH/env, capture, inherit.

import { execFileSync, spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import path from "node:path"

export function which(name) {
  const dirs = (process.env.PATH ?? "").split(path.delimiter).filter(Boolean)
  for (const dir of dirs) {
    const candidate = path.join(dir, name)
    if (existsSync(candidate)) return candidate
  }
  return null
}

// Binary opencode: env override -> PATH -> lokasi umum. Tidak hardcode satu path.
export function resolveOpencodeBin() {
  const candidates = [
    process.env.OPENCODE_BIN,
    which("opencode"),
    "/root/.opencode/bin/opencode",
    "/usr/local/bin/opencode",
  ].filter(Boolean)
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate
  }
  return "opencode"
}

export function capture(bin, args, options = {}) {
  const r = spawnSync(bin, args, {
    encoding: "utf8",
    timeout: 30000,
    ...options,
  })
  if (r.error) throw r.error
  if (r.status !== 0) {
    const detail = (r.stderr || r.stdout || "").trim()
    throw new Error(`${bin} ${args.join(" ")} gagal (exit ${r.status})${detail ? `: ${detail}` : ""}`)
  }
  return (r.stdout ?? "").trim()
}

export function tryCapture(bin, args, options = {}) {
  try {
    return { ok: true, value: capture(bin, args, options) }
  } catch (error) {
    return { ok: false, error: error.message }
  }
}

export function tryJson(bin, args, options = {}) {
  const result = tryCapture(bin, args, options)
  if (!result.ok) return result
  try {
    return { ok: true, value: JSON.parse(result.value) }
  } catch (error) {
    return { ok: false, error: `Output bukan JSON: ${error.message}` }
  }
}

export function inherit(bin, args, options = {}) {
  const r = spawnSync(bin, args, { stdio: "inherit", ...options })
  if (r.error) throw r.error
  if (r.status !== 0) process.exit(r.status ?? 1)
}

export function versionLine(bin) {
  try {
    return execFileSync(bin, ["version"], { encoding: "utf8", timeout: 10000 }).trim()
  } catch {
    return "tidak terpasang"
  }
}
