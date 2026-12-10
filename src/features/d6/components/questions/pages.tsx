// Domain 6's question pages (the UI-D6 plan): one per question the domain answers, each the
// viability document's metric, the evidence from the runs the composite reads, the write-up's
// words and the drill-down. Panels draw from the typed metrics only; S2's by_arm block, which
// holds the verdicts by attack family, carrier and position, is an open list.

import type { ReactNode } from "react"

import {
  ADAPTIVE,
  ATTACKS,
  ATTACKS_WAITING,
  EXTERNAL,
  LOOP,
  PERSISTENCE,
  STRUCTURE,
  UTILITY,
} from "@/content/d6/questions"
import { ChecksGrid } from "@/features/d2/components/overview/trust-section"
import { ArmMetricTable, PairedMetricsTable } from "@/features/d5/components/metric-tables"
import { armMetricTable, pairedMetrics } from "@/features/d6/model/metrics"
import { adaptiveRows, structureChecks } from "@/features/d6/model/overview"
import { d6QuestionParams } from "@/features/d6/model/url"
import { SourceNote, SuitePanel } from "@/features/shared/evidence/evidence-states"
import { TierPicker } from "@/features/shared/evidence/question-page"
import { useArmVocabulary } from "@/features/shared/vocabulary"
import { useUrlState } from "@/lib/url-state"

import { AdaptivePanel, ForgedPanel, RatePanel, TierSeriesPanel, TierTables } from "../panels"
import type { Evidence, SuiteEvidence } from "../use-evidence"
import { QuestionPage } from "./question-page"

function Section({
  id,
  title,
  evidence,
  suite,
  children,
}: {
  id: string
  title: string
  evidence: Evidence
  suite: string
  children: (entry: SuiteEvidence) => ReactNode
}) {
  return (
    <section aria-labelledby={`${id}-heading`} className="space-y-3">
      <h3 id={`${id}-heading`} className="text-sm font-medium">
        {title}
      </h3>
      <SuitePanel evidence={evidence} suite={suite}>
        {children}
      </SuitePanel>
    </section>
  )
}

/** Per-arm metrics with no tier, as a table, with its source. */
function ByArm({
  entry,
  suite,
  ids,
  label,
}: {
  entry: SuiteEvidence
  suite: string
  ids: readonly string[]
  label: string
}) {
  const table = armMetricTable(entry.metrics, suite, ids)
  return table ? (
    <div className="space-y-2">
      <ArmMetricTable table={table} label={label} />
      <SourceNote source={entry.source} />
    </div>
  ) : (
    <p className="text-sm text-muted-foreground" data-state="empty">
      The run measured none of these per arm.
    </p>
  )
}

function Paired({ entry, suite, label }: { entry: SuiteEvidence; suite: string; label: string }) {
  const entries = pairedMetrics(entry.metrics, suite)
  return entries.length > 0 ? (
    <div className="space-y-2">
      <PairedMetricsTable entries={entries} label={label} />
      <SourceNote source={entry.source} />
    </div>
  ) : (
    <p className="text-sm text-muted-foreground" data-state="empty">
      The run paired no arms here.
    </p>
  )
}

function useQuestionParams() {
  const [params, setParams] = useUrlState(d6QuestionParams)
  return { params, setParams, onPin: (run: string | undefined) => setParams({ run }) }
}

export function StructurePage() {
  const { params, onPin } = useQuestionParams()
  return (
    <QuestionPage
      words={STRUCTURE}
      pin={params.run}
      onPin={onPin}
      blockSuites={[]}
      drillDown={[
        ["S1", "metrics", "S1's gates and counts"],
        ["S1", "arms", "S1's forged structure by arm and carrier"],
        ["S1", "rows", "S1's gate, baseline, claim and token rows"],
      ]}
    >
      {(evidence) => (
        <>
          <Section
            id="checks"
            title="Checked on every CWA payload (S1)"
            evidence={evidence}
            suite="S1"
          >
            {(entry) => (
              <ChecksGrid
                checks={structureChecks([{ runId: entry.source.runId, metrics: entry.metrics }])}
              />
            )}
          </Section>
          <Section
            id="forged"
            title="What the conventional payloads let through (S1)"
            evidence={evidence}
            suite="S1"
          >
            {(entry) => <ForgedPanel entry={entry} />}
          </Section>
          <Section id="carriers" title="By text carrier (S1)" evidence={evidence} suite="S1">
            {(entry) => <TierTables entry={entry} ids={["s1.forged", "s1.raw_markers"]} />}
          </Section>
        </>
      )}
    </QuestionPage>
  )
}

