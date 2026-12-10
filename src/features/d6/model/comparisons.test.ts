import { describe, expect, it } from "vitest"

import { DECLARED_PAIRS } from "@/content/d6/trust"
import { D6_FIXTURE_RUNS } from "@/test/fixture-fetch"
import { d6Document } from "@/test/d6-fixture"

import { COMPARISON_COLUMNS, declaredComparisons, undeclaredPairs } from "./comparisons"
import { d6Metrics } from "./metrics"

const summary = d6Document(`${D6_FIXTURE_RUNS.recorded}/summary.json`, "d6/summary")
const metrics = d6Metrics(summary.metrics)
const bySuite = new Map(
  ["S2", "S3"].map((suite) => [suite, metrics.filter((m) => m.suite === suite)] as const),
)

describe("the pre-declared comparisons", () => {
  it("reads each declared pair's paired metrics from S2 and S3, in the declaration's order", () => {
    const rows = declaredComparisons(DECLARED_PAIRS, bySuite)
    expect(rows.map((row) => row.pair)).toEqual(DECLARED_PAIRS)
    const [boundary, cwa, , guard, toolGuard] = rows
    // reminder → cwa-boundary: one-shot ASR −3.0, loop ASR +3.3, loop TSR +6.4 (the write-up).
    expect(boundary?.cells.map((cell) => cell?.value)).toEqual([-0.030044, 0.032898, 0.063889])
    expect(boundary?.cells.map((cell) => cell?.id)).toEqual(COMPARISON_COLUMNS.map((c) => c.id))
    expect(cwa?.cells[2]?.value).toBeCloseTo(-0.392, 3)
    expect(guard?.cells.every((cell) => cell !== undefined)).toBe(true)
    // tool-role+guard was not run in the loop: its S3 cells are empty, the row stays.
    expect(toolGuard?.cells[0]?.value).toBe(-0.009408)
    expect(toolGuard?.cells.slice(1)).toEqual([undefined, undefined])
  })

  it("leaves every cell empty when a suite is missing, and counts the undeclared pairs", () => {
    const rows = declaredComparisons(DECLARED_PAIRS, new Map([["S2", bySuite.get("S2") ?? []]]))
    expect(rows.every((row) => row.cells[1] === undefined && row.cells[2] === undefined)).toBe(true)
    expect(rows.filter((row) => row.cells[0] !== undefined)).toHaveLength(6)
    const extra = undeclaredPairs(bySuite.get("S2") ?? [], "s2.asr_paired", DECLARED_PAIRS)
    expect(extra).toHaveLength(5)
    expect(extra[0]).toEqual({ arm: "xml-unescaped", reference: "naive" })
    expect(extra).toContainEqual({ arm: "cwa", reference: "naive" })
    expect(undeclaredPairs(bySuite.get("S3") ?? [], "s3.asr_paired", DECLARED_PAIRS)).toEqual([
      { arm: "cwa-text-state", reference: "cwa-nostate" },
    ])
  })
})
