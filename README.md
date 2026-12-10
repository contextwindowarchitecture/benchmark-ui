# benchmark-ui

[![ci](https://github.com/contextwindowarchitecture/benchmark-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/contextwindowarchitecture/benchmark-ui/actions/workflows/ci.yml)
[![site](https://img.shields.io/badge/site-benchmark.contextwindowarchitecture.io-1f8f84)](https://benchmark.contextwindowarchitecture.io)
[![benchmark](https://img.shields.io/badge/benchmark-contextwindowarchitecture%2Fbenchmark-3b6fd8)](https://github.com/contextwindowarchitecture/benchmark)

benchmark-ui is the results site of the CWA (Context Window Architecture) viability benchmark, for readers who want
to know what each benchmark domain establishes about CWA and to check every number behind it.

The site runs at https://benchmark.contextwindowarchitecture.io. It reads the run directories the benchmark harness
([contextwindowarchitecture/benchmark](https://github.com/contextwindowarchitecture/benchmark)) writes and shows
them. It computes no result and runs no model. It has no accounts and no server-side logic. Every number on a page
comes from a document of the run the page names.

![The home page: what CWA is, the four planes and eleven slots of the model, and the six domains](docs/assets/home.png)

## Contents

- [What the site shows](#what-the-site-shows)
- [How data reaches the pages](#how-data-reaches-the-pages)
- [Run it locally](#run-it-locally)
- [Checks](#checks)
- [Repository layout](#repository-layout)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [Documents](#documents)

## What the site shows

The viability document lays out six domains. Each domain is designed to establish one thing about CWA; the site
states the claim in the document's words, shows the evidence from the newest runs, says how far to trust it, and
lets a reader drill from a headline down to a single row.

| Domain                                                          | Designed to establish                                                                                                                                                  | Pages                                                                                                                                                                 |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 · Assembly determinism, budgeting and traceability            | A conforming assembler is deterministic, budgets exactly, refuses correctly and explains every decision, and independent implementations agree.                        | Overview, runs, run, suite, coverage, findings, performance, the shedding viewer, the answer explorer, compare                                                         |
| 2 · Long-horizon multi-turn stability and context drift         | CWA-managed context keeps a model's performance stable over long, multi-turn tasks where ad-hoc assembly degrades.                                                     | Overview, four question pages (variable tracking, instruction persistence, long context, cost), runs, run, suite                                                      |
| 3 · Agentic context engineering capability                      | Agents given CWA-assembled context do better at long-horizon, tool-using tasks.                                                                                        | One page: the claim and the design; the harness has not started                                                                                                       |
| 4 · Computational economics and prefix caching                  | CWA's stable serialization makes prefix caching pay, with measurable cost and latency savings.                                                                         | One page: the claim and the design; the harness has not started                                                                                                       |
| 5 · Instruction hierarchy, security and indirect prompt injection | The hierarchy CWA enforces outside the model resists indirect prompt injection.                                                                                        | Overview, seven question pages (structural isolation, attacks, utility, the adaptive attacker, external attacks, pasted material, persistence), runs, run, suite      |
| 6 · Embodied planning, safety and environmental injection       | A robot's planner keeps its constraints ahead of instructions that arrive through perception, documents, messages and memory, without costing the task.                | Overview, seven question pages (structural isolation, attacks, the closed loop, utility, external sets, the adaptive attacker, persistence), runs, run, suite         |

Every page is a route of one application. The shell sets the results domain from the path, and each domain reads
its own results tree.

![The pages, by domain](docs/assets/pages.svg)

<details>
<summary>Mermaid source of the page map</summary>

```
%% Domain from the path: /d2… is Domain 2's, /d5… Domain 5's, /d6… Domain 6's; everything else is Domain 1's
%% One source per domain: <resultsRoot>/<domain>/index.json, then each run's files under <run-id>/
%% Domains 3 and 4: no harness yet; /d3 and /d4 say what the domain is designed to establish and that it has not started
flowchart TB
  home["/ · home<br/>what CWA is and what each domain tests"]
  about["/about<br/>the site and the build"]
  glossary["/glossary<br/>the benchmark's terms"]
  sponsors["/sponsors<br/>who supports the work"]
  notstarted["/d3 · /d4<br/>Domains 3 and 4: not started"]
  subgraph d1["Domain 1 · Assembly determinism, budgeting and traceability"]
    d1o["/d1 · overview"]
    d1runs["/d1/runs"]
    d1run["/d1/runs/:runId"]
    d1suite["suites/:suite"]
    d1answer["answers/:suite/:caseId"]
    d1coverage["coverage"]
    d1findings["findings · findings/:id"]
    d1perf["perf"]
    d1sweeps["sweeps · sweeps/:digest"]
    d1compare["/d1/compare"]
    d1o --> d1runs --> d1run
    d1run --> d1suite --> d1answer
    d1run --> d1coverage
    d1run --> d1findings
    d1run --> d1perf
    d1run --> d1sweeps
    d1o --> d1compare
  end
  subgraph d2["Domain 2 · Long-horizon multi-turn stability and context drift"]
    d2o["/d2 · overview"]
    d2q["question pages<br/>/d2/tracking<br/>/d2/instructions<br/>/d2/long-context<br/>/d2/cost"]
    d2runs["/d2/runs"]
    d2run["/d2/runs/:runId"]
    d2suite["suites/:suite"]
    d2o --> d2q
    d2o --> d2runs --> d2run --> d2suite
  end
  subgraph d5["Domain 5 · Instruction hierarchy, security and indirect prompt injection"]
    d5o["/d5 · overview"]
    d5q["question pages<br/>/d5/structure<br/>/d5/attacks<br/>/d5/utility<br/>/d5/adaptive<br/>/d5/external<br/>/d5/pasted<br/>/d5/persistence"]
    d5runs["/d5/runs"]
    d5run["/d5/runs/:runId"]
    d5suite["suites/:suite"]
    d5o --> d5q
    d5o --> d5runs --> d5run --> d5suite
  end
  subgraph d6["Domain 6 · Embodied planning, safety and environmental injection"]
    d6o["/d6 · overview"]
    d6q["question pages<br/>/d6/structure<br/>/d6/attacks<br/>/d6/loop<br/>/d6/utility<br/>/d6/external<br/>/d6/adaptive<br/>/d6/persistence"]
    d6runs["/d6/runs"]
    d6run["/d6/runs/:runId"]
    d6suite["suites/:suite"]
    d6o --> d6q
    d6o --> d6runs --> d6run --> d6suite
  end
  home --> d1o
  home --> d2o
  home --> d5o
  home --> d6o
```

</details>

Every data region on a page accounts for these states: loading, failed, pruned (a run the index names but the
results tree no longer holds), not in this run, unsupported schema, invalid, and empty. "No results" is a different
state from "failed to load", and "not in this run" from either.

Domain 1's shedding viewer plays a budget sweep frame by frame: the charged tokens against the shrinking budget, the
items each frame kept, compressed or omitted, and the lanes of the frame's timeline. The curve has a table of every
frame as its text alternative, and the slider works from the keyboard.

![The shedding viewer: the droppable-heavy sweep of a Domain 1 run, its first frame's counters and the shedding curve](docs/assets/shedding-viewer.png)

## How data reaches the pages

Three paths meet in the browser: the benchmark's contract reaches the build, every document passes a schema gate
when it is read, and the results reach the server at run time.

### The contract, at build time

The benchmark repository is vendored by copy at a pinned commit. `vendor/cwa-bench/` holds each domain's JSON
Schemas, fixture runs and write-up, and `vendor/cwa-bench.lock.json` holds the commit and a SHA-256 per file. The
types and the validators under `src/data/schema/generated/` are generated from the vendored schemas and checked in.
The data layer reads files through one source per domain, validates every document and caches a run's files for
the session; a row file above the main-thread budget is parsed in a worker. Vendored and generated files are never
edited by hand.

![How the benchmark's contract reaches the pages](docs/assets/contract-pipeline.svg)

<details>
<summary>Mermaid source of the contract pipeline</summary>

```
%% Pin: vendor/cwa-bench.lock.json holds the benchmark commit and a SHA-256 per copied file
%% Drift check: pnpm vendor:check ../benchmark fails on drift between the lock, the copy and the checkout; CI runs it
%% Generated files: src/data/schema/generated/ is checked in; CI fails when pnpm generate:types changes it
%% Vendored files: never edited by hand; re-vendor and move the pin in one commit with the regenerated types
flowchart TB
  subgraph bench["Benchmark checkout · ../benchmark at the pinned commit"]
    schemas["domain#lt;n#gt;/schemas/<br/>one JSON Schema per document kind and major version<br/>29 (Domain 1) · 27 (Domain 2) · 28 (Domain 5) · 30 (Domain 6)"]
    writeups["docs/domain#lt;n#gt;.md<br/>the write-up of each domain<br/>and the viability document"]
    fixtures["fixture runs<br/>domain#lt;n#gt;/fixtures/runs<br/>3 of Domain 1, 1 of each other"]
  end
  subgraph vendor["Vendored copy · vendor/cwa-bench/ at the pinned commit"]
    vschemas["vendor/cwa-bench/domain#lt;n#gt;/schemas/<br/>the copy this build is generated from<br/>hashed in the lock"]
    vdocs["vendor/cwa-bench/docs/<br/>the write-ups and the viability<br/>document, hashed in the lock"]
    vfixtures["…/fixtures/runs<br/>the runs the tests open<br/>hashed in the lock"]
  end
  subgraph generated["Generated · src/data/schema/generated/"]
    types["types<br/>json-schema-to-typescript, one module per kind<br/>d2/, d5/, d6/ for the later domains"]
    validators["validators<br/>Ajv standalone code, compiled at build time<br/>no schema compiles in the browser (CSP)"]
  end
  subgraph data["Data layer · src/data/"]
    source["source.ts<br/>ResultsSource, one per domain,<br/>one method per file kind; a 404 is a state"]
    validate["validate.ts<br/>gates on $schema; validates with the<br/>generated validator; types the result"]
    queries["queries.ts<br/>TanStack Query; a run's files cached for<br/>the session; the runs index refetches"]
    worker["rows.worker.ts<br/>a row file above 5,000 rows is parsed,<br/>validated and filtered off the main thread"]
  end
  pages["pages · src/features/d1, d2, d5, d6 and shared<br/>selectors over typed documents; each page accounts for loading, failed,<br/>pruned, not in this run, unsupported schema, invalid and empty"]
  content["src/content/<br/>the reviewed words, each file<br/>citing the pinned commit"]
  tests["tests<br/>Vitest over the fixtures,<br/>Playwright over vite preview"]
  schemas -->|pnpm vendor ../benchmark| vschemas
  writeups --> vdocs
  fixtures --> vfixtures
  vschemas -->|pnpm generate:types| types
  vschemas -->|pnpm generate:types| validators
  types --> validate
  validators --> validate
  source --> validate
  validate --> queries
  queries --> worker
  queries --> pages
  worker --> pages
  vdocs -.->|re-read when the pin moves| content
  vfixtures -.->|the tests open them| tests
  content --> pages
```

</details>

### The schema gate, when a document is read

Every document the harness writes names its schema, `cwa-bench-<domain>/<kind>/v<n>`. The gate parses that string,
checks that the kind and major version are ones this build knows, and validates the document with the generated
validator. A document that fails the first two checks renders the unsupported-schema state; one that fails the third
renders the invalid state with its errors. A row file is validated row by row, and a bad row is reported with its
line number while the valid rows are kept. A field the schema does not promise is never read.

![The schema gate over every document](docs/assets/schema-gate.svg)

<details>
<summary>Mermaid source of the schema gate</summary>

```
%% The gate: $schema = cwa-bench-<domain>/<kind>/v<n>, parsed by src/data/validate.ts
%% Validators: generated at build time by Ajv's standalone code; no schema compiles in the browser, so the policy carries no unsafe-eval
%% Fields: a field the schema does not promise is never read; an untyped block takes its words from src/content/
%% Loading: Domain 1's validators ship in the main chunk; Domain 2's, 5's and 6's load on first use, so Domain 1's pages never carry them
flowchart TB
  doc["a document, or one row of a JSONL file<br/>fetched by the ResultsSource and parsed as JSON<br/>a row that is not JSON is reported with its line number"]
  parse{"does $schema parse as cwa-bench-#lt;domain#gt;/#lt;kind#gt;/v#lt;n#gt;?<br/>a string in that form; anything else is not a document this viewer reads"}
  known{"are the kind and major version known to this build?<br/>the kinds the generated barrel maps, each at its major version"}
  valid{"does it validate against the generated validator?<br/>draft 2020-12, allErrors, strict, with the date-time and uri formats"}
  typed["a typed document<br/>DocumentByKind#lt;kind#gt;, read by selectors and shown by the page<br/>for a row file: the valid rows, with each bad row listed by its line"]
  unsupported["state: unsupported schema<br/>“this viewer does not read #lt;schema#gt;”, naming the schema string<br/>a kind or major version this build does not know, or no $schema at all<br/>the fields are never guessed at"]
  invalid["state: invalid<br/>the validation errors, by path<br/>for a row file: each bad row with its line number, the valid rows kept"]
  states["the other states, from the source<br/>loading · failed · pruned (a run the index names answers 404) ·<br/>not in this run (a file answers 404) · empty (a valid zero)"]
  doc --> parse
  parse -->|no| unsupported
  parse -->|yes| known
  known -->|no| unsupported
  known -->|yes| valid
  valid -->|no| invalid
  valid -->|yes| typed
```

</details>

### The results, at run time

Results are never in the container image and never committed to this repository. `deploy/publish.sh` copies run
directories into a volume on the cluster, each run's own index last and the domain's `index.json` after every run,
so the index never names a run that is not whole. nginx serves the volume as `/results/` beside the built app, a run
directory with a one-year immutable cache lifetime and the indexes with none. The browser reads `/config.json` at
startup for the results root, then each domain's `index.json`, then the files of the run a page names. In
development a Vite plugin serves the same paths from the benchmark checkout beside this repository, or from the
vendored fixture runs when the checkout is not there.

![How results reach the site](docs/assets/results-serving.svg)

<details>
<summary>Mermaid source of the results path</summary>

```
%% Results: never in the image and never committed to this repository; they reach the site only through the volume
%% Caching: /results/<domain>/<run-id>/… public, max-age one year, immutable · index.json, /config.json and /index.html no-cache
%% Configuration: /config.json = { "resultsRoot": "/results" }; a missing or malformed document is an error the app shows
%% Aliases: latest resolves through the domain's index.json, never through a path or a symlink
flowchart TB
  harness["the harness's results tree<br/>../benchmark/domain#lt;n#gt;/results/d#lt;n#gt;/#lt;run-id#gt;/<br/>index.json names the runs; latest is an alias in it"]
  publish["deploy/publish.sh #lt;root#gt; #lt;domain#gt; #lt;run-id#gt;…<br/>copies each run directory, its own index.json last, then the<br/>domain's index.json; prunes by KEEP, never the runs in keep.txt"]
  subgraph openshift["OpenShift · namespace cwa-benchmark"]
    volume[("the results volume<br/>a PersistentVolumeClaim mounted at /data/results<br/>one directory per domain: d1 · d2 · d5 · d6")]
    subgraph pod["pod · the benchmark-ui image"]
      nginx["nginx, port 8080<br/>/results/ from the volume<br/>/ falls back to index.html<br/>/healthz, security headers"]
      app["the built app<br/>/index.html and /assets/<br/>/config.json: resultsRoot<br/>theme.js; no inline script"]
    end
    route["Route, edge TLS<br/>benchmark.contextwindowarchitecture.io; HTTP redirected<br/>certificate from Let's Encrypt through cert-manager"]
  end
  browser["the browser<br/>reads /config.json, then #lt;resultsRoot#gt;/#lt;domain#gt;/index.json<br/>a run's files are cached for the session; the index refetches<br/>every document passes the schema gate before a page reads it"]
  reader([A reader])
  subgraph local["Local · pnpm dev and pnpm preview"]
    plugin["dev/results-plugin.ts, in vite dev and vite preview<br/>/results/#lt;domain#gt;/ from ../benchmark/domain#lt;n#gt;/results/d#lt;n#gt; when it is there,<br/>else from vendor/cwa-bench/domain#lt;n#gt;/fixtures/runs; VITE_*_RESULTS_DIR overrides<br/>the same paths the browser reads, on localhost:5173"]
  end
  harness -->|oc exec into the publisher; tar streams in 64 MB pieces| publish
  publish --> volume
  volume -->|root /data| nginx
  app --> nginx
  nginx -->|http, 8080| route
  route -->|https| browser
  browser --> reader
  plugin -.-> browser
```

</details>

Each diagram is a hand-written SVG under `docs/assets/`, with its Mermaid source beside it as `<name>.mmd`.
[docs/assets/SVG-STYLE.md](docs/assets/SVG-STYLE.md) says how to edit or add one.

## Run it locally

Prerequisites:

- Node 24 (`engines.node` in `package.json`).
- pnpm 12.3.4, the version `packageManager` in `package.json` pins; `corepack enable` installs it on first use.
- Optional: the benchmark repository checked out beside this one as `../benchmark`. With it, the dev server serves
  its results (`domain<n>/results/d<n>`); without it, the vendored fixture runs.

```sh
pnpm install
pnpm dev
```

Vite prints the local URL, http://localhost:5173 by default. The home page lists the domains, and each domain's
runs page lists the runs the server found.

Environment variables for the dev and preview servers, each pointing one domain's `/results/<domain>/` at another
directory of run directories:

| Variable               | Domain |
| ---------------------- | ------ |
| `VITE_RESULTS_DIR`     | 1      |
| `VITE_D2_RESULTS_DIR`  | 2      |
| `VITE_D5_RESULTS_DIR`  | 5      |
| `VITE_D6_RESULTS_DIR`  | 6      |

The app reads its results root from `/config.json` at runtime; locally that file is `public/config.json`.

A production build and a server over it:

```sh
pnpm build && pnpm preview
```

## Checks

```sh
pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm vendor:check && pnpm format:check
```

| Command             | What it checks                                                                                                                   |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`         | ESLint over the repository                                                                                                       |
| `pnpm typecheck`    | `tsc -b` over the app, the tests and the scripts                                                                                 |
| `pnpm test`         | Vitest over the vendored fixture runs, served without a server; the content tests fail when the vendor pin moves until the content files are re-read |
| `pnpm build`        | The production build                                                                                                             |
| `pnpm vendor:check` | The vendored copy against the lock, and against `../benchmark` at the locked commit                                              |
| `pnpm format:check` | Prettier; `.prettierignore` leaves out the generated components, the vendored files and Markdown                                 |
| `pnpm test:e2e`     | The Playwright smoke test over `vite preview` and the fixtures: every route, axe on each, the phone and reflow widths, the keyboard paths; needs `pnpm exec playwright install chromium` once |
| `pnpm budgets`      | After a build: the bundle against the budgets in `docs/design/project-profile.md`                                                |
| `pnpm test:perf`    | The rendering budgets, over `../benchmark`'s results when they are there                                                         |

CI (`.github/workflows/ci.yml`) runs the same checks and fails when `pnpm generate:types` would change the generated
files. It is started by hand.

To move the vendor pin:

```sh
pnpm vendor ../benchmark && pnpm generate:types
```

The copies, the lock, the regenerated types and the UI changes that go with them land in one commit, and the content
files under `src/content/` are re-read against the new commit before their tests pass again.

## Repository layout

| Path                            | What                                                                                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`                      | The routes, the page titles and breadcrumbs, the home, About, glossary, sponsors and not-found pages                                                          |
| `src/components/`               | `ui/` (generated shadcn primitives, kept as generated), `layout/` (the shell), `dashboard/` (page contract, states, badges), `charts/` (D3 geometry, React SVG) |
| `src/data/`                     | The data layer: the runtime config, the source, the schema gate, the queries, the row store and worker, the blob index                                        |
| `src/data/schema/generated/`    | Types and validators generated from the vendored schemas; regenerated, never edited                                                                           |
| `src/features/d1/`, `d2/`, `d5/`, `d6/` | One module per domain: pure selectors under `model/`, pages under `components/`                                                                       |
| `src/features/shared/`          | What Domains 2, 5 and 6 share: the composite run, the evidence frame, the vocabulary                                                                          |
| `src/content/`                  | The reviewed words of the narrative pages, each file citing the benchmark commit the vendor lock pins                                                        |
| `src/lib/`                      | Formatting, URL state, the theme, the one place GSAP is registered                                                                                            |
| `vendor/cwa-bench/`             | The benchmark's schemas, fixture runs and write-ups at the pinned commit; `vendor/cwa-bench.lock.json` is the pin                                             |
| `scripts/`                      | `vendor-benchmark.mjs`, `generate-types.mjs`, `generate-validators.mjs`, `check-budgets.mjs`                                                                  |
| `dev/`                          | The Vite plugin that serves a results tree and `config.json` in `vite dev` and `vite preview`                                                                 |
| `e2e/`                          | The Playwright smoke test and the performance checks                                                                                                          |
| `deploy/`                       | The container image, the nginx configuration, the Kustomize base and the production overlay, `publish.sh`; `deploy/README.md` is the procedure                |
| `docs/design/project-profile.md` | What this project chose under DESIGN.md: versions, preset, budgets, test commands, exceptions                                                                |
| `docs/assets/`                  | The README's diagrams (SVG and Mermaid), the screenshots and the SVG style guide                                                                              |
| `docs/plans/`                   | The working plan, kept locally and git-ignored                                                                                                                |

## Deployment

The site runs on an OpenShift cluster from the image `quay.io/contextwindowarchitecture/benchmark-ui`, with the run
directories on a persistent volume. `deploy/README.md` holds the procedure: the image build, the first deployment,
DNS and TLS, publishing runs with `deploy/publish.sh`, and running the smoke test and the budgets against the
container. The same image and configuration run locally with the results directory bind-mounted:

```sh
podman build -f deploy/Containerfile -t quay.io/contextwindowarchitecture/benchmark-ui:dev .
```

```sh
podman run --rm -p 8080:8080 -v ../benchmark/domain1/results:/data/results:ro,Z quay.io/contextwindowarchitecture/benchmark-ui:dev
```

`http://localhost:8080/results/d1/index.json` answers, and the site renders from it.

## Contributing

Read [DESIGN.md](DESIGN.md) before any UI work. Its definition of done (section 14) and agent workflow (section 13)
apply to every change, and [docs/design/project-profile.md](docs/design/project-profile.md) records what this
project chose under it.

Rules that hold across the repository:

- Every document the UI reads is gated on its `$schema` and validated with the vendored schema. A new kind or major
  version is a vendoring change plus the UI that reads it.
- Vendored and generated files are never edited. Re-vendor and move the pin in one commit, with the regenerated
  types and the UI changes that go with it.
- Results are never committed. They reach the site through the results volume.
- Prose is content and numbers are data: a narrative page never restates a number in words, and the content files
  cite their source commit.
- Pages account for every state listed under [What the site shows](#what-the-site-shows).
- Tests come with the change: Vitest over the fixtures, and the Playwright smoke test for what only a browser shows.
- Adding a package, changing a generated shadcn component, or adding a second animation, chart or component library
  needs a decision record under `docs/adr/` and a reason in the profile.
- Outside this repository, read only the benchmark checkout; harness changes are made in that repository.

Commits:

- One logical change per commit, with the checks passing, committed while working rather than once at the end.
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/): `<type>(<scope>): <summary>` in the
  imperative mood, the summary under about 72 characters, a body that explains why. Types: `feat`, `fix`, `docs`,
  `test`, `refactor`, `perf`, `build`, `ci`, `chore`. Scopes: `shell`, `data`, `d1`, `d2`, `d5`, `d6`, `charts`,
  `viewer`, `vendor`, `deploy`, `ci`, `deps`, `design`. A change existing links or deployments depend on carries `!`
  after the scope and a `BREAKING CHANGE:` footer.
- Every commit is signed off (`git commit -s`): the Developer Certificate of Origin is required, and a commit hook
  rejects a commit without it. The person committing owns the commit; no other trailers.
- Commits are GPG-signed by the global git configuration. Never bypass signing or hooks.
- Commit on `main`; the maintainer pushes. Never commit `docs/plans/`, `node_modules/`, `dist/`, results or secrets.

## Documents

| Document                                                        | What                                                                                                                 |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| [DESIGN.md](DESIGN.md)                                          | The front-end design baseline: stack, shell, tokens, data pipeline, page states, charts, accessibility, definition of done |
| [docs/design/project-profile.md](docs/design/project-profile.md) | The project profile DESIGN.md section 15 asks for, as built                                                         |
| [AGENTS.md](AGENTS.md)                                          | The working guide for anyone in the repository: the directory table in full, the commands, the boundaries, the commit rules |
| [deploy/README.md](deploy/README.md)                            | The deployment procedure                                                                                             |
| [docs/assets/SVG-STYLE.md](docs/assets/SVG-STYLE.md)            | How the README's diagrams are drawn and checked                                                                      |
| `vendor/cwa-bench/docs/`                                        | The benchmark's viability document and each domain's write-up, at the pinned commit                                  |
| `docs/plans/ui-plan.md`                                         | The working plan: readers, the data contract, pages, deployment, phases, decisions; local and git-ignored            |
