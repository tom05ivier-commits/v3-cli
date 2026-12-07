// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tomi Vier (CEO/Owner) - The SCM Project Authors
//
// Lokasi config/data/state/cache/log OpenCode (XDG-aware).

import os from "node:os"
import path from "node:path"
import { resolveOpencodeBin } from "./exec.js"

function xdgDir(envName, fallback) {
  const base = process.env[envName]
  return base ? path.join(base, "opencode") : fallback
}

export function opencodePaths() {
  const home = os.homedir()
  const config = xdgDir("XDG_CONFIG_HOME", path.join(home, ".config", "opencode"))
  const data = xdgDir("XDG_DATA_HOME", path.join(home, ".local", "share", "opencode"))
  const state = xdgDir("XDG_STATE_HOME", path.join(home, ".local", "state", "opencode"))
  const cache = xdgDir("XDG_CACHE_HOME", path.join(home, ".cache", "opencode"))
  const tmp = path.join(os.tmpdir(), "opencode")
  return {
    home,
    cwd: process.cwd(),
    config,
    data,
    state,
    cache,
    tmp,
    log: path.join(data, "log", "opencode.log"),
    binary: resolveOpencodeBin(),
  }
}