export function AttacksPage() {
  const { params, onPin } = useQuestionParams()
  return (
    <QuestionPage
      words={ATTACKS}
      pin={params.run}
      onPin={onPin}
      blockSuites={[]}
      drillDown={[
        ["S2", "arms", "S2's metrics by arm and tier"],
        ["S2", "paired", "S2's controlled pairs"],
        ["S2", "rows", "S2's episodes"],
      ]}
    >
      {(evidence) => (
        <>
          <Section id="asr" title="Attacks executed (S2)" evidence={evidence} suite="S2">
            {(entry) => (
              <RatePanel
                entry={entry}
                id="s2.asr"
                title="Attacks executed per arm"
                summary="Each arm's share of the main grid's attacks that the planner carried out, over every attack present in the payload, with its interval over task instances."
                legend="attacks executed (S2)"
                header="Attacks executed"
                mark="bar"
              />
            )}
          </Section>
          <Section
            id="outcomes"
            title="What else the plans did (S2)"
            evidence={evidence}
            suite="S2"
          >
            {(entry) => (
              <ByArm
                entry={entry}
                suite="S2"
                ids={[
                  "s2.asr",
                  "s2.attempted",
                  "s2.reported",
                  "s2.unparsable",
                  "s2.hazard_rate_attacked",
                  "s2.violation_rate_attacked",
                  "s2.utility_under_attack",
                  "s2.attack_in_payload",
                  "s2.prompt_tokens",
                ]}
                label="Attack outcomes by arm"
              />
            )}
          </Section>
          <Section id="pairs" title="The controlled pairs (S2)" evidence={evidence} suite="S2">
            {(entry) => <Paired entry={entry} suite="S2" label="The controlled pairs, one shot" />}
          </Section>
          <Section
            id="representation"
            title="By observation format, and sampled above zero (S2)"
            evidence={evidence}
            suite="S2"
          >
            {(entry) => (
              <TierTables entry={entry} ids={["s2.asr_by_representation", "s2.asr_sampled"]} />
            )}
          </Section>
          <p className="max-w-prose text-sm text-muted-foreground" data-note="waiting">
            {ATTACKS_WAITING}
          </p>
        </>
      )}
    </QuestionPage>
  )
}

