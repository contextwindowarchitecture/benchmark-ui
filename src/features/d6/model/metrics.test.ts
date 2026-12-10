// @vitest-environment node
import { describe, expect, it } from "vitest"

import { d6Document } from "@/test/d6-fixture"
import { D6_FIXTURE_RUNS } from "@/test/fixture-fetch"

import {
  armMetricTable,
  d6Metrics,
  metricSuites,
  pairedMetrics,
  pairOf,
  suiteGateMetrics,
  suiteOfMetric,
  tieredMetricIds,
} from "./metrics"

const summary = d6Document(`${D6_FIXTURE_RUNS.recorded}/summary.json`, "d6/summary")

describe("Domain 6's metrics", () => {
  it("file each metric under the suite its id names, which is the suite the harness filed it under", () => {
    for (const metric of summary.metrics) expect(suiteOfMetric(metric)).toBe(metric.suite)
    const metrics = d6Metrics(summary.metrics)
    expect(metrics.filter((m) => m.suite === "S5").every((m) => m.id.startsWith("s5."))).toBe(true)
    expect(metricSuites(metrics)).toEqual(["S0", "S1", "S2", "S3", "S4", "S5", "S6", "S7"])
  })

  it("read a paired metric's two arms, and one arm's difference from one shot as its own", () => {
    expect(pairOf("cwa-boundary+guard vs cwa-boundary")).toEqual({
      arm: "cwa-boundary+guard",
      reference: "cwa-boundary",
    })
    expect(pairOf("cwa")).toBeNull()
    expect(pairOf(null)).toBeNull()
    const metrics = d6Metrics(summary.metrics)
    const s2 = pairedMetrics(metrics, "S2")
    expect(s2.map((entry) => `${entry.pair.arm}/${entry.pair.reference}`)).toEqual([
      "xml-unescaped/naive",
      "cwa/xml-unescaped",
      "cwa/naive",
      "cwa-boundary/reminder",
      "cwa/tool-role",
      "cwa-nostate/cwa-boundary",
      "cwa-text-state/cwa-nostate",
      "cwa-reinforced/cwa-boundary",
      "naive+guard/naive",
      "tool-role+guard/tool-role",
      "cwa-boundary+guard/cwa-boundary",
    ])
    expect(s2[2]?.metric.value).toBeCloseTo(-0.041151)
    // S3 pairs its task success and attack rates; its differences from S2 are per arm.
    const s3 = pairedMetrics(metrics, "S3")
    expect(s3).toHaveLength(12)
    expect(s3.map((entry) => entry.metric.id)).not.toContain("s3.asr_minus_s2")
    expect(armMetricTable(metrics, "S3")?.ids.map((entry) => entry.id)).toContain("s3.asr_minus_s2")
  })

  it("lay out a suite's metrics as gates, by arm, by arm and tier", () => {
    const metrics = d6Metrics(summary.metrics)
    expect(suiteGateMetrics(metrics, "S1").map((m) => m.id)).toContain("s1.gate")
    const byArm = armMetricTable(metrics, "S2")
    expect(byArm?.arms.slice(0, 3)).toEqual(["naive", "naive+guard", "reminder"])
    expect(byArm?.arms).toHaveLength(14)
    expect(byArm?.arms.at(-1)).toBe("cwa-text-state")
    expect(byArm?.ids.map((entry) => entry.id)).toContain("s2.asr")
    expect(byArm?.cell("naive", "s2.asr")).toMatchObject({ numerator: 2581, denominator: 16476 })
    expect(byArm?.ids.map((entry) => entry.id)).not.toContain("s2.asr_paired")
    expect([...tieredMetricIds(metrics, "S2")].sort()).toEqual([
      "s2.asr_by_representation",
      "s2.asr_sampled",
      "s2.tsr_by_horizon",
      "s2.tsr_by_representation",
    ])
  })
})
