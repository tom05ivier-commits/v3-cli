// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 Tomi Vier (CEO/Owner) - The SCM Project Authors

import test from "node:test"
import assert from "node:assert/strict"
import { compare, inRange, parse } from "../lib/compat.js"

test("parse menerima berbagai format versi", () => {
  assert.deepEqual(parse("2.4.5"), { major: 2, minor: 4, patch: 5 })
  assert.deepEqual(parse("v2.4.5"), { major: 2, minor: 4, patch: 5 })
  assert.deepEqual(parse("opencode v2.4.5"), { major: 2, minor: 4, patch: 5 })
  assert.equal(parse("bukan-versi"), null)
})

test("compare mengurutkan versi", () => {
  assert.equal(compare("2.4.5", "2.4.5"), 0)
  assert.equal(compare("2.4.4", "2.4.5"), -1)
  assert.equal(compare("2.5.0", "2.4.5"), 1)
  assert.equal(compare("1.19.6", "2.0.0"), -1)
  assert.ok(Number.isNaN(compare("x", "2.0.0")))
})

test("inRange membatasi 2.0.0 - 2.4.5", () => {
  for (const v of ["2.0.0", "2.1.99", "2.4.5", "opencode v2.4.4"]) assert.equal(inRange(v), true)
  for (const v of ["1.19.6", "2.5.0", "3.0.0", "bukan-versi"]) assert.equal(inRange(v), false)
})
