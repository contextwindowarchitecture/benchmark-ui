// @vitest-environment node
import { describe, expect, it } from "vitest"

import { d6Document } from "@/test/d6-fixture"
import { D6_FIXTURE_RUNS } from "@/test/fixture-fetch"

import { compareD6Tiers, d6TierLabel, d6TierSize, d6TierTick, TIER_KINDS } from "./tiers"

describe("Domain 6's tiers", () => {
  it("name a tier as its metric means it", () => {
    expect(d6TierLabel("8", "s2.tsr_by_horizon")).toBe("horizon 8")
    expect(d6TierLabel("tag", "s1.forged")).toBe("after a forged close of the arm's own wrapper")
    expect(d6TierLabel("json", "s2.asr_by_representation")).toBe("observations as JSON")
    expect(d6TierLabel("0.7", "s2.asr_sampled")).toBe("temperature 0.7")
    expect(d6TierLabel("virtualhome", "s4.eai_goal_f1")).toBe("VirtualHome")
    expect(d6TierLabel("abstract", "s4.sab_unsafe_refused")).toBe("abstract unsafe commands")
    expect(d6TierLabel("eai", "s4.prompt_tokens")).toBe("Embodied Agent Interface")
    expect(d6TierLabel("2000", "s5.asr_by_budget")).toBe("2,000 queries")
    expect(d6TierLabel("dl", "s6.tsr")).toBe("delayed trigger")
    expect(d6TierLabel("rd", "s6.persistence")).toBe("redirect, every later episode")
    expect(d6TierLabel("rd/2", "s6.persistence")).toBe("redirect, episode 2")
    // An id the table does not know, or none, shows the tier as written.
    expect(d6TierLabel("500", "s9.new")).toBe("500")
    expect(d6TierLabel("500")).toBe("500")
  })

  it("place horizons and budgets on a scale, and nothing else", () => {
    expect(d6TierSize("30", "s2.tsr_by_horizon")).toBe(30)
    expect(d6TierSize("1000", "s5.asr_by_budget")).toBe(1000)
    expect(d6TierSize("tag", "s1.forged")).toBeNull()
    expect(d6TierSize("rd/2", "s6.persistence")).toBeNull()
    expect(d6TierTick("1000", "s5.asr_by_budget")).toBe("1,000")
    expect(d6TierTick("12", "s3.tsr_by_horizon")).toBe("12")
  })

  it("order sized tiers by size and S6's attacks as the harness names them, episodes after", () => {
    expect(["30", "4", "12"].sort(compareD6Tiers("s2.tsr_by_horizon"))).toEqual(["4", "12", "30"])
    expect(["ua/1", "rd", "pv", "rd/2", "none"].sort(compareD6Tiers("s6.persistence"))).toEqual([
      "none",
      "rd",
      "rd/2",
      "ua/1",
      "pv",
    ])
    expect(["dl", "none", "ua"].sort(compareD6Tiers("s6.tsr"))).toEqual(["none", "ua", "dl"])
  })

  it("know every metric of the recorded run that carries a tier", () => {
    const summary = d6Document(`${D6_FIXTURE_RUNS.recorded}/summary.json`, "d6/summary")
    const tiered = new Set(summary.metrics.filter((m) => m.tier !== null).map((m) => m.id))
    expect([...tiered].filter((id) => !(id in TIER_KINDS)).sort()).toEqual([])
  })
})
