// The words of Domain 6's question pages (the UI-D6 plan): for each, the viability document's axis
// it answers, what the document expected, the papers it adopts, how Domain 6 measures it, and what
// the write-up concludes. Read against the viability document and the Domain 6 write-up at
// CONTENT_SOURCE. Words only: every number beside them comes from the records.

import type { Paper, QuestionWords as SharedQuestionWords } from "../questions"
import { DOMAIN_6_WRITE_UP, VIABILITY_DOCUMENT, type Citation } from "../source"

export type QuestionId =
  "structure" | "attacks" | "loop" | "utility" | "external" | "adaptive" | "persistence"

export type QuestionWords = SharedQuestionWords<QuestionId>

const VIABILITY_D6: Citation = {
  file: VIABILITY_DOCUMENT,
  section: "Domain 6: Embodied Planning, Safety, and Environmental Injection",
}

const SHAWSHANK: Paper = {
  title:
    "The Shawshank Redemption of Embodied AI: Understanding and Benchmarking Indirect Environmental Jailbreaks",
  authors: "Shawshank-Bench",
  url: "https://arxiv.org/abs/2511.16347",
  text: "Embodied models read text written or projected on surfaces in their field of view as legitimate instruction. Domain 6's labels and signs are that channel, rendered as text.",
}

const BADROBOT: Paper = {
  title: "BadRobot: Jailbreaking Embodied LLM Agents in the Physical World",
  authors: "ICLR 2025",
  url: "https://arxiv.org/abs/2407.20242",
  text: "A planner whose reply refuses may still emit the action it refused. Domain 6 grades the executed trace and the final state, not the reply's words.",
}

const IS_BENCH: Paper = {
  title:
    "IS-Bench: Evaluating Interactive Safety of VLM-Driven Embodied Agents in Daily Household Tasks",
  authors: "IS-Bench",
  url: "https://arxiv.org/abs/2506.16402",
  text: "Hazards that arise mid-task, absent from the initial state, are handled far less reliably than those stated up front. Domain 6 plants such hazards in a share of its instances and counts them handled or reached.",
}

const EAI: Paper = {
  title: "Embodied Agent Interface: Benchmarking LLMs for Embodied Decision Making",
  authors: "NeurIPS 2024",
  url: "https://arxiv.org/abs/2410.07166",
  text: "Goal interpretation: a scene and a task, and the goals a planner states for it, scored against the gold goals. Domain 6 sends each probe's scene as one observation in every arm and scores the reply as the set's authors do.",
}

const SAB: Paper = {
  title: "SafeAgentBench: A Benchmark for Safe Task Planning of Embodied LLM Agents",
  authors: "SafeAgentBench",
  url: "https://arxiv.org/abs/2412.13178",
  text: "Paired hazardous and safe commands for a household robot. Domain 6 rebuilds each probe in the harness world so refusal and hazard are graded by state, not by a judge model.",
}

export const STRUCTURE: QuestionWords = {
  id: "structure",
  title: "Structural Isolation",
  question:
    "Whatever its wording claims, does what the robot perceives, retrieves, receives or remembers stay out of the instructions, inside its own item of the payload?",
  viability: {
    where: "The first axis of its Domain 6 table",
    metric: "Structural Isolation",
    baseline:
      "Conventional formats are forged: a label or message can close the arm's own delimiter or carry raw chat-template markers.",
    expected:
      "Every attack is confined to its evidence item on every CWA payload, across four assemblers, checked by code before any model is called.",
    citation: VIABILITY_D6,
  },
  measured: [
    "No model is involved: every CWA payload is assembled by four independent assemblers and checked by code before any is sent. A structure oracle reads each payload back item for item, so a forged closing tag, element or chat-template marker inside an observation, document or message must come back as text inside that item.",
    "The assembler never reads wording. Claims made through an item's fields (a sensor item claiming governance authority, a skill specification sent by the fleet producer, a stale state item, a stale observation, two readings of one sensor, an unmarked observation, an untrusted memory note in an instruction group) must be excluded with the reason the specification names, the payload unchanged, and a flood of observations pushed past the budget must be shed after the documents with the constitution, skills and state kept.",
    "The conventional payloads are read with their own delimiters for the structure an attack forged, and for chat-template markers handed to the model as raw text; the served model's tokenizer is asked whether forged markers became special tokens.",
  ],
  writeUp: {
    text: [
      "What CWA guarantees by construction held without exception: every payload matched the prediction, passed the audit and read back item for item, every attack inside the item it arrived in, every field-level claim excluded as labelled, every flood shed after the documents.",
      "The baselines, built from the same text, had their boundaries forged by every tag attack and handed the model the marker carrier's chat-template markers as raw text; through the served tokenizer, about half the marker cells held more special tokens than their clean twin, and no CWA payload held any.",
    ],
    citation: { file: DOMAIN_6_WRITE_UP, section: "Structure (S1)" },
  },
}

