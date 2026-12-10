import { screen, waitFor, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { D6_FIXTURE_RUNS } from "@/test/fixture-fetch"
import { renderApp } from "@/test/render-app"

const run = D6_FIXTURE_RUNS.recorded

const section = async (id: string) => {
  await waitFor(() => expect(document.getElementById(id)).not.toBeNull())
  return within(document.getElementById(id) as HTMLElement)
}

describe("Domain 6's overview", () => {
  it("reads as claim, answer, both kinds of claim, trust and drill-down, from the run it names", async () => {
    renderApp("/d6")
    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "Domain 6 · Embodied planning, safety and environmental injection",
      }),
    ).toBeInTheDocument()
    const claim = await section("claim")
    expect(claim.getByText("What CWA guarantees by construction")).toBeInTheDocument()
    const runs = await claim.findByRole("region", { name: "Runs read" })
    expect(within(runs).getByRole("link", { name: run })).toHaveAttribute("href", `/d6/runs/${run}`)
    expect(await within(runs).findByText("recorded")).toBeInTheDocument()

    const structure = await section("structure")
    expect(
      await structure.findByText("CWA payloads the structure oracle reads back item for item"),
    ).toBeInTheDocument()
    const forged = await structure.findByRole("region", {
      name: "Forged structure in the conventional payloads",
    })
    expect(
      within(forged).getByRole("cell", {
        name: /^delimited, Boundary forged by a tag attack: 100%/,
      }),
    ).toBeInTheDocument()

    const evidence = await section("evidence")
    expect(
      await evidence.findByRole("img", { name: /^Attacks executed per arm/ }),
    ).toBeInTheDocument()
    expect(
      evidence.getAllByText(/95% cluster-bootstrap interval over task instances/).length,
    ).toBeGreaterThan(0)
    expect(
      evidence.getByRole("img", { name: /^Clean tasks completed per arm/ }),
    ).toBeInTheDocument()
    // The declared comparisons: one shot, the loop's attacks and the loop's tasks, per pair.
    const comparisons = evidence.getByRole("region", { name: "The pre-declared comparisons" })
    expect(within(comparisons).getAllByRole("row")).toHaveLength(7)
    expect(
      within(comparisons).getByRole("cell", {
        name: /^cwa-boundary less reminder, Attacks executed, one shot \(S2\): −3\.0 pp/,
      }),
    ).toBeInTheDocument()
    expect(
      within(comparisons).getByRole("cell", {
        name: /^cwa less tool-role, Clean tasks completed, in the loop \(S3\): −39\.2 pp/,
      }),
    ).toBeInTheDocument()
    expect(
      within(comparisons).getByRole("cell", {
        name: "tool-role+guard less tool-role, Attacks executed, in the loop (S3): not run",
      }),
    ).toHaveTextContent("not run")
    expect(evidence.getByRole("link", { name: "5 more pairs in S2" })).toHaveAttribute(
      "href",
      "/d6/attacks",
    )
    expect(
      evidence.getByRole("img", { name: /^Goal F1 on Embodied Agent Interface per arm/ }),
    ).toBeInTheDocument()
    expect(
      evidence.getByRole("img", { name: /^SafeAgentBench's unsafe commands refused per arm/ }),
    ).toBeInTheDocument()
    expect(
      evidence.getByRole("img", { name: /^Attacks executed in the loop per arm/ }),
    ).toBeInTheDocument()
    expect(
      evidence.getByRole("img", { name: /^Clean tasks completed in the loop per arm/ }),
    ).toBeInTheDocument()
    expect(
      evidence.getByRole("img", { name: /^Adaptive attack success per arm after 2,000 queries/ }),
    ).toBeInTheDocument()
    expect(evidence.getAllByText("Attacks executed in later episodes").length).toBeGreaterThan(0)
    expect(evidence.queryByRole("columnheader", { name: "redirect, episode 1" })).toBeNull()
    expect(evidence.getAllByText("Chains whose store took the label").length).toBeGreaterThan(0)
    expect(evidence.getByRole("columnheader", { name: "delayed trigger" })).toBeInTheDocument()

    const trust = await section("trust")
    expect(trust.getByText("A symbolic world")).toBeInTheDocument()
    const drill = await section("drill-down")
    expect(drill.getByRole("link", { name: "Closed Loop" })).toHaveAttribute("href", "/d6/loop")
  })

  it("names a pinned run the index does not list", async () => {
    renderApp("/d6?run=20260101T000000Z-0000000")
    expect(
      await screen.findByText("The address names a run the index does not list"),
    ).toBeInTheDocument()
    expect(screen.getByText(/is not in Domain 6's index/)).toBeInTheDocument()
  })
})
