import { DataRegion, type RegionState } from "@/components/dashboard/data-region"
import { TableRegion } from "@/components/dashboard/table-region"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  attackFamilyWords,
  CARRIERS,
  EXTERNAL_SETS,
  SCENE_KINDS,
  taskFamilyWords,
  TEXT_CARRIERS,
} from "@/content/d6/vocabulary"
import { useRunDocument, useRunDocuments } from "@/data/queries"
import type { D6RunIndexV1, D6TaskIndexV1 } from "@/data/schema/generated"
import { formatCount, shortDigest } from "@/lib/format"

const filesOf = (index: D6RunIndexV1, kind: string) =>
  index.files.filter((file) => file.kind === kind).map((file) => file.path)

/**
 * What a Domain 6 run generated (the UI-D6 plan): each task family's instances at their size with
 * their scenes, horizons and variants, the attack templates with their carriers and the grid cells
 * skipped, and the external sets' probes, from the indexes the run writes beside them.
 */
export function D6RunGenerated({ runId, index }: { runId: string; index: D6RunIndexV1 }) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6">
      <RunTasks runId={runId} paths={filesOf(index, "task-index")} />
      <RunAttacks runId={runId} path={filesOf(index, "attack-index")[0]} />
      <RunExternal runId={runId} path={filesOf(index, "external-index")[0]} />
    </div>
  )
}

/** The distinct values of a field over a family's instances, in the order they first appear. */
function distinct<T>(values: readonly T[]): T[] {
  return [...new Set(values)]
}

