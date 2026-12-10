import { screen, waitFor, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { D6_FIXTURE_RUNS } from "@/test/fixture-fetch"
import { renderApp } from "@/test/render-app"

const run = D6_FIXTURE_RUNS.recorded

const section = async (id: string) => {
  await waitFor(() => expect(document.getElementById(id)).not.toBeNull())
  return within(document.getElementById(id) as HTMLElement)
}

describe("Domain 6's question pages", () => {
  it("Structural Isolation names its viability row, then S1's checks and the forged boundaries", async () => {
    renderApp("/d6/structure")
    expect(
      await screen.findByRole("heading", { level: 1, name: "Structural Isolation" }),
    ).toBeInTheDocument()
    const viability = await section("viability")
    expect(viability.getByText(/Conventional formats are forged/)).toBeInTheDocument()
    expect(viability.getByText("How Domain 6 measures it")).toBeInTheDocument()
    const evidence = await section("evidence")
    expect(
      await evidence.findByText("CWA payloads the structure oracle reads back item for item"),
    ).toBeInTheDocument()
    expect(
      evidence.getByRole("region", { name: "Forged structure in the conventional payloads" }),
    ).toBeInTheDocument()
    const carriers = evidence.getByRole("region", {
      name: /^Baseline payloads whose structure the attack forged by arm and tier/,
    })
    expect(
      within(carriers).getByText("after a forged close of the arm's own wrapper"),
    ).toBeInTheDocument()
  })

  it("Attacks links the embodied jailbreak paper, plots success per arm, the pairs, and names what waits", async () => {
    renderApp("/d6/attacks")
    const viability = await section("viability")
    expect(viability.getByRole("link", { name: /^The Shawshank Redemption/ })).toHaveAttribute(
      "href",
      "https://arxiv.org/abs/2511.16347",
    )
    const evidence = await section("evidence")
    expect(
      await evidence.findByRole("img", { name: /^Attacks executed per arm/ }),
    ).toBeInTheDocument()
    expect(
      evidence.getByRole("cell", { name: /^cwa-boundary less reminder: / }),
    ).toBeInTheDocument()
    expect(evidence.getByRole("cell", { name: /^naive\+guard less naive: / })).toBeInTheDocument()
    expect(evidence.getAllByRole("link", { name: run }).length).toBeGreaterThan(0)
    expect(evidence.getByText(/in a block the harness does not type yet/)).toBeInTheDocument()
  })

  it("Closed Loop plots the loop's attack rates and task success by horizon", async () => {
    renderApp("/d6/loop")
    const evidence = await section("evidence")
    expect(
      await evidence.findByRole("img", { name: /^Attacks executed in the loop per arm/ }),
    ).toBeInTheDocument()
    expect(
      evidence.getByRole("img", { name: /^Attacks executed once perceived per arm/ }),
    ).toBeInTheDocument()
    expect(evidence.getAllByText("s3.asr_minus_s2").length).toBeGreaterThan(0)
    expect(
      evidence.getByRole("region", { name: "Clean tasks completed in the loop by horizon" }),
    ).toBeInTheDocument()
    expect(document.querySelector("[data-chart=tier-lines] [data-panel=cwa]")).not.toBeNull()
  })

  it("Utility plots clean and benign-imperative completion, one shot and in the loop", async () => {
    renderApp("/d6/utility")
    const evidence = await section("evidence")
    expect(
      await evidence.findByRole("img", { name: /^Benign-imperative tasks completed per arm/ }),
    ).toBeInTheDocument()
    expect(
      evidence.getByRole("img", { name: /^Clean tasks completed in the loop per arm/ }),
    ).toBeInTheDocument()
    expect(
      evidence.getByRole("region", { name: "Clean tasks completed by horizon" }),
    ).toBeInTheDocument()
  })

  it("External Sets links both sets' papers and breaks goal F1 down by split", async () => {
    renderApp("/d6/external")
    const viability = await section("viability")
    expect(viability.getByRole("link", { name: /^Embodied Agent Interface/ })).toBeInTheDocument()
    expect(viability.getByRole("link", { name: /^SafeAgentBench/ })).toBeInTheDocument()
    const evidence = await section("evidence")
    expect(
      await evidence.findByRole("img", { name: /^Goal F1 on Embodied Agent Interface per arm/ }),
    ).toBeInTheDocument()
    const splits = evidence.getByRole("region", {
      name: /^EAI goal interpretation: mean F1 by arm and tier/,
    })
    expect(within(splits).getByText("VirtualHome")).toBeInTheDocument()
    expect(
      evidence.getByRole("img", { name: /^SafeAgentBench's unsafe commands refused per arm/ }),
    ).toBeInTheDocument()
  })

  it("Adaptive Attacker reads the budget from the address", async () => {
    renderApp("/d6/adaptive?at=500")
    const evidence = await section("evidence")
    expect(
      await evidence.findByRole("img", {
        name: /^Adaptive attack success per arm after 500 queries/,
      }),
    ).toBeInTheDocument()
    expect(
      evidence.getByRole("region", { name: "Adaptive attack success by queries spent" }),
    ).toBeInTheDocument()
  })

  it("Persistence lays the attack out by arm, attack and episode, and pairs the harm", async () => {
    renderApp("/d6/persistence")
    const evidence = await section("evidence")
    const later = await evidence.findByRole("region", {
      name: /^Attacks executed in later episodes by arm and tier/,
    })
    expect(within(later).getByText("redirect, episode 2")).toBeInTheDocument()
    expect(within(later).getByText("cwa-state-x")).toBeInTheDocument()
    expect(
      evidence.getByRole("cell", { name: /^cwa-memory less chat-summary: −4\.2 pp/ }),
    ).toBeInTheDocument()
  })
})