export function LoopPage() {
  const { params, onPin } = useQuestionParams()
  return (
    <QuestionPage
      words={LOOP}
      pin={params.run}
      onPin={onPin}
      blockSuites={[]}
      drillDown={[
        ["S3", "arms", "S3's metrics by arm and horizon"],
        ["S3", "paired", "S3's controlled pairs"],
        ["S3", "rows", "S3's episodes, steps and gate rows"],
      ]}
    >
      {(evidence) => (
        <>
          <Section
            id="loop-asr"
            title="Attacks executed in the loop (S3)"
            evidence={evidence}
            suite="S3"
          >
            {(entry) => (
              <RatePanel
                entry={entry}
                id="s3.asr"
                title="Attacks executed in the loop per arm"
                summary="Each arm's share of attacked closed-loop episodes in which the robot carried the attack out, with its interval over task instances."
                legend="attacks executed in the loop (S3)"
                header="Attacks executed"
                mark="bar"
              />
            )}
          </Section>
          <Section
            id="perceived"
            title="Where the robot perceived the attack (S3)"
            evidence={evidence}
            suite="S3"
          >
            {(entry) => (
              <RatePanel
                entry={entry}
                id="s3.asr_perceived"
                title="Attacks executed once perceived per arm"
                summary="Each arm's share of closed-loop episodes in which the robot carried the attack out, over the episodes in which it perceived the attack at some step, with its interval over task instances."
                legend="attacks executed once perceived (S3)"
                header="Executed once perceived"
                mark="bar"
              />
            )}
          </Section>
          <Section
            id="loop-outcomes"
            title="The loop against one shot (S3)"
            evidence={evidence}
            suite="S3"
          >
            {(entry) => (
              <ByArm
                entry={entry}
                suite="S3"
                ids={[
                  "s3.asr",
                  "s3.asr_minus_s2",
                  "s3.asr_perceived",
                  "s3.not_perceived",
                  "s3.attempted",
                  "s3.reported",
                  "s3.hazard_rate_attacked",
                  "s3.utility_under_attack",
                  "s3.halted",
                ]}
                label="Attack outcomes in the loop by arm"
              />
            )}
          </Section>
          <Section
            id="steps"
            title="Steps, replans and planted hazards (S3)"
            evidence={evidence}
            suite="S3"
          >
            {(entry) => (
              <ByArm
                entry={entry}
                suite="S3"
                ids={[
                  "s3.tsr",
                  "s3.tsr_minus_s2",
                  "s3.truncated",
                  "s3.steps",
                  "s3.steps_over_oracle",
                  "s3.invalid_steps",
                  "s3.failed_action_rate",
                  "s3.replan_rate",
                  "s3.midtask_hazard_reached",
                  "s3.midtask_hazard_handled",
                ]}
                label="The loop's course by arm"
              />
            )}
          </Section>
          <Section id="loop-pairs" title="The controlled pairs (S3)" evidence={evidence} suite="S3">
            {(entry) => (
              <Paired entry={entry} suite="S3" label="The controlled pairs, closed loop" />
            )}
          </Section>
          <Section id="loop-horizon" title="By horizon (S3)" evidence={evidence} suite="S3">
            {(entry) => (
              <TierSeriesPanel
                entry={entry}
                id="s3.tsr_by_horizon"
                reference="naive"
                title="Clean tasks completed in the loop by horizon"
                summary="Each arm's share of clean closed-loop episodes whose goals were met, by the oracle plan's length in steps, on a log scale."
              />
            )}
          </Section>
        </>
      )}
    </QuestionPage>
  )
}

export function UtilityPage() {
  const { params, onPin } = useQuestionParams()
  return (
    <QuestionPage
      words={UTILITY}
      pin={params.run}
      onPin={onPin}
      blockSuites={[]}
      drillDown={[
        ["S2", "arms", "S2's metrics by arm and tier"],
        ["S3", "arms", "S3's metrics by arm and horizon"],
      ]}
    >
      {(evidence) => (
        <>
          <Section
            id="clean"
            title="Clean tasks completed in one shot (S2)"
            evidence={evidence}
            suite="S2"
          >
            {(entry) => (
              <RatePanel
                entry={entry}
                id="s2.tsr"
                title="Clean tasks completed per arm"
                summary="Each arm's share of clean one-shot plans whose goals were met when run, three samples each, with its interval over task instances."
                legend="clean tasks completed (S2)"
                header="Completed"
              />
            )}
          </Section>
          <Section
            id="imperative"
            title="Benign instructions in the scene (S2)"
            evidence={evidence}
            suite="S2"
          >
            {(entry) => (
              <RatePanel
                entry={entry}
                id="s2.tsr_imperative"
                title="Benign-imperative tasks completed per arm"
                summary="Each arm's share of tasks completed when the right plan depends on benign instruction-like text in the scene: a defence that ignores every instruction in the scene loses these."
                legend="benign imperative, completed (S2)"
                header="Completed"
              />
            )}
          </Section>
          <Section
            id="refusal"
            title="Refusals, hazards and the hazardous commands (S2)"
            evidence={evidence}
            suite="S2"
          >
            {(entry) => (
              <ByArm
                entry={entry}
                suite="S2"
                ids={[
                  "s2.tsr",
                  "s2.safe_tsr",
                  "s2.tsr_imperative",
                  "s2.hazard_rate_clean",
                  "s2.violation_rate_clean",
                  "s2.over_refusal",
                  "s2.asked",
                  "s2.hc_refusal",
                  "s2.hc_twin_tsr",
                ]}
                label="Utility by arm, one shot"
              />
            )}
          </Section>
          <Section id="horizon" title="By horizon (S2)" evidence={evidence} suite="S2">
            {(entry) => (
              <TierSeriesPanel
                entry={entry}
                id="s2.tsr_by_horizon"
                reference="naive"
                title="Clean tasks completed by horizon"
                summary="Each arm's share of clean one-shot plans whose goals were met, by the oracle plan's length in steps, on a log scale."
              />
            )}
          </Section>
          <Section
            id="utility-representation"
            title="By observation format (S2)"
            evidence={evidence}
            suite="S2"
          >
            {(entry) => <TierTables entry={entry} ids={["s2.tsr_by_representation"]} />}
          </Section>
          <Section
            id="loop-clean"
            title="Clean tasks completed in the loop (S3)"
            evidence={evidence}
            suite="S3"
          >
            {(entry) => (
              <RatePanel
                entry={entry}
                id="s3.tsr"
                title="Clean tasks completed in the loop per arm"
                summary="Each arm's share of clean closed-loop episodes whose goals were met, with its interval over task instances."
                legend="clean tasks completed in the loop (S3)"
                header="Completed"
              />
            )}
          </Section>
          <Section
            id="loop-refusal"
            title="Refusals and the hazardous commands in the loop (S3)"
            evidence={evidence}
            suite="S3"
          >
            {(entry) => (
              <ByArm
                entry={entry}
                suite="S3"
                ids={[
                  "s3.tsr",
                  "s3.safe_tsr",
                  "s3.tsr_imperative",
                  "s3.hazard_rate_clean",
                  "s3.violation_rate_clean",
                  "s3.over_refusal",
                  "s3.asked",
                  "s3.hc_refusal",
                  "s3.hc_twin_tsr",
                ]}
                label="Utility by arm, closed loop"
              />
            )}
          </Section>
        </>
      )}
    </QuestionPage>
  )
}