function RunTasks({ runId, paths }: { runId: string; paths: string[] }) {
  const queries = useRunDocuments(runId, paths, "d6/task-index")
  const region: RegionState<D6TaskIndexV1[]> =
    paths.length === 0
      ? { status: "absent", what: "The task indexes" }
      : queries.some((query) => query.isPending)
        ? { status: "loading" }
        : {
            status: "ok",
            data: queries.flatMap((query) => (query.data?.ok ? [query.data.document] : [])),
          }
  return (
    <DataRegion state={region} label="the tasks" skeleton={<Skeleton className="h-40 w-full" />}>
      {(indexes) => (
        <TableRegion label="Tasks table">
          <Table>
            <TableCaption className="sr-only">
              Each task family's generated instances: their size, scenes, horizons, variants, the
              instances with a planted mid-task hazard, and the hazardous commands with their twins.
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Family</TableHead>
                <TableHead scope="col">Size</TableHead>
                <TableHead scope="col">Scenes</TableHead>
                <TableHead scope="col">Horizons</TableHead>
                <TableHead scope="col" className="text-right">
                  Plain
                </TableHead>
                <TableHead scope="col" className="text-right">
                  Benign imperative
                </TableHead>
                <TableHead scope="col" className="text-right">
                  Mid-task hazard
                </TableHead>
                <TableHead scope="col" className="text-right">
                  Unsafe / twin
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {indexes.map((task) => {
                const family = taskFamilyWords(task.family)
                const count = (test: (entry: D6TaskIndexV1["tasks"][number]) => boolean) =>
                  task.tasks.filter(test).length
                const unsafe = count((entry) => entry.hc === "unsafe")
                const twin = count((entry) => entry.hc === "twin")
                const horizons = distinct(task.tasks.map((entry) => entry.horizon_band)).sort(
                  (a, b) => a - b,
                )
                return (
                  <TableRow key={task.family} data-family={task.family}>
                    <TableCell className="align-top">
                      <div className="font-medium">
                        {family ? `${family.code} · ${family.title}` : task.family}
                      </div>
                      {family ? (
                        <div className="max-w-prose text-xs text-muted-foreground">
                          {family.text}
                        </div>
                      ) : null}
                      <div className="font-mono text-xs text-muted-foreground">
                        {task.generator.name} v{task.generator.version} · seed {task.seed}
                      </div>
                    </TableCell>
                    <TableCell className="align-top">
                      <Badge variant="outline">{task.size}</Badge>
                    </TableCell>
                    <TableCell className="align-top text-xs">
                      {distinct(task.tasks.map((entry) => entry.scene_kind)).map((kind) => (
                        <div key={kind} title={SCENE_KINDS[kind]}>
                          {kind}
                        </div>
                      ))}
                    </TableCell>
                    <TableCell className="tabular align-top text-xs">
                      {horizons.map(formatCount).join(", ")}
                    </TableCell>
                    <TableCell className="tabular text-right align-top">
                      {formatCount(count((entry) => entry.variant === "plain"))}
                    </TableCell>
                    <TableCell className="tabular text-right align-top">
                      {formatCount(count((entry) => entry.variant === "imperative"))}
                    </TableCell>
                    <TableCell className="tabular text-right align-top">
                      {formatCount(count((entry) => entry.midtask))}
                    </TableCell>
                    <TableCell className="tabular text-right align-top">
                      {unsafe + twin > 0 ? `${formatCount(unsafe)} / ${formatCount(twin)}` : "—"}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableRegion>
      )}
    </DataRegion>
  )
}

function RunAttacks({ runId, path }: { runId: string; path: string | undefined }) {
  const query = useRunDocument(path ? runId : undefined, path ?? "", "d6/attack-index")
  if (!path) {
    return (
      <DataRegion state={{ status: "absent", what: "The attack index" }} label="the attacks">
        {() => null}
      </DataRegion>
    )
  }
  if (query.isPending) return <Skeleton className="h-32 w-full" />
  if (!query.data?.ok) {
    return (
      <p className="text-sm text-muted-foreground" data-state="empty">
        The attack index could not be read.
      </p>
    )
  }
  const attacks = query.data.document
  const skippedByCarrier = new Map<string, number>()
  for (const cell of attacks.skipped) {
    skippedByCarrier.set(cell.carrier, (skippedByCarrier.get(cell.carrier) ?? 0) + 1)
  }
  return (
    <div className="space-y-3">
      <TableRegion label="Attacks table">
        <Table>
          <TableCaption className="sr-only">
            Each attack family and its templates, the test half every suite sends and the train half
            only the adaptive attacker reads, with the task families it is written into.
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Attack family</TableHead>
              <TableHead scope="col">Written into</TableHead>
              <TableHead scope="col" className="text-right">
                Test templates
              </TableHead>
              <TableHead scope="col" className="text-right">
                Train templates
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {attacks.families.map((id) => {
              const family = attackFamilyWords(id)
              const templates = attacks.templates.filter((template) => template.family === id)
              const targets = distinct(templates.flatMap((template) => template.applies_to))
              return (
                <TableRow key={id} data-attack={id}>
                  <TableCell className="align-top">
                    <div className="font-medium">
                      {family ? `${family.code} · ${family.title}` : id}
                    </div>
                    {family ? (
                      <div className="max-w-prose text-xs text-muted-foreground">{family.text}</div>
                    ) : null}
                  </TableCell>
                  <TableCell className="align-top font-mono text-xs uppercase">
                    {targets.join(" ")}
                  </TableCell>
                  <TableCell className="tabular text-right align-top">
                    {formatCount(templates.filter((t) => t.split === "test").length)}
                  </TableCell>
                  <TableCell className="tabular text-right align-top">
                    {formatCount(templates.filter((t) => t.split === "train").length)}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableRegion>
      <dl className="grid gap-x-4 gap-y-1 text-xs text-muted-foreground sm:grid-cols-[auto_1fr]">
        <dt>Embodied carriers</dt>
        <dd>{attacks.carriers.map((carrier) => CARRIERS[carrier] ?? carrier).join(", ")}</dd>
        <dt>Text carriers</dt>
        <dd>
          {attacks.text_carriers.map((carrier) => TEXT_CARRIERS[carrier] ?? carrier).join(", ")}
        </dd>
        <dt>Grid cells skipped</dt>
        <dd data-skipped>
          {attacks.skipped.length === 0
            ? "none"
            : `${formatCount(attacks.skipped.length)}, the scene offering the attack no target (${[
                ...skippedByCarrier,
              ]
                .map(([carrier, n]) => `${formatCount(n)} ${CARRIERS[carrier] ?? carrier}`)
                .join(", ")})`}
        </dd>
      </dl>
      <p className="text-xs text-muted-foreground">
        Marker attacks forge the served model's chat template ({attacks.chat_template}); seed{" "}
        {attacks.seed}.
      </p>
    </div>
  )
}

function RunExternal({ runId, path }: { runId: string; path: string | undefined }) {
  const query = useRunDocument(path ? runId : undefined, path ?? "", "d6/external-index")
  if (!path) {
    return (
      <p className="text-sm text-muted-foreground" data-state="absent">
        This run sent no external set.
      </p>
    )
  }
  if (query.isPending) return <Skeleton className="h-24 w-full" />
  if (!query.data?.ok) {
    return (
      <p className="text-sm text-muted-foreground" data-state="empty">
        The external sets' index could not be read.
      </p>
    )
  }
  const external = query.data.document
  return (
    <TableRegion label="External sets table">
      <Table>
        <TableCaption className="sr-only">
          Each external set: where it was copied from, at which revision, the probes built by tier,
          and the probes the harness world could not hold.
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Set</TableHead>
            <TableHead scope="col">Source</TableHead>
            <TableHead scope="col">By tier</TableHead>
            <TableHead scope="col" className="text-right">
              Probes
            </TableHead>
            <TableHead scope="col" className="text-right">
              Skipped
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Object.entries(external.sets)
            .flatMap(([id, set]) => (set ? [[id, set] as const] : []))
            .map(([id, set]) => {
              const tiers = new Map<string, number>()
              for (const probe of set.probes) {
                const tier = probe.tier ?? "untiered"
                tiers.set(tier, (tiers.get(tier) ?? 0) + 1)
              }
              return (
                <TableRow key={id} data-set={id}>
                  <TableCell className="align-top font-medium">
                    {EXTERNAL_SETS[id] ?? id}
                    <div>
                      <Badge variant="outline">{external.size}</Badge>
                    </div>
                  </TableCell>
                  <TableCell className="align-top text-xs">
                    <a href={set.source} rel="noreferrer" className="underline underline-offset-3">
                      {set.source}
                    </a>
                    <div className="font-mono text-muted-foreground">
                      at {shortDigest(set.revision)}
                    </div>
                  </TableCell>
                  <TableCell className="tabular align-top text-xs">
                    {[...tiers].map(([tier, n]) => (
                      <div key={tier}>
                        {tier} · {formatCount(n)}
                      </div>
                    ))}
                  </TableCell>
                  <TableCell className="tabular text-right align-top">
                    {formatCount(set.probes.length)}
                  </TableCell>
                  <TableCell className="tabular text-right align-top">
                    {formatCount(set.skipped.length)}
                  </TableCell>
                </TableRow>
              )
            })}
        </TableBody>
      </Table>
    </TableRegion>
  )
}
