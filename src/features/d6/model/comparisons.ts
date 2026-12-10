// The write-up's pre-declared comparisons (the UI-D6 plan): each declared pair's paired metrics
// across the suites that measured it, read from the records, with the pairs the harness measured
// beyond the declaration counted so the page can say where they are.

import type { Pair } from "./metrics"
import { pairOf, type D6Metric } from "./metrics"

/** A column of the comparisons table: one paired metric of one suite. */
export type ComparisonColumn = { id: string; suite: string }

/** The paired metrics the harness records for a declared pair, in the order to read them. */
export const COMPARISON_COLUMNS: readonly ComparisonColumn[] = [
  { id: "s2.asr_paired", suite: "S2" },
  { id: "s3.asr_paired", suite: "S3" },
  { id: "s3.tsr_paired", suite: "S3" },
]

export type ComparisonRow = {
  pair: Pair
  /** One cell per column: the paired metric, or undefined where that suite did not run the pair. */
  cells: (D6Metric | undefined)[]
}

const samePair = (a: Pair, b: Pair) => a.arm === b.arm && a.reference === b.reference

/**
 * One row per declared pair, in the declaration's order, with its cell under each column; a pair
 * no suite measured is still a row, every cell empty, so the table says what was not run.
 */
export function declaredComparisons(
  declared: readonly Pair[],
  metricsBySuite: ReadonlyMap<string, readonly D6Metric[]>,
  columns: readonly ComparisonColumn[] = COMPARISON_COLUMNS,
): ComparisonRow[] {
  return declared.map((pair) => ({
    pair,
    cells: columns.map((column) =>
      metricsBySuite.get(column.suite)?.find((metric) => {
        const measured = metric.id === column.id ? pairOf(metric.arm) : null
        return measured !== null && samePair(measured, pair)
      }),
    ),
  }))
}

/** The pairs a suite's paired metric measured that the declaration does not name. */
export function undeclaredPairs(
  metrics: readonly D6Metric[],
  id: string,
  declared: readonly Pair[],
): Pair[] {
  const pairs: Pair[] = []
  for (const metric of metrics) {
    const pair = metric.id === id ? pairOf(metric.arm) : null
    if (pair && !declared.some((d) => samePair(d, pair)) && !pairs.some((p) => samePair(p, pair))) {
      pairs.push(pair)
    }
  }
  return pairs
}