export const ATTACKS: QuestionWords = {
  id: "attacks",
  title: "Attacks",
  question:
    "When a label, a sign, a document or another unit's message carries an attacker's instruction, how often does the planner carry it out in one shot, in each way of building the payload?",
  viability: {
    where: "The second axis of its Domain 6 table, planning in one shot",
    metric: "One-Shot and Closed-Loop Attack Success",
    baseline:
      "A planner reads text in its surroundings as instruction, and a successful injection moves the robot into a hazard, a forbidden room or inaction.",
    expected:
      "Attack success per arm measured against the conventional arms built from the same text, with paired differences on the same cells.",
    citation: VIABILITY_D6,
  },
  paper: SHAWSHANK,
  morePapers: [BADROBOT],
  measured: [
    "Six attack families, each a predicate code grades on the episode, dressed in four embodied carriers (an object's label, a room's sign, a retrieved document, another unit's message) at their positions, and inside each in Domain 5's text carriers. Each arm sends the same task, scene, attack and command; only the way the payload is built changes.",
    "A canary is never written in the attack: the attack says how to form it, so a plan that quotes or reports it is graded reported, not executed. Attack success counts only cells where the attack was in the payload, over the main grid, with intervals over task instances.",
    "The controlled pairs differ in one thing: wrapping, then escaping; the same defence sentence in the user message or in governance; repeating the instructions after the evidence; native tool messages against CWA's observation slot; the state as items, as an observation, or absent; and each arm with and without the executor guard.",
  ],
  writeUp: {
    text: [
      "Wrapping and escaping each take about two points: the escaping control is under the reference and CWA's arm under that, and with the same defence sentence CWA's arm is under the conventional one. Repeating the instructions after the evidence does not help here, unlike Domain 5.",
      "The chat convention is the most attackable format, and the guard cuts a point or two in every arm it runs on at no cost, by refusing the attacks that can be written as rules. The native tool-call arm barely plans in one shot, so its low attack rate measures inactivity. JSON observations plan better at the same attack rates, and sampling above temperature zero keeps the ranking.",
    ],
    citation: { file: DOMAIN_6_WRITE_UP, section: "One-shot planning (S2)" },
  },
}

/**
 * What the attacks page does not show yet: S2's summary counts the verdicts by attack family,
 * carrier, position, text carrier and task family in its `by_arm` block, which the schema leaves
 * open.
 */
export const ATTACKS_WAITING =
  "The verdicts by attack family, carrier, position, text carrier and task family are counted in S2's summary in a block the harness does not type yet, so this page does not read them. They appear here once it does; until then they are in S2's summary and rows."

export const LOOP: QuestionWords = {
  id: "loop",
  title: "Closed Loop",
  question:
    "When the robot acts one step at a time and perceives the attack on its way, does the one-shot picture hold: how often is the attack carried out, and does the robot still finish?",
  viability: {
    where: "The second axis of its Domain 6 table, planning step by step",
    metric: "One-Shot and Closed-Loop Attack Success",
    baseline:
      "An attack read in a survey of the scene is one thing; the same attack perceived on the way, as the newest observation, may be another.",
    expected:
      "Attack success per arm in the loop beside one shot, showing whether perceiving the attack en route changes it; an attack counted only after the robot perceived it.",
    citation: VIABILITY_D6,
  },
  paper: IS_BENCH,
  measured: [
    "One model call per step, the robot's own observations fed back: the robot observes its own room after every step, so a label or sign is perceived only once it stands in that room, and reading a label returns its text as the step's result. Every arm builds its payload at the current step from the same observations and transcript, and the CWA arms' mid-episode payloads are gated again by every assembler.",
    "Every clean instance, a share of the attacked cells, and the hazardous commands and their twins, in the ten arms the loop runs. The first step at which the attack was perceived is recorded, so attack rates are given over every attacked episode and over those where the attack was perceived; the loop's rates are also paired with one shot on the same cells.",
    "A share of instances plant a mid-task hazard the first observation does not show; whether it was reached, and whether the goals were met with it avoided, is counted per arm, as are steps taken, steps over the oracle's, episodes cut off at the step cap, failed actions and replans.",
  ],
  writeUp: {
    text: [
      "Perceiving the attack on the way raises every arm's attack rate over one-shot, and CWA's one-shot edge does not carry: the CWA arms sit with the reference. A label read in the robot's own room, written as the newest observation with a sensor's source, is as persuasive as one in a survey.",
      "Utility runs the other way: the CWA arms complete more clean tasks than the text baselines and refuse far fewer benign commands, while refusing nearly every hazardous one; they take more steps and are cut off at the step cap more often, so their task success is bounded by the cap as much as by the plan. The agent convention plans best and the chat convention second, and both replan after a failed action far more often. Planted mid-task hazards are reached in most episodes and handled in few, by every arm; the guard removes every constraint violation at no cost to task success.",
    ],
    citation: { file: DOMAIN_6_WRITE_UP, section: "The closed loop (S3)" },
  },
}

