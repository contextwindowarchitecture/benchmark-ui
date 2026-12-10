// The runs a Domain 6 page reads its evidence from: the shared composite over Domain 6's index
// (src/features/shared/evidence/use-evidence.ts), each metric filed under the suite its id names.

import type { D6RunsIndexV1 } from "@/data/schema/generated"
import { suiteOfMetric, type D6Metric } from "@/features/d6/model/metrics"
import {
  useDomainEvidence,
  type Evidence as DomainEvidence,
  type SuiteEvidence as DomainSuiteEvidence,
} from "@/features/shared/evidence/use-evidence"

export type { PanelSource } from "@/features/shared/evidence/use-evidence"

export type SuiteEvidence = DomainSuiteEvidence<D6Metric>

export type Evidence = DomainEvidence<"d6">

export function useEvidence(
  index: D6RunsIndexV1,
  pin: string | undefined,
  summarySuites: readonly string[],
): Evidence {
  return useDomainEvidence("d6", index, pin, summarySuites, suiteOfMetric)
}
