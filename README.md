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
v3 doctor                # cek semua CLI & service
v3 version               # versi v3 + komponen
v3 compat [versi]        # cek kompatibilitas OpenCode v2.0.0 - v2.4.5
v3 install [versi]       # pasang versi v2 tertentu lewat installer resmi
v3 status                # status OpenCode service
v3 models [filter]       # daftar model
v3 run <teks>            # jalankan prompt
v3 console <cmd...>      # console-cli
v3 gh <cmd...>           # gh-cli
v3 install               # info installer resmi OpenCode v2
v3 help
```

## Komponen

| CLI | Versi | Fungsi |
|---|---|---|
| `opencode-cli` | 1.0.0 | Klien `@opencode/client` ke server lokal |
| `console-cli` | 1.0.0 | OpenCode Console API |
| `gh-cli` | 1.0.0 | Akun GitHub tom05ivier-commits |

## Test

```bash
npm test
```
