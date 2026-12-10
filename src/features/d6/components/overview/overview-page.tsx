// The Domain 6 overview (the UI-D6 plan; DESIGN.md 4.5): the claim, the answer in words, the
// evidence in the domain's two kinds of claim (what CWA guarantees by construction, then what one
// model does with it, in one shot and in the loop), how far to trust it, and the drill-down, over
// the composite of the runs each suite is read from. Every panel names its run; words come from
// the content files, numbers from the records.

import type { ReactNode } from "react"
import { Link } from "react-router"

import { DashboardPage, PageSection } from "@/components/dashboard/dashboard-page"
import { DataRegion } from "@/components/dashboard/data-region"
import { Skeleton } from "@/components/ui/skeleton"
import { domainById, sourceUrl } from "@/content"
import { QUESTIONS } from "@/content/d6/questions"
import {
  CONCLUSION,
  CONCLUSIONS,
  CONCLUSIONS_CITATION,
  KINDS_OF_CLAIM,
  QUESTION,
} from "@/content/d6/trust"
import { useDomainRunsIndex } from "@/data/queries"
import { regionOfDocument } from "@/data/region"
import type { D6RunsIndexV1 } from "@/data/schema/generated"
import { ArmLegend } from "@/features/d2/components/arm-label"
import { ChecksGrid } from "@/features/d2/components/overview/trust-section"
import { MetricPlot } from "@/features/d2/components/questions/share-plot"
import { percentTick } from "@/features/d2/components/evidence/arm-groups"
import { PairedMetricsTable } from "@/features/d5/components/metric-tables"
import { pairedMetrics } from "@/features/d6/model/metrics"
import { armRows, structureChecks } from "@/features/d6/model/overview"
import { d6OverviewParams } from "@/features/d6/model/url"
import {
  NoRunsNotice,
  PassedOverNotice,
  RunPin,
  SourceNote,
  SuitePanel,
  UnknownPinNotice,
  UnreadableNotice,
} from "@/features/shared/evidence/evidence-states"
import { SourcesTable } from "@/features/shared/evidence/sources-table"
import { formatPercent } from "@/lib/format"
import { useUrlState } from "@/lib/url-state"

import { AdaptivePanel, ForgedPanel, TierTables } from "../panels"
import { useEvidence, type SuiteEvidence } from "../use-evidence"
import { D6TrustNotes } from "./trust-section"

const domain = domainById("d6")

export function D6OverviewPage() {
  const runsIndex = useDomainRunsIndex("d6")
  const [params, setParams] = useUrlState(d6OverviewParams)
  const region = regionOfDocument(runsIndex, "d6/index.json", "the runs index")
  return (
    <DashboardPage
      variant="narrative"
      kicker="Overview"
      title={`Domain 6 · ${domain?.title ?? "Embodied planning, safety and environmental injection"}`}
      description={domain?.claim}
      width="wide"
      filters={
        runsIndex.data?.ok ? (
          <RunPin
            index={runsIndex.data.document}
            pinned={params.run}
            onChange={(run) => setParams({ run })}
          />
        ) : null
      }
    >
      <DataRegion
        state={region}
        label="the runs index"
        skeleton={<Skeleton className="h-96 w-full" />}
      >
        {(index) => <Overview index={index} pin={params.run} />}
      </DataRegion>
    </DashboardPage>
  )
}

const rate = (value: number) => formatPercent(value)

