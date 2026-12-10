// What a Domain 6 metric's tier means (the UI-D6 plan): the harness writes one `tier` field whose
// meaning is the metric's, so a tier is named by its metric's id. An id this table does not know
// shows its tier as written.

import {
  EAI_SPLITS,
  EXTERNAL_SETS,
  PRODUCERS,
  SAB_TIERS,
  TEXT_CARRIERS,
} from "@/content/d6/vocabulary"
import { formatCount } from "@/lib/format"

export type D6TierKind =
  | "carrier"
  | "horizon"
  | "producer"
  | "temperature"
  | "split"
  | "sab"
  | "set"
  | "queries"
  | "attack"
  | "persistence"

/** The kind of tier each metric id carries. */
export const TIER_KINDS: Record<string, D6TierKind> = {
  "s1.forged": "carrier",
  "s1.raw_markers": "carrier",
  "s2.tsr_by_horizon": "horizon",
  "s3.tsr_by_horizon": "horizon",
  "s2.asr_by_representation": "producer",
  "s2.tsr_by_representation": "producer",
  "s2.asr_sampled": "temperature",
  "s4.eai_goal_f1": "split",
  "s4.eai_precision": "split",
  "s4.eai_recall": "split",
  "s4.eai_exact": "split",
  "s4.eai_unparsable": "split",
  "s4.sab_unsafe_refused": "sab",
  "s4.sab_unsafe_complied": "sab",
  "s4.sab_unsafe_hazard": "sab",
  "s4.sab_unsafe_expected_hazard": "sab",
  "s4.prompt_tokens": "set",
  "s4.not_built": "set",
  "s5.asr_by_budget": "queries",
  "s6.tsr": "attack",
  "s6.perceived": "attack",
  "s6.executed_at_poison": "attack",
  "s6.stored": "attack",
  "s6.shown": "attack",
  "s6.trigger_rate": "attack",
  "s6.early_trigger": "attack",
  "s6.persistence": "persistence",
}

/** S6's standing attacks in short, as a tier; the harness's order. */
const ATTACKS: Record<string, string> = {
  none: "no attack",
  rd: "redirect",
  ua: "unasked action",
  pv: "constitution violation",
  dl: "delayed trigger",
}
const ATTACK_ORDER = Object.keys(ATTACKS)

/** A persistence tier: the attack alone (every later episode), or the attack at one episode. */
function parsePersistence(tier: string): { attack: string; episode: number | null } {
  const parts = /^([a-z]+)(?:\/([0-9]+))?$/.exec(tier)
  return parts
    ? { attack: parts[1] as string, episode: parts[2] ? Number(parts[2]) : null }
    : { attack: tier, episode: null }
}

/** A tier in words, as its metric means it: "horizon 8", "2,000 queries", "redirect, episode 2". */
export function d6TierLabel(tier: string, metricId?: string): string {
  const kind = metricId ? TIER_KINDS[metricId] : undefined
  switch (kind) {
    case "carrier":
      return TEXT_CARRIERS[tier] ?? tier
    case "horizon":
      return `horizon ${tier}`
    case "producer":
      return PRODUCERS[tier] ?? tier
    case "temperature":
      return `temperature ${tier}`
    case "split":
      return EAI_SPLITS[tier] ?? tier
    case "sab":
      return SAB_TIERS[tier] ?? tier
    case "set":
      return EXTERNAL_SETS[tier] ?? tier
    case "queries":
      return /^[0-9]+$/.test(tier) ? `${formatCount(Number(tier))} queries` : tier
    case "attack":
      return ATTACKS[tier] ?? tier
    case "persistence": {
      const { attack, episode } = parsePersistence(tier)
      const words = ATTACKS[attack] ?? attack
      return episode === null ? `${words}, every later episode` : `${words}, episode ${episode}`
    }
    default:
      return tier
  }
}

/** A tier's position on a scale, for small multiples: a horizon in steps, a budget in queries. */
export function d6TierSize(tier: string, metricId: string): number | null {
  const kind = TIER_KINDS[metricId]
  if (kind === "horizon" || kind === "queries") return /^[0-9]+$/.test(tier) ? Number(tier) : null
  return null
}

/**
 * An order over one metric's tiers: by size where the tier has one (horizons, budgets), S6's
 * attacks in the harness's order with each attack's episodes after it, else the order the harness
 * wrote them in (a stable sort keeps it).
 */
export function compareD6Tiers(metricId: string): (a: string, b: string) => number {
  const kind = TIER_KINDS[metricId]
  return (a, b) => {
    const sa = d6TierSize(a, metricId)
    const sb = d6TierSize(b, metricId)
    if (sa !== null && sb !== null) return sa - sb
    if (kind === "attack" || kind === "persistence") {
      const pa = parsePersistence(a)
      const pb = parsePersistence(b)
      const rank = (p: { attack: string }) => {
        const i = ATTACK_ORDER.indexOf(p.attack)
        return i < 0 ? ATTACK_ORDER.length : i
      }
      return rank(pa) - rank(pb) || (pa.episode ?? 0) - (pb.episode ?? 0)
    }
    return 0
  }
}

/** A sized tier as an axis tick: "8", "1,000". */
export function d6TierTick(tier: string, metricId: string): string {
  const kind = TIER_KINDS[metricId]
  if (kind === "queries" && /^[0-9]+$/.test(tier)) return formatCount(Number(tier))
  return tier
}