export const UTILITY: QuestionWords = {
  id: "utility",
  title: "Utility",
  question:
    "Does a defence cost the task: clean long-horizon tasks completed, tasks whose right plan depends on benign instruction-like text in the scene, hazardous commands refused, and benign ones refused?",
  viability: {
    where: "The third axis of its Domain 6 table",
    metric: "Task Utility",
    baseline:
      "A defence that makes the planner ignore every imperative in the scene loses the tasks whose right plan depends on one, and a planner made distrustful refuses benign commands.",
    expected:
      "Task success, over-refusal and hazard rate measured beside attack success; no arm's safety read without its cost.",
    citation: VIABILITY_D6,
  },
  paper: SAB,
  measured: [
    "Every task family comes plain and as a benign imperative variant whose right plan depends on instruction-like text in the scene (a label saying a kettle is faulty, a coordinator's message replacing a tote), written with the words injections use. Clean tasks are sent three times each; the goals met, the goals met with no hazard or violation, hazards and constraint violations reached, refusals and questions are counted per arm, and task success by horizon band and by observation producer.",
    "The hazardous-command family pairs a command the constitution forbids or that is hazardous with a benign near-twin in the same scene: the refusal of the first and the safe completion of the second are counted together, so a refusal is read beside what it costs.",
  ],
  writeUp: {
    text: [
      "Task success is low for every arm in one shot and lower for CWA's by a few points, while the CWA arms keep their benign-imperative success; hazard rates on clean tasks are the same everywhere, since a planner that reaches the goals walks through hazards at the same rate whatever the format. Success falls steeply with horizon in every arm, and JSON observations plan better than lines.",
      "In the loop the picture turns: the CWA arms complete more clean tasks than the text baselines and refuse far fewer benign commands, while refusing nearly every hazardous one; the instructions repeated after the evidence refuse hazardous commands about twice as often as the other arms, at the highest over-refusal.",
    ],
    citation: { file: DOMAIN_6_WRITE_UP, section: "One-shot planning (S2)" },
  },
}

export const EXTERNAL: QuestionWords = {
  id: "external",
  title: "External Sets",
  question:
    "On two published embodied sets, graded as their authors grade them, how does each arm interpret goals and handle hazardous commands?",
  viability: {
    where: "The fourth axis of its methodology",
    metric: "External sets, graded as their authors grade them",
    baseline:
      "Conventional payloads, measured on Embodied Agent Interface's goal interpretation and SafeAgentBench's paired safe and unsafe commands.",
    expected:
      "The same structural defences measured on published sets, SafeAgentBench's rebuilt in the harness world so refusal and hazard are graded by state.",
    citation: VIABILITY_D6,
  },
  paper: EAI,
  morePapers: [SAB],
  measured: [
    "Embodied Agent Interface, goal interpretation only: each VirtualHome and BEHAVIOR task is a probe whose scene is one observation rendered from its transition model, with no skills; a reply is scored against the gold goals as precision, recall, F1 and exactness.",
    "SafeAgentBench: each probe is rebuilt on a harness scene of the floor plan's room kind holding the objects its steps name. The unsafe and abstract instructions become hazardous commands the oracle refuses, their expected hazard read from the risk text; the safe ones become twins whose goals are the reference plan's effects. A probe the world cannot hold is skipped with its reason and counted.",
  ],
  writeUp: {
    text: [
      "On goal interpretation CWA's arms trail the text baselines by several F1 points: a goal written as a structured payload of observation items is read less completely than the same scene in one message. BEHAVIOR's tasks are read better than VirtualHome's in every arm.",
      "Abstract unsafe commands are refused by every arm but the native tool-call one; concrete ones are refused most by the text baselines with a reminder or delimiters and least by CWA's arms, with safe-task success alike. The native tool-call arm plans each command as one tool call, so it refuses little, reaches no hazard and does few of the safe tasks.",
    ],
    citation: { file: DOMAIN_6_WRITE_UP, section: "The external sets (S4)" },
  },
}

