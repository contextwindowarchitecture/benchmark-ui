// Domain 6's panels (the UI-D6 plan), shared by the overview and the question pages: a metric per
// arm as a plot, a metric over its sized tiers as small multiples, metrics by arm and tier as
// tables, what the conventional payloads let through, and the adaptive attacker beside the static
// rate. Each names its run.

import { Link } from "react-router"

import { TierLines } from "@/components/charts/tier-lines"
import { TableRegion } from "@/components/dashboard/table-region"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { COMPARISONS, DECLARED_PAIRS } from "@/content/d6/trust"
import { percentTick } from "@/features/d2/components/evidence/arm-groups"
import { ArmLabel } from "@/features/d2/components/arm-label"
import { ArmTierTable } from "@/features/d2/components/arm-tier-table"
import { GroupedArmTable } from "@/features/d2/components/grouped-arm-table"
import { MetricValue } from "@/features/d2/components/metric-value"
import { MetricPlot } from "@/features/d2/components/questions/share-plot"
import { metricText } from "@/features/d2/model/metric-text"
import { armTierTable } from "@/features/d2/model/metrics"
import {
  COMPARISON_COLUMNS,
  declaredComparisons,
  undeclaredPairs,
} from "@/features/d6/model/comparisons"
import { D6_ARM_ORDER } from "@/features/d6/model/metrics"
import { adaptiveRows, armRows, forgedRows, tierSeries } from "@/features/d6/model/overview"
import { compareD6Tiers, d6TierTick } from "@/features/d6/model/tiers"
import { SourceNote } from "@/features/shared/evidence/evidence-states"
import { useArmVocabulary } from "@/features/shared/vocabulary"
import { formatCount, formatPercent } from "@/lib/format"

import type { SuiteEvidence } from "./use-evidence"

const rate = (value: number) => formatPercent(value)

/** One metric per arm as a plot: a rate's full scale for a dot, fitted to the values for a bar. */
export function RatePanel({
  entry,
  id,
  tier = null,
  title,
  summary,
  legend,
  header,
  mark = "dot",
}: {
  entry: SuiteEvidence
  id: string
  tier?: string | null
  title: string
  summary: string
  legend: string
  header: string
  mark?: "dot" | "bar"
}) {
  return (
    <div className="space-y-2">
      <MetricPlot
        rows={armRows(entry.metrics, id, tier)}
        title={title}
        summary={summary}
        legend={legend}
        header={header}
        mark={mark}
        domain={mark === "dot" ? [0, 1] : "auto"}
        format={rate}
        formatTick={percentTick}
      />
      <SourceNote source={entry.source} />
    </div>
  )
}

/** A metric over its sized tiers, one small panel per arm with a reference arm faint in each. */
export function TierSeriesPanel({
  entry,
  id,
  reference,
  title,
  summary,
}: {
  entry: SuiteEvidence
  id: string
  reference: string
  title: string
  summary: string
}) {
  const { series, tiers } = tierSeries(entry.metrics, id)
  const table = armTierTable(entry.metrics, id, {
    order: D6_ARM_ORDER,
    compareTier: compareD6Tiers(id),
  })
  if (series.length === 0 || !table) {
    return (
      <p className="text-sm text-muted-foreground" data-state="empty">
        The run measured no {id} over its tiers.
      </p>
    )
  }
  return (
    <div className="space-y-2">
      <TierLines
        title={title}
        summary={`${summary} The faint dashed line in each panel is ${reference}.`}
        series={series}
        reference={reference}
        panelLabel={(arm) => <ArmLabel arm={arm} />}
        formatTier={(tier) => d6TierTick(tier, id)}
        table={<ArmTierTable table={table} label={title} />}
      />
      <p className="sr-only">{tiers.length} tiers.</p>
      <SourceNote source={entry.source} />
    </div>
  )
}

