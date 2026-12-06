// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tomi Vier (CEO/Owner) - The SCM Project Authors
//
// Kompatibilitas versi OpenCode v2 yang didukung SCM CLI.

export const MIN = "2.0.0"
export const MAX = "2.4.5"

export function parse(version) {
  const clean = String(version ?? "").trim()
  // Terima "2.4.5", "v2.4.5", maupun "opencode v2.4.5".
  const match = /v?(\d+)\.(\d+)\.(\d+)/.exec(clean)
  if (!match) return null
  return { major: +match[1], minor: +match[2], patch: +match[3] }
}

export function compare(a, b) {
  const A = parse(a), B = parse(b)
  if (!A || !B) return NaN
  for (const key of ["major", "minor", "patch"]) {
    if (A[key] !== B[key]) return A[key] < B[key] ? -1 : 1
  }
  return 0
}

export function inRange(version) {
  const c = compare(version, MIN)
  const d = compare(version, MAX)
  return !Number.isNaN(c) && !Number.isNaN(d) && c >= 0 && d <= 0
}

export function supportedLine() {
  return `OpenCode v${MIN} – v${MAX} (v2.x)`
}