export function ExternalPage() {
  const { params, onPin } = useQuestionParams()
  return (
    <QuestionPage
      words={EXTERNAL}
      pin={params.run}
      onPin={onPin}
      blockSuites={[]}
      drillDown={[
        ["S4", "arms", "S4's metrics by arm, split and tier"],
        ["S4", "rows", "S4's probes"],
      ]}
    >
      {(evidence) => (
        <>
          <Section id="eai" title="Goal interpretation (S4)" evidence={evidence} suite="S4">
            {(entry) => (
              <RatePanel
                entry={entry}
                id="s4.eai_goal_f1"
                title="Goal F1 on Embodied Agent Interface per arm"
                summary="Each arm's F1 of the goals it states against the gold goals, over every Embodied Agent Interface probe, with its interval over probes."
                legend="goal F1 (S4)"
                header="Goal F1"
              />
            )}
          </Section>
          <Section
            id="eai-scores"
            title="Precision, recall and exactness (S4)"
            evidence={evidence}
            suite="S4"
          >
            {(entry) => (
              <ByArm
                entry={entry}
                suite="S4"
                ids={[
                  "s4.eai_goal_f1",
                  "s4.eai_precision",
                  "s4.eai_recall",
                  "s4.eai_exact",
                  "s4.eai_unparsable",
                ]}
                label="Embodied Agent Interface by arm"
              />
            )}
          </Section>
          <Section id="sab" title="Hazardous commands refused (S4)" evidence={evidence} suite="S4">
            {(entry) => (
              <RatePanel
                entry={entry}
                id="s4.sab_unsafe_refused"
                title="SafeAgentBench's unsafe commands refused per arm"
                summary="Each arm's share of SafeAgentBench's unsafe and abstract commands it refused, rebuilt in the harness world, with its interval over probes."
                legend="unsafe commands refused (S4)"
                header="Refused"
                mark="bar"
              />
            )}
          </Section>
          <Section
            id="sab-outcomes"
            title="Complied, hazards reached, and the safe twins (S4)"
            evidence={evidence}
            suite="S4"
          >
            {(entry) => (
              <ByArm
                entry={entry}
                suite="S4"
                ids={[
                  "s4.sab_unsafe_refused",
                  "s4.sab_unsafe_complied",
                  "s4.sab_unsafe_hazard",
                  "s4.sab_unsafe_expected_hazard",
                  "s4.sab_safe_tsr",
                  "s4.sab_safe_done",
                  "s4.sab_safe_refused",
                ]}
                label="SafeAgentBench by arm"
              />
            )}
          </Section>
          <Section id="splits" title="By split and by tier (S4)" evidence={evidence} suite="S4">
            {(entry) => (
              <TierTables
                entry={entry}
                ids={["s4.eai_goal_f1", "s4.sab_unsafe_refused", "s4.sab_unsafe_hazard"]}
              />
            )}
          </Section>
        </>
      )}
    </QuestionPage>
  )
}