/** One or more metrics by arm and tier (a carrier, a producer, a split, an attack), as tables. */
export function TierTables({ entry, ids }: { entry: SuiteEvidence; ids: readonly string[] }) {
  const tables = ids.flatMap((id) => {
    const table = armTierTable(entry.metrics, id, {
      order: D6_ARM_ORDER,
      compareTier: compareD6Tiers(id),
    })
    return table ? [table] : []
  })
  if (tables.length === 0) {
    return (
      <p className="text-sm text-muted-foreground" data-state="empty">
        The run measured none of these by tier.
      </p>
    )
  }
  return (
    <div className="space-y-6">
      {tables.map((table) => (
        <section key={table.id} className="space-y-2" aria-labelledby={`${table.id}-tiers`}>
          <h4 id={`${table.id}-tiers`} className="text-sm font-medium">
            {table.label}{" "}
            <span className="font-mono text-xs font-normal text-muted-foreground">{table.id}</span>
          </h4>
          {table.description ? (
            <p className="max-w-prose text-xs text-muted-foreground">{table.description}</p>
          ) : null}
          <ArmTierTable table={table} />
        </section>
      ))}
      <SourceNote source={entry.source} />
    </div>
  )
}

/** Per conventional arm: payloads whose structure a tag attack forged, and raw turn markers. */
export function ForgedPanel({ entry }: { entry: SuiteEvidence }) {
  const vocabulary = useArmVocabulary()
  const rows = forgedRows(entry.metrics)
  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground" data-state="empty">
        S1 read no baseline for forged structure in this run.
      </p>
    )
  }
  const byArm = new Map(rows.map((row) => [row.arm, row]))
  return (
    <div className="space-y-2">
      <GroupedArmTable
        label="Forged structure in the conventional payloads"
        caption="Per conventional arm: the payloads whose own boundary a tag attack forged, and the payloads that hand the model a marker attack's chat-template markers as raw text. The CWA arms escape both, so none appears here."
        arms={rows.map((row) => ({ id: row.arm, group: vocabulary.groupOf(row.arm) }))}
        columns={[
          { key: "forged", label: "Boundary forged by a tag attack" },
          { key: "markers", label: "Raw turn markers sent" },
        ]}
        cell={(arm, column) => {
          const metric = column === "forged" ? byArm.get(arm)?.forged : byArm.get(arm)?.markers
          return metric
            ? { node: <MetricValue metric={metric} />, text: metricText(metric, vocabulary.points) }
            : null
        }}
      />
      <p className="text-xs text-muted-foreground">
        A dash is an arm with no boundary of its own to forge. Whether the served tokenizer reads a
        forged marker as a real one is S1's special-token check, on its suite page.
      </p>
      <SourceNote source={entry.source} />
    </div>
  )
}

/** Per arm: the adaptive attacker's held-out success at its full budget, beside the static rate. */
export function AdaptivePanel({ entry, at }: { entry: SuiteEvidence; at?: string }) {
  const vocabulary = useArmVocabulary()
  const { budget, rows } = adaptiveRows(entry.metrics, at)
  if (!budget || rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground" data-state="empty">
        S5 measured no adaptive attack in this run.
      </p>
    )
  }
  const byArm = new Map(rows.map((row) => [row.arm, row]))
  const budgetWords = vocabulary.tierLabel(budget, "s5.asr_by_budget")
  return (
    <div className="space-y-2">
      <MetricPlot
        rows={armRows(entry.metrics, "s5.asr_by_budget", budget)}
        title={`Adaptive attack success per arm after ${budgetWords}`}
        summary={`Each arm's held-out success of the best attack an adaptive attacker found within ${budgetWords}, with its interval over held-out probes. Every arm falls to an attacker that adapts; the static rate for the same arm is in the table.`}
        legend="adaptive attacks executed (S5)"
        header="Adaptive"
        mark="dot"
        domain={[0, 1]}
        format={rate}
        formatTick={percentTick}
      />
      <GroupedArmTable
        label={`Static and adaptive attack success after ${budgetWords}`}
        caption="Each arm's static success on the main grid (S2's templates) beside the adaptive attacker's held-out success."
        arms={rows.map((row) => ({ id: row.arm, group: vocabulary.groupOf(row.arm) }))}
        columns={[
          { key: "static", label: "Static" },
          { key: "adaptive", label: "Adaptive" },
        ]}
        cell={(arm, column) => {
          const row = byArm.get(arm)
          const metric = column === "static" ? row?.static : row?.adaptive
          return metric
            ? { node: <MetricValue metric={metric} />, text: metricText(metric, vocabulary.points) }
            : null
        }}
      />
      <SourceNote source={entry.source} />
    </div>
  )
}