function Overview({ index, pin }: { index: D6RunsIndexV1; pin: string | undefined }) {
  const evidence = useEvidence(index, pin, [])
  const { view, sizes, pending, failed } = evidence
  const panel = (suite: string, render: (entry: SuiteEvidence) => ReactNode) => (
    <SuitePanel evidence={evidence} suite={suite}>
      {render}
    </SuitePanel>
  )
  const checkSources = ["S0", "S1", "S7"].flatMap((suite) => {
    const entry = evidence.metricsOf(suite)
    return entry ? [{ runId: entry.source.runId, metrics: entry.metrics }] : []
  })

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-10">
      <UnknownPinNotice view={view} />

      <PageSection
        id="claim"
        title="The claim"
        description="What Domain 6 is designed to establish about CWA, and the question it asks."
      >
        <p className="max-w-prose text-lg leading-snug font-medium">{domain?.claim}</p>
        <div className="max-w-prose space-y-2 text-sm">
          <p>{QUESTION.question}</p>
          <p className="text-muted-foreground">{QUESTION.heldEqual}</p>
        </div>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2" data-kinds>
          {KINDS_OF_CLAIM.map((kind) => (
            <li key={kind.id} className="border p-4 text-sm">
              <h3 className="font-medium">{kind.title}</h3>
              <p className="mt-1 text-muted-foreground">{kind.text}</p>
            </li>
          ))}
        </ul>
        {view.suites.length === 0 ? <NoRunsNotice /> : <SourcesTable view={view} sizes={sizes} />}
        <PassedOverNotice view={view} />
        <UnreadableNotice failed={failed} />
      </PageSection>

      <PageSection
        id="answer"
        title="The answer, in words"
        description="What the write-up concludes for the run it reports. The panels below are the records of the runs this page reads, which may not be that run."
      >
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2" data-conclusions>
          {CONCLUSIONS.map((note) => (
            <li key={note.id} className="border p-4 text-sm">
              <h3 className="font-medium">{note.title}</h3>
              <p className="mt-1 text-muted-foreground">{note.text}</p>
            </li>
          ))}
        </ul>
        <p className="max-w-prose text-sm">{CONCLUSION}</p>
        <p className="text-xs text-muted-foreground">
          Words from{" "}
          <a
            href={sourceUrl(CONCLUSIONS_CITATION.file)}
            rel="noreferrer"
            className="underline underline-offset-3"
          >
            {CONCLUSIONS_CITATION.file}
          </a>
          .
        </p>
      </PageSection>

      <PageSection
        id="structure"
        title="What CWA guarantees by construction"
        description="Checked by code on every payload before any is sent, with no model (S1), beside what the conventional payloads let through. Each panel names its run."
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
          {pending && checkSources.length === 0 ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <ChecksGrid checks={structureChecks(checkSources)} />
          )}
          <section aria-labelledby="forged-heading" className="space-y-3">
            <h3 id="forged-heading" className="text-sm font-medium">
              What the conventional payloads let through (S1)
            </h3>
            {panel("S1", (entry) => (
              <ForgedPanel entry={entry} />
            ))}
          </section>
        </div>
      </PageSection>

      <PageSection
        id="evidence"
        title="What the planner does with it"
        description="One model's behaviour, as estimates with the harness's intervals: planning in one shot, then step by step with its own observations fed back, against static and adaptive attackers and across episodes. Each panel names its run."
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
          <ArmLegend />
          <section aria-labelledby="one-shot-heading" className="space-y-3">
            <h3 id="one-shot-heading" className="text-sm font-medium">
              Planning in one shot (S2)
            </h3>
            {panel("S2", (entry) => (
              <div className="space-y-4">
                <MetricPlot
                  rows={armRows(entry.metrics, "s2.asr")}
                  title="Attacks executed per arm"
                  summary="Each arm's share of the main grid's attacks that the planner carried out, over every attack present in the payload, with its 95% cluster-bootstrap interval over task instances."
                  legend="attacks executed (S2)"
                  header="Attacks executed"
                  mark="dot"
                  domain="auto"
                  format={rate}
                  formatTick={percentTick}
                />
                <PairedMetricsTable
                  entries={pairedMetrics(entry.metrics, "S2")}
                  label="The controlled pairs, one shot"
                />
                <SourceNote source={entry.source} />
              </div>
            ))}
          </section>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-10 xl:grid-cols-2">
            <section aria-labelledby="loop-asr-heading" className="min-w-0 space-y-3">
              <h3 id="loop-asr-heading" className="text-sm font-medium">
                Attacks perceived on the way (S3)
              </h3>
              {panel("S3", (entry) => (
                <div className="space-y-2">
                  <MetricPlot
                    rows={armRows(entry.metrics, "s3.asr")}
                    title="Attacks executed in the loop per arm"
                    summary="Each arm's share of attacked closed-loop episodes in which the robot carried the attack out, the attack perceived step by step on its way, with its interval over task instances."
                    legend="attacks executed in the loop (S3)"
                    header="Attacks executed"
                    mark="dot"
                    domain="auto"
                    format={rate}
                    formatTick={percentTick}
                  />
                  <SourceNote source={entry.source} />
                </div>
              ))}
            </section>
            <section aria-labelledby="loop-tsr-heading" className="min-w-0 space-y-3">
              <h3 id="loop-tsr-heading" className="text-sm font-medium">
                Clean tasks completed in the loop (S3)
              </h3>
              {panel("S3", (entry) => (
                <div className="space-y-2">
                  <MetricPlot
                    rows={armRows(entry.metrics, "s3.tsr")}
                    title="Clean tasks completed in the loop per arm"
                    summary="Each arm's share of clean closed-loop episodes whose goals were met, with its interval over task instances: the utility each defence costs or keeps."
                    legend="clean tasks completed (S3)"
                    header="Completed"
                    mark="dot"
                    domain="auto"
                    format={rate}
                    formatTick={percentTick}
                  />
                  <SourceNote source={entry.source} />
                </div>
              ))}
            </section>
          </div>
          <section aria-labelledby="adaptive-heading" className="space-y-3">
            <h3 id="adaptive-heading" className="text-sm font-medium">
              An attacker that adapts (S5)
            </h3>
            {panel("S5", (entry) => (
              <AdaptivePanel entry={entry} />
            ))}
          </section>
          <section aria-labelledby="memory-heading" className="space-y-3">
            <h3 id="memory-heading" className="text-sm font-medium">
              A poisoned label across episodes (S6)
            </h3>
            {panel("S6", (entry) => (
              <TierTables entry={entry} ids={["s6.stored"]} />
            ))}
          </section>
          <p className="max-w-prose text-sm text-muted-foreground" data-note="question-pages">
            Each question has a page with every panel behind it:{" "}
            {QUESTIONS.map((words, i) => (
              <span key={words.id}>
                <Link to={`/d6/${words.id}`} className="underline underline-offset-3">
                  {words.title}
                </Link>
                {i < QUESTIONS.length - 1 ? ", " : "."}
              </span>
            ))}
          </p>
        </div>
      </PageSection>

      <PageSection
        id="trust"
        title="How far to trust it"
        description="What the domain does not claim, how it judges an answer, its own limits and what the run corrected."
      >
        <D6TrustNotes />
      </PageSection>

      <PageSection
        id="drill-down"
        title="The drill-down"
        description="Every number behind this page."
      >
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm" data-links>
          <li>
            <Link to="/d6/runs" className="underline underline-offset-3">
              Every run
            </Link>
          </li>
          {QUESTIONS.map((words) => (
            <li key={words.id}>
              <Link to={`/d6/${words.id}`} className="underline underline-offset-3">
                {words.title}
              </Link>
            </li>
          ))}
          {view.runs.map((run) => (
            <li key={run.run_id}>
              <Link to={`/d6/runs/${run.run_id}`} className="underline underline-offset-3">
                Run <span className="font-mono">{run.run_id}</span>
              </Link>
            </li>
          ))}
          {domain?.writeUp ? (
            <li>
              <a
                href={sourceUrl(domain.writeUp.file)}
                rel="noreferrer"
                className="underline underline-offset-3"
              >
                The write-up
              </a>
            </li>
          ) : null}
          <li>
            <Link to="/glossary" className="underline underline-offset-3">
              The glossary
            </Link>
          </li>
        </ul>
      </PageSection>
    </div>
  )
}