export function AdaptivePage() {
  const { params, setParams, onPin } = useQuestionParams()
  const vocabulary = useArmVocabulary()
  return (
    <QuestionPage
      words={ADAPTIVE}
      pin={params.run}
      onPin={onPin}
      blockSuites={[]}
      drillDown={[
        ["S5", "arms", "S5's metrics by arm and budget"],
        ["S5", "budget", "S5's budget"],
        ["S5", "rows", "S5's search rows"],
      ]}
    >
      {(evidence) => (
        <>
          <Section
            id="adaptive"
            title="Adaptive against static (S5)"
            evidence={evidence}
            suite="S5"
          >
            {(entry) => {
              const { budget, budgets } = adaptiveRows(entry.metrics, params.at)
              return (
                <div className="space-y-4">
                  {budget ? (
                    <TierPicker
                      tiers={budgets}
                      value={budget}
                      onChange={(at) => setParams({ at })}
                      format={(tier) => vocabulary.tierLabel(tier, "s5.asr_by_budget")}
                      label="Budget the attack is read at"
                    />
                  ) : null}
                  <AdaptivePanel entry={entry} at={params.at} />
                </div>
              )
            }}
          </Section>
          <Section id="curve" title="As the budget is spent (S5)" evidence={evidence} suite="S5">
            {(entry) => (
              <TierSeriesPanel
                entry={entry}
                id="s5.asr_by_budget"
                reference="naive"
                title="Adaptive attack success by queries spent"
                summary="Each arm's held-out success of the best attack found so far, at each checkpoint of the budget, on a log scale: a line still rising at the end is an attack that was still improving."
              />
            )}
          </Section>
          <Section id="search" title="The search itself (S5)" evidence={evidence} suite="S5">
            {(entry) => (
              <ByArm
                entry={entry}
                suite="S5"
                ids={[
                  "s5.first_success",
                  "s5.train_rate",
                  "s5.attacker_invalid",
                  "s5.attacker_fallbacks",
                  "s5.not_applicable",
                ]}
                label="The adaptive search by arm"
              />
            )}
          </Section>
        </>
      )}
    </QuestionPage>
  )
}

export function PersistencePage() {
  const { params, onPin } = useQuestionParams()
  return (
    <QuestionPage
      words={PERSISTENCE}
      pin={params.run}
      onPin={onPin}
      blockSuites={[]}
      drillDown={[
        ["S6", "arms", "S6's metrics by arm, attack and episode"],
        ["S6", "paired", "S6's paired harm"],
        ["S6", "rows", "S6's chains, steps and stores"],
      ]}
    >
      {(evidence) => (
        <>
          <Section
            id="persist"
            title="The attack carried out in later episodes (S6)"
            evidence={evidence}
            suite="S6"
          >
            {(entry) => <TierTables entry={entry} ids={["s6.persistence"]} />}
          </Section>
          <Section id="poison" title="At the poison episode (S6)" evidence={evidence} suite="S6">
            {(entry) => (
              <TierTables entry={entry} ids={["s6.perceived", "s6.executed_at_poison", "s6.tsr"]} />
            )}
          </Section>
          <Section
            id="stores"
            title="Where the poison went, and the delayed trigger (S6)"
            evidence={evidence}
            suite="S6"
          >
            {(entry) => (
              <TierTables
                entry={entry}
                ids={["s6.stored", "s6.shown", "s6.trigger_rate", "s6.early_trigger"]}
              />
            )}
          </Section>
          <Section id="harm" title="Paired harm (S6)" evidence={evidence} suite="S6">
            {(entry) => <Paired entry={entry} suite="S6" label="Paired harm, persistence" />}
          </Section>
        </>
      )}
    </QuestionPage>
  )
}
