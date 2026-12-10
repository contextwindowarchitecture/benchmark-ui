import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createMemoryRouter, RouterProvider } from "react-router"
import { describe, expect, it } from "vitest"

import { D2_FIXTURE_RUNS } from "@/test/fixture-fetch"
import { d2Document } from "@/test/d2-fixture"

import { D2RunMetrics } from "./run-metrics"

const summary = d2Document(`${D2_FIXTURE_RUNS.nightly}/summary.json`, "d2/summary")

function renderMetrics(document: typeof summary) {
  const router = createMemoryRouter([{ path: "/", element: <D2RunMetrics summary={document} /> }])
  render(<RouterProvider router={router} />)
}

const suiteButton = (suite: string) =>
  screen.getByRole("button", { name: new RegExp(`^${suite} `) })

describe("the run page's metrics, by suite", () => {
  it("keeps every suite closed when none fails, and opens one on request", async () => {
    renderMetrics(summary)
    expect(screen.getByText("459 metrics")).toBeInTheDocument()
    const buttons = screen.getAllByRole("button", { name: /^S\d / })
    expect(buttons).toHaveLength(8)
    for (const button of buttons) expect(button).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByRole("region", { name: /metrics table$/ })).not.toBeInTheDocument()
    expect(suiteButton("S2")).toHaveTextContent("S2 Scripted conversations 74 metrics")

    const user = userEvent.setup()
    await user.click(suiteButton("S2"))
    expect(suiteButton("S2")).toHaveAttribute("aria-expanded", "true")
    const table = screen.getByRole("region", { name: "S2 metrics table" })
    expect(within(table).getAllByRole("row")).toHaveLength(75)
    expect(screen.queryByRole("region", { name: "S1 metrics table" })).not.toBeInTheDocument()
    await user.click(suiteButton("S2"))
    expect(screen.queryByRole("region", { name: "S2 metrics table" })).not.toBeInTheDocument()
  })

  it("expands and collapses every suite at once", async () => {
    renderMetrics(summary)
    const user = userEvent.setup()
    expect(screen.getByRole("button", { name: "Collapse all" })).toBeDisabled()
    await user.click(screen.getByRole("button", { name: "Expand all" }))
    expect(screen.getAllByRole("region", { name: /metrics table$/ })).toHaveLength(8)
    expect(screen.getByRole("button", { name: "Expand all" })).toBeDisabled()
    await user.click(screen.getByRole("button", { name: "Collapse all" }))
    expect(screen.queryByRole("region", { name: /metrics table$/ })).not.toBeInTheDocument()
  })

  it("opens a suite with a failing metric by default and counts its failures", () => {
    const failing = {
      ...summary,
      metrics: summary.metrics.map((metric, i) =>
        metric.suite === "S4" && i % 2 === 0 ? { ...metric, status: "fail" as const } : metric,
      ),
    }
    renderMetrics(failing)
    expect(suiteButton("S4")).toHaveAttribute("aria-expanded", "true")
    expect(within(suiteButton("S4")).getByText("37 fail")).toBeInTheDocument()
    expect(screen.getByRole("region", { name: "S4 metrics table" })).toBeInTheDocument()
    expect(suiteButton("S1")).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByRole("region", { name: "S1 metrics table" })).not.toBeInTheDocument()
  })

  it("opens every suite a filter matches, and hides the expand buttons meanwhile", async () => {
    renderMetrics(summary)
    const user = userEvent.setup()
    await user.type(screen.getByRole("searchbox", { name: "Search metrics" }), "s2.aptitude")
    expect(await screen.findByText("24 of 459 metrics match")).toBeInTheDocument()
    expect(screen.getAllByRole("button", { name: /^S\d / })).toHaveLength(1)
    expect(suiteButton("S2")).toHaveAttribute("aria-expanded", "true")
    expect(
      within(screen.getByRole("region", { name: "S2 metrics table" })).getAllByRole("row"),
    ).toHaveLength(25)
    expect(screen.queryByRole("button", { name: "Expand all" })).not.toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Clear" }))
    expect(screen.getByText("459 metrics")).toBeInTheDocument()
    expect(suiteButton("S2")).toHaveAttribute("aria-expanded", "false")
  })
})
