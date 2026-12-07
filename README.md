# v3 — SCM Project Unified CLI

`v3` adalah entrypoint tunggal untuk seluruh CLI yang dibangun The SCM Project.
**Ini bukan rilis OpenCode v3 resmi** — OpenCode resmi saat ini v2.x dan belum
memiliki endpoint `https://opencode.ai/v3/install` (404).

- Versi: 3.0.0
- Lisensi: GPL-3.0-only
- Owner: Tomi Vier (CEO/Owner) — The SCM Project

## Pasang

```bash
cd /root/v3-cli
npm link
v3 version
```

## Perintah

```bash
v3 doctor [--json]           # cek binary, service, kompatibilitas
v3 version [--json]          # versi v3 + komponen
v3 compat [versi] [--json]    # cek kompatibilitas OpenCode v2.0.0 - v2.4.5
v3 status                    # status OpenCode service
v3 models [filter]           # daftar model
v3 agents                    # daftar agent
v3 providers                 # daftar provider
v3 sessions                  # daftar sesi
v3 run <teks>                # jalankan prompt
v3 console <cmd...>          # console-cli
v3 gh <cmd...>               # gh-cli
v3 install [versi]           # info / pasang OpenCode v2 resmi
v3 whoami [--json]           # identitas gabungan: service, Console, GitHub
v3 paths [--json]            # lokasi config, data, state, cache, log, binary
v3 logs [--lines N] [--follow] [--json]  # baca log OpenCode
v3 menu                      # menu bernomor interaktif
v3 help [perintah]           # bantuan umum / per perintah
```

`--json` menghasilkan output terstruktur untuk scripting (doctor, version,
compat, whoami, paths, logs).

## Fitur v3-only (tidak ada di OpenCode v2)

- `whoami` — satu tampilan identitas: service OpenCode, akun Console
  (user/workspace/role), dan akun GitHub.
- `paths` — lokasi config/data/state/cache/log/binary (XDG-aware).
- `logs` — baca log OpenCode tanpa buka file manual (`--lines`, `--follow`).
- `menu` — menu bernomor interaktif untuk semua perintah di atas.
- `--json` global untuk perintah yang mendukung.
- `compat` / `doctor` — cek kompatibilitas versi OpenCode dengan rentang v3.

## Komponen

| CLI | Versi | Fungsi |
|---|---|---|
| `opencode-cli` | 1.0.0 | Klien `@opencode/client` ke server lokal |
| `console-cli` | 1.0.0 | OpenCode Console API |
| `gh-cli` | 1.0.0 | Akun GitHub tom05ivier-commits |

## Struktur

```
bin/v3.js         # entrypoint tipis
lib/commands.js   # implementasi perintah + help
lib/compat.js     # rentang versi OpenCode yang didukung
lib/exec.js       # resolusi binary, capture/inherit proses
lib/paths.js      # lokasi XDG OpenCode
test/             # node:test (unit + e2e CLI)
```

## Test

```bash
npm test
```
