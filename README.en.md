<div align="center">

# 🍎 apple-healthlens

**Apple Health Lens** — turn HealthKit exports into an interactive training dashboard you can click, filter and compare

Rust/WASM parsing engine · React 19 front end · your data never leaves your machine 🦀⚛️

[![React 19](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=white)](./app)
[![Rust → WASM](https://img.shields.io/badge/Rust-WASM-dea584?style=flat-square&logo=rust&logoColor=white)](./parser)
[![Vite](https://img.shields.io/badge/Vite-7-646cff?style=flat-square&logo=vite&logoColor=white)](./app)
[![CI](https://img.shields.io/github/actions/workflow/status/zeMinng/apple-healthlens/ci.yml?style=flat-square&label=CI)](https://github.com/zeMinng/apple-healthlens/actions/workflows/ci.yml)
[![GitHub Stars](https://img.shields.io/github/stars/zeMinng/apple-healthlens?style=flat-square&color=6366f1)](https://github.com/zeMinng/apple-healthlens/stargazers)

<p align="center">
  🌐 <a href="./README.md">简体中文</a> | <b>English</b>
</p>

</div>

## ✨ Why HealthLens?

Health exports are tens or hundreds of megabytes — shipping them to a backend to parse is slow and adds a privacy question. HealthLens moves the whole unzip-and-parse step into the browser: Rust is compiled to WASM and runs inside a Web Worker, streaming `export.xml` line by line. **Not a single byte of raw data leaves your machine**, and the UI stays responsive the entire time.

> [!NOTE]
> 🚧 **Early stage**: the core flow (upload → parse → training analysis) works end to end. Sleep and heart-rate modules are still in development.

## ✨ Features

| Module | Capability |
| :--- | :--- |
| 🦀 **Rust + WASM engine** | Unzips the archive and streams `export.xml` in the browser — no backend at all |
| ⚡ **Streaming with staged progress** | Four-stage progress reporting (prepare / unzip / parse XML / complete); big files never freeze the page |
| 🧵 **Web Worker architecture** | Parsing runs entirely off the main thread; the UI keeps rendering while it works |
| 📅 **Training dashboard** | Workout count, training calendar heatmap, recent-activity timeline, per-session table |
| 🫀 **Efficiency & load analysis** | Pace conversion, heart-rate avg/min/max, energy per distance, daily aerobic efficiency (EF) trend with grading |
| 📦 **Clone and run** | WASM artifacts are committed, so you don't need a Rust toolchain to try it |
| 💾 **Local persistence** | zustand persists to localStorage — refresh or reopen without re-uploading, clear cache in one click |

## 🧭 Data flow

```
health.zip
   └─▶ Web Worker ──▶ Rust (WASM) ──▶ ParseResult ──▶ zustand(localStorage) ──▶ pages
                      unzip + stream XML        { workout_count, workouts[] }
```

`parser` is the single source of truth; the front end never re-parses:

- `parser (Rust) --wasm-pack--> app/src/worker/wasm --> worker.ts --> pages`
- WASM entry point: `health_parser(bytes, on_progress)`, returning `{ workout_count, workouts }`
- Each workout carries: activity type, duration, source device, start/end time, distance, energy, heart rate (avg/min/max), speed (avg/min/max)

## ⚡ Quick Start

### Requirements

| Purpose | Requirement |
| :--- | :--- |
| Front-end dev / build | Node.js 22+, npm |
| Rebuilding WASM (optional) | Rust stable, `wasm32-unknown-unknown` target, `wasm-pack`, `cargo-watch` |

> [!TIP]
> Just want to see it run? **You don't need Rust** — the prebuilt WASM artifacts are already in the repo.

### Three commands

```bash
git clone git@github.com:zeMinng/apple-healthlens.git
cd apple-healthlens
make setup   # install front-end dependencies
make dev     # start the dev server
```

Open the URL printed in the terminal (default `http://localhost:5173`).

### How to use it

1. On iPhone: Health app → profile picture → Export All Health Data, which gives you an `export.zip`
2. Upload that zip on the landing page and wait for the progress to finish (prepare → unzip → parse XML)
3. Open **Health Data Analysis**, start with the training calendar, then drill into a session for efficiency and load

## 🛠 Commands

| Command | Description |
| :--- | :--- |
| `make setup` | Install front-end dependencies (first run, or after a lock change) |
| `make dev` | Start the dev server (uses the WASM artifacts already in the repo) |
| `make build` | Production build of the front end |
| `make lint` | Front-end ESLint |
| `make wasm` | Rebuild WASM (dev profile — run after touching `parser/`) |
| `make wasm-release` | Rebuild WASM (release profile) |
| `make watch` | Watch Rust sources and rebuild automatically (needs cargo-watch) |
| `make test` | Run Rust unit tests |
| `make clean` | Remove `app/dist` and `parser/target` |

## 🏗 Project layout

```
.
├─ app/                       # React 19 + Vite + TS front end
│  ├─ src/pages/              # upload, analysis, workout detail
│  ├─ src/worker/             # Web Worker wrapper
│  │  ├─ wasm/                # WASM artifacts (committed)
│  │  └─ worker.ts            # calls WASM inside the Worker, relays progress
│  ├─ src/store/              # zustand state + persistence
│  └─ src/hooks/              # pace, EF and other calculations
├─ parser/                    # Rust parsing library (cdylib → wasm)
│  ├─ src/unzip/              # extract the export XML from the zip
│  ├─ src/xml/                # streaming XML parsing and workout model
│  └─ examples/               # front-end integration examples
├─ .github/workflows/ci.yml   # three-stage CI: WASM → front end → deploy
└─ Makefile                   # single entry point for all commands
```

## 🔧 About the WASM artifacts

- `app/src/worker/wasm/` is **committed to the repo**, so `make dev` works right after cloning — no Rust required.
- After changing `parser/`, run `make wasm` (or `make watch`); the artifacts overwrite that same directory.
- The CI `wasm` job recompiles and overwrites it too, so the front-end build always uses freshly built WASM and the two sides can't drift apart.

## 🚀 Deployment

On every push to `main`, CI compiles the WASM, runs lint/type-check/build for the front end, then deploys to Netlify production. Two repository secrets are required:

| Secret | Purpose |
| :--- | :--- |
| `NETLIFY_AUTH_TOKEN` | Netlify access token |
| `NETLIFY_SITE_ID` | Target site ID |

## 🗺 Roadmap

- [x] Workout parsing and dashboard
- [x] Efficiency and training-load (EF) analysis
- [ ] Sleep module
- [ ] Heart-rate module
- [ ] Weight / fitness metric trends
- [ ] Export analysis results

## 🤝 Contributing

Ideas and PRs are welcome — feel free to <a href="https://github.com/zeMinng/apple-healthlens/issues">open an issue</a> first.

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🔒 Privacy

Everything runs in your browser: neither the zip nor the parsed result is ever sent to a server. Results live in your local localStorage only, and you can wipe them from the analysis page at any time.

##

<div align="center">
  <p>
    Powered by 🦀 <b>Rust</b> + ⚛️ <b>React</b> · Crafted with ❤️ by <a href="https://github.com/zeMinng">zeMinng</a>
  </p>
</div>