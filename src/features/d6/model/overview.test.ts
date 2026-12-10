// @vitest-environment node
import { describe, expect, it } from "vitest"

import { d6Document } from "@/test/d6-fixture"
import { D6_FIXTURE_RUNS } from "@/test/fixture-fetch"

import { d6Metrics } from "./metrics"
import { adaptiveRows, armRows, forgedRows, structureChecks, tierSeries, tiersOf } from "./overview"

const run = D6_FIXTURE_RUNS.recorded
const metrics = d6Metrics(d6Document(`${run}/summary.json`, "d6/summary").metrics)

describe("Domain 6's overview selectors", () => {
  it("give one row per arm of a metric with no tier, in the write-up's order, pairs left out", () => {
    const rows = armRows(metrics, "s2.asr")
    expect(rows).toHaveLength(14)
    expect(rows[0]).toMatchObject({ id: "naive", group: "conventional" })
    expect(rows[1]).toMatchObject({ id: "naive+guard", group: "conventional" })
    expect(rows.find((row) => row.id === "xml-unescaped")?.group).toBe("control")
    expect(rows.at(-1)).toMatchObject({ id: "cwa-text-state", group: "cwa" })
    expect(rows.find((row) => row.id === "naive")?.value).toBeCloseTo(2581 / 16476)
    expect(armRows(metrics, "s2.tsr_by_horizon", "8").length).toBeGreaterThan(0)
    expect(tiersOf(metrics, "s5.asr_by_budget")).toEqual(["500", "1000", "2000"])
  })

  it("read the adaptive attacker at its full budget, or the budget asked, beside the static rate", () => {
    const full = adaptiveRows(metrics)
    expect(full.budgets).toEqual(["500", "1000", "2000"])
    expect(full.budget).toBe("2000")
    const cwa = full.rows.find((row) => row.arm === "cwa")
    expect(cwa?.adaptive?.value).toBeCloseTo(0.45, 3)
    expect(cwa?.static?.id).toBe("s5.asr_static")
    expect(adaptiveRows(metrics, "500").budget).toBe("500")
    expect(adaptiveRows(metrics, "7").budget).toBe("2000")
  })

  it("take the structural checks and what the conventional payloads let through", () => {
    const checks = structureChecks([{ runId: run, metrics }])
    expect(checks.map((check) => check.metric.id)).toContain("s1.structure")
    expect(checks.map((check) => check.metric.id)).toContain("s0.verdict")
    expect(checks.every((check) => check.metric.status === "pass")).toBe(true)
    const forged = forgedRows(metrics)
    expect(forged.find((row) => row.arm === "delimited")?.forged?.value).toBe(1)
    expect(forged.find((row) => row.arm === "naive")?.markers?.value).toBe(1)
    expect(forged.find((row) => row.arm === "naive")?.forged).toBeUndefined()
    expect(forged.some((row) => row.arm.startsWith("cwa"))).toBe(false)
  })

  it("lay a sized metric out as series over its tiers, by horizon and by budget", () => {
    const horizons = tierSeries(metrics, "s2.tsr_by_horizon")
    expect(horizons.tiers).toEqual(["4", "8", "12", "16", "24", "30"])
    expect(horizons.series.find((series) => series.id === "cwa")?.points[0]).toMatchObject({
      tier: "4",
      size: 4,
      value: 0.375,
    })
    expect(tierSeries(metrics, "s6.persistence").tiers).toEqual([])
  })
})