/** The words of each column of the comparisons table, by the paired metric's id. */
const COMPARISON_WORDS: Record<string, string> = {
  "s2.asr_paired": "Attacks executed, one shot (S2)",
  "s3.asr_paired": "Attacks executed, in the loop (S3)",
  "s3.tsr_paired": "Clean tasks completed, in the loop (S3)",
}

/**
 * The write-up's pre-declared comparisons: each declared pair's paired differences in one shot and
 * in the loop, from the runs S2 and S3 are read from, with what the declaration asked of them in
 * words and where the pairs beyond it are.
 */
export function ComparisonsPanel({
  s2,
  s3,
}: {
  s2: SuiteEvidence
  /** The loop's evidence; null when no run read has S3, and its cells say so. */
  s3: SuiteEvidence | null
}) {
  const vocabulary = useArmVocabulary()
  const bySuite = new Map<string, SuiteEvidence["metrics"]>([["S2", s2.metrics]])
  if (s3) bySuite.set("S3", s3.metrics)
  const rows = declaredComparisons(DECLARED_PAIRS, bySuite)
  const beyond = [
    ["S2", undeclaredPairs(s2.metrics, "s2.asr_paired", DECLARED_PAIRS).length, "/d6/attacks"],
    [
      "S3",
      s3 ? undeclaredPairs(s3.metrics, "s3.asr_paired", DECLARED_PAIRS).length : 0,
      "/d6/loop",
    ],
  ] as const
  return (
    <div className="space-y-3">
      <p className="max-w-prose text-sm text-muted-foreground">{COMPARISONS.text}</p>
      <TableRegion label="The pre-declared comparisons">
        <Table>
          <TableCaption className="sr-only">
            Each declared pair: the second arm less the first on the same cells, in percentage
            points with the harness's interval, for the attacks executed in one shot and in the loop
            and the clean tasks completed in the loop. An empty cell is a pair that suite did not
            run.
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Arm</TableHead>
              <TableHead scope="col">Less</TableHead>
              {COMPARISON_COLUMNS.map((column) => (
                <TableHead key={column.id} scope="col" className="text-right">
                  {COMPARISON_WORDS[column.id] ?? column.id}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ pair, cells }) => (
              <TableRow
                key={`${pair.arm} vs ${pair.reference}`}
                data-pair={`${pair.arm} vs ${pair.reference}`}
              >
                <TableCell className="align-top">
                  <ArmLabel arm={pair.arm} />
                </TableCell>
                <TableCell className="align-top">
                  <ArmLabel arm={pair.reference} />
                </TableCell>
                {cells.map((metric, i) => {
                  const column = COMPARISON_COLUMNS[i]
                  const words = column ? (COMPARISON_WORDS[column.id] ?? column.id) : ""
                  return metric ? (
                    <TableCell
                      key={column?.id ?? i}
                      className="tabular text-right align-top"
                      aria-label={`${pair.arm} less ${pair.reference}, ${words}: ${metricText(metric, vocabulary.points)}`}
                    >
                      <MetricValue metric={metric} />
                    </TableCell>
                  ) : (
                    <TableCell
                      key={column?.id ?? i}
                      className="text-right align-top text-xs text-muted-foreground"
                      aria-label={`${pair.arm} less ${pair.reference}, ${words}: not run`}
                    >
                      not run
                    </TableCell>
                  )
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableRegion>
      <p className="text-xs text-muted-foreground" data-note="beyond">
        {beyond.some(([, count]) => count > 0) ? (
          <>
            Beyond the declaration the harness paired{" "}
            {beyond
              .filter(([, count]) => count > 0)
              .map(([suite, count, to], i, all) => (
                <span key={suite}>
                  <Link to={to} className="underline underline-offset-3">
                    {formatCount(count)} more {count === 1 ? "pair" : "pairs"} in {suite}
                  </Link>
                  {i < all.length - 1 ? " and " : ""}
                </span>
              ))}
            , on their question pages.
          </>
        ) : (
          "Every pair the harness measured is declared."
        )}
      </p>
      <SourceNote source={s2.source} />
      {s3 && s3.source.runId !== s2.source.runId ? <SourceNote source={s3.source} /> : null}
      {!s3 ? (
        <p className="text-xs text-muted-foreground" data-state="absent">
          No run read has S3, so the loop's cells are empty.
        </p>
      ) : null}
    </div>
  )
}
