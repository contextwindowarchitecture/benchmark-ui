export { ABOUT, DOMAINS, domainById, HOW_TO_READ, WHAT_CWA_IS } from "./benchmark"
export type { DomainContent, DomainId } from "./benchmark"
export {
  DEFECTS,
  DEFECTS_CITATION,
  DEFECTS_NOTE,
  DEVELOPMENT_RUN_NOTE,
  FAILING_RUN,
  isDevelopmentRun,
} from "./d1/defects"
export { filterGlossary, GLOSSARY, glossaryEntry } from "./glossary"
export type { GlossaryEntry, GlossaryGroup } from "./glossary"
export type { Defect, DefectPointer } from "./d1/defects"
export { PEAK_MEMORY_NOTE, TRUST, TRUST_CITATION } from "./d1/trust"
export type { TrustNote } from "./d1/trust"
export { LANES, laneWords, PLANES, planeOf, VOCABULARY_CITATION } from "./d1/vocabulary"
export type { Lane, LaneWords, PlaneId, PlaneWords } from "./d1/vocabulary"
export {
  CONTENT_SOURCE,
  DOMAIN_1_WRITE_UP,
  DOMAIN_2_WRITE_UP,
  DOMAIN_5_WRITE_UP,
  DOMAIN_6_WRITE_UP,
  sourceUrl,
  VIABILITY_DOCUMENT,
} from "./source"
export type { Citation } from "./source"
export {
  HEADLINE_LIMIT,
  headlineSponsors,
  orderedSponsors,
  sponsorPath,
  sponsorRedirect,
  SPONSORS,
  SPONSORS_CITATION,
  SPONSORS_DISCLOSURE,
  SPONSORS_PAGE,
  SPONSORSHIP_REQUEST,
  TIER_HEADINGS,
  TIER_WORDS,
  TIERS,
  UTM_SOURCE,
} from "./sponsors"
export type { Sponsor, SponsorTier } from "./sponsors"
