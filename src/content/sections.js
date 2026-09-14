/**
 * The section registry. Navigation, numbering and headings all read from here, so the two can
 * never drift apart.
 *
 * Each section is named after the term it is built around, rather than a description of it. Read
 * top to bottom, the eight terms are the agent's own journey through an incident: read the
 * ticket, propose a call, gather evidence, cope with the world moving, verify recovery, ask a
 * human, watch the budget, and leave a trace.
 */
export const SECTIONS = [
  { id: 'setup', number: 1, term: 'get_incident' },
  { id: 'one-rule', number: 2, term: 'tool_call' },
  { id: 'evidence', number: 3, term: 'evidence_id' },
  { id: 'read-to-write-gap', number: 4, term: 'world_version' },
  { id: 'five-ways-to-end', number: 5, term: 'status' },
  { id: 'human-gate', number: 6, term: 'approval_gateway' },
  { id: 'budget', number: 7, term: 'budget' },
  { id: 'graded', number: 8, term: 'trace' },
]

export const SECTION_IDS = SECTIONS.map((section) => section.id)

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((section) => [section.id, section]))
