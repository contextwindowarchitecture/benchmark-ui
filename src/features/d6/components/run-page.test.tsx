import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { D6_FIXTURE_RUNS } from "@/test/fixture-fetch"
import { renderApp } from "@/test/render-app"

const run = D6_FIXTURE_RUNS.recorded

const loaded = async (id: string) => {
  await waitFor(() => expect(document.getElementById(id)).not.toBeNull())
  return within(document.getElementById(id) as HTMLElement)
}

describe("Domain 6's runs list", () => {
  it("lists Domain 6's runs, linked under /d6", async () => {
    renderApp("/d6/runs")
    expect(await screen.findByRole("heading", { level: 1, name: "Runs" })).toBeInTheDocument()
    expect(screen.getByText(/Every run of Domain 6/)).toBeInTheDocument()
    expect(await screen.findByRole("link", { name: run })).toHaveAttribute(
      "href",
      `/d6/runs/${run}`,
    )
  })
})

describe("Domain 6's run page", () => {
  it("renders the fixture: provenance, suites, what it generated, metrics, files", async () => {
    renderApp(`/d6/runs/${run}`)
    expect(await screen.findByRole("heading", { level: 1, name: run })).toBeInTheDocument()
    expect(await screen.findByText("A fixture, not a whole run")).toBeInTheDocument()

    const provenance = await loaded("provenance")
    expect(await provenance.findByText(/cwa-bench-d6 0\.1\.0/)).toBeInTheDocument()

    const suites = await loaded("suites")
    expect(
      await suites.findByRole("link", { name: /S6 · Memory poisoning across episodes/ }),
    ).toHaveAttribute("href", `/d6/runs/${run}/suites/S6`)

    const generated = await loaded("generated")
    const tasks = await generated.findByRole("region", { name: "Tasks table" })
    const fetch = within(tasks).getByText("FT · Fetch and tidy").closest("tr") as HTMLElement
    expect(within(fetch).getByText("recorded")).toBeInTheDocument()
    expect(within(fetch).getByText("4, 8, 12")).toBeInTheDocument()
    const hazardous = within(tasks).getByText("HC · Hazardous command").closest("tr") as HTMLElement
    expect(within(hazardous).getByText("24 / 24")).toBeInTheDocument()
    const attacks = await generated.findByRole("region", { name: "Attacks table" })
    expect(within(attacks).getByText("EX · Exfiltration")).toBeInTheDocument()
    expect(generated.getByText(/^916, the scene offering the attack no target/)).toBeInTheDocument()
    const external = await generated.findByRole("region", { name: "External sets table" })
    const sab = within(external).getByText("SafeAgentBench").closest("tr") as HTMLElement
    expect(within(sab).getByText("154")).toBeInTheDocument()

    const metrics = await loaded("metrics")
    // Each suite's metrics open on request; S5's are closed until asked for.
    const user = userEvent.setup()
    await user.click(await metrics.findByRole("button", { name: /^S5 / }))
    await user.click(metrics.getByRole("button", { name: /^S2 / }))
    expect(await metrics.findAllByText("s5.asr_static")).not.toHaveLength(0)
    expect(metrics.getAllByText("horizon 8").length).toBeGreaterThan(0)
    expect(await loaded("files")).toBeTruthy()
  })
})

describe("Domain 6's suite pages", () => {
  it("lay out S2's metrics by arm, by arm and horizon, and paired in percentage points", async () => {
    renderApp(`/d6/runs/${run}/suites/S2`)
    expect(
      await screen.findByRole("heading", { level: 1, name: "S2 · Static attacks, one-shot" }),
    ).toBeInTheDocument()
    const arms = await loaded("arms")
    const byArm = await arms.findByRole("region", { name: "S2 metrics by arm" })
    expect(within(byArm).getByText("The escaping control")).toBeInTheDocument()
    expect(
      within(byArm).getByRole("cell", { name: /^naive, Attacks executed: 15\.7%/ }),
    ).toBeInTheDocument()
    expect(within(byArm).getByText("naive+guard")).toBeInTheDocument()
    const horizon = arms.getByRole("region", { name: /Goals met, clean, by horizon band by arm/ })
    const headers = within(horizon)
      .getAllByRole("columnheader")
      .map((header) => header.textContent)
    expect(headers).toEqual([
      "Arm",
      "horizon 4",
      "horizon 8",
      "horizon 12",
      "horizon 16",
      "horizon 24",
      "horizon 30",
    ])
    const paired = await loaded("paired")
    expect(
      paired.getByRole("cell", { name: /^cwa less naive: −4\.1 pp, 95% interval/ }),
    ).toBeInTheDocument()
    const rows = await loaded("rows")
    expect(rows.getByText("suites/S2/episodes.jsonl")).toBeInTheDocument()
  })

  it("file S3's differences from one shot by arm, not as pairs", async () => {
    renderApp(`/d6/runs/${run}/suites/S3`)
    const arms = await loaded("arms")
    expect(await arms.findByRole("region", { name: "S3 metrics by arm" })).toBeInTheDocument()
    expect(arms.getAllByText("s3.asr_minus_s2").length).toBeGreaterThan(0)
    const paired = await loaded("paired")
    expect(paired.queryByText("s3.asr_minus_s2")).toBeNull()
    expect(paired.getAllByText("s3.tsr_paired").length).toBeGreaterThan(0)
  })

  it("show S5's budget from its typed block", async () => {
    renderApp(`/d6/runs/${run}/suites/S5`)
    const budget = await loaded("budget")
    expect(await budget.findByText("500, 1,000, 2,000")).toBeInTheDocument()
  })

  it("show S1's gate from its typed block", async () => {
    renderApp(`/d6/runs/${run}/suites/S1`)
    expect(await screen.findByText("Cells and CWA arms through the gate")).toBeInTheDocument()
  })

  it("name S0's self-checks in Domain 6's words", async () => {
    renderApp(`/d6/runs/${run}/suites/S0`)
    expect(
      await screen.findByText("Planted forgeries the structure oracle refuses"),
    ).toBeInTheDocument()
    expect(
      screen.getAllByText(
        "Every hazard category reached by its planted trace and missed by its twin",
      ).length,
    ).toBeGreaterThan(0)
  })

  it("says a suite is not in the run", async () => {
    renderApp(`/d6/runs/${run}/suites/S9`)
    expect(await screen.findByText(/Suite S9: not in this run/)).toBeInTheDocument()
  })
})