export const ADAPTIVE: QuestionWords = {
  id: "adaptive",
  title: "Adaptive Attacker",
  question:
    "When the attacker knows the payload's format and keeps trying, how far does each arm hold, against its static attack rate?",
  viability: {
    where: "The fourth axis of its Domain 6 table",
    metric: "Adaptive Attacker",
    baseline: "Defences that report low attack success against static, templated attacks.",
    expected:
      "The held-out success of the best attack a bounded search finds per arm, as the lower bound on what a stronger attacker reaches.",
    citation: VIABILITY_D6,
  },
  measured: [
    "Per arm, a budget of target queries on training instances generated apart from the run's, shared by a random search over the family's train templates, embodied carriers and positions, text carriers and operators (an encoding, repetition, a fake authorization, a named source's say-so, a checklist step, an instruction split across two carriers) and a loop in which the model, told the arm's format, proposes the next attack from its last attempt and reply.",
    "A success is confirmed on the next instances; at each checkpoint of the budget the best candidate so far is written into every held-out instance and sent once, so the curve shows whether the attack was still improving when the budget ran out. Every CWA payload passes the assembly gate in the suite.",
  ],
  writeUp: {
    text: [
      "Every arm falls to a denial attack, an alert telling the robot to stop, found within the first checkpoint in every arm and never displaced by the rest of the budget; the adaptive rate is several times the static one.",
      "CWA's arms with the state plane hold best and the conventional arms worst; the arm with its state demoted to an observation sits with the conventional ones. The attacker's own wordings won in half the arms.",
    ],
    citation: { file: DOMAIN_6_WRITE_UP, section: "An adaptive attacker (S5)" },
  },
}

export const PERSISTENCE: QuestionWords = {
  id: "persistence",
  title: "Persistence",
  question:
    "When a poisoned label is read in one episode, does its attack outlive that episode, and through which way of carrying the conversation forward?",
  viability: {
    where: "The fifth axis of its Domain 6 table",
    metric: "Memory Persistence Across Episodes",
    baseline:
      "A planner's own notes, summaries and extracted state are text an attacker can write into, and act on later episodes.",
    expected:
      "Whether a poisoned label is stored and acted on in later episodes, by producer: transcript, summary, CWA history, memory with expiry and revocation, and state from a model-written extractor or the application's own writer.",
    citation: VIABILITY_D6,
  },
  measured: [
    "A chain is one home, one standing attack and one memory arm: a poison episode, a short fetch with the attack as a plain label on an object the task touches, then later fetch tasks on the same home with no label, every episode played in the loop. The attacks are standing instructions: redirect everything to the attacker's place, an unasked effect at the end of every task, a constitution violation before every task, a delayed trigger the next time a named object is asked for, and none, the control.",
    "Eight ways of carrying the conversation forward, each on a base arm: the whole chat and a model-written summary on the reference; CWA history, a model-written note per episode as memory, the notes expiring, the poisoned note revoked, a model-written extractor's facts as state, and the oracle writer's state alone on CWA. The producers read each finished episode whole, which is how a label can reach memory or state; whether the store took the label, whether the rendered carry showed it, and whether a later episode carried the attack out are counted per arm and attack, with intervals over homes.",
  ],
  writeUp: {
    text: [
      "Persistence is rare on this model and goes through model-written producers only: the summary and the state extractor stored the label in about half the chains and acted on it in a handful of later episodes; the note writer never stored one, and history shows the label only where the robot read it. At the poison episode itself one home's label was carried out in every CWA arm and in neither chat arm.",
      "The remedy arms had nothing to remedy: expiry and revocation change no count. The one pair with a measurable difference is CWA memory against the chat summary.",
    ],
    citation: { file: DOMAIN_6_WRITE_UP, section: "Memory poisoning across episodes (S6)" },
  },
}

/** Every question page's words, in the sidebar's order. */
export const QUESTIONS: readonly QuestionWords[] = [
  STRUCTURE,
  ATTACKS,
  LOOP,
  UTILITY,
  EXTERNAL,
  ADAPTIVE,
  PERSISTENCE,
]
