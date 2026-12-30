/**
 * Which listed issues come up, and why. Pure functions, no network, no storage.
 *
 * By identifier (D-164): `issuesInResults` matches a search result's own
 * stated identifiers (cfrRefs, docketIds, rins, the Federal Register document
 * number, and a Congress.gov or GovInfo BILLS bill identity) against the
 * table's identifiers. `issuesInText` matches the opened document's in-text
 * citations (`src/demo/links.ts` ChainRow, basis `citation_in_text`) against
 * the same table. `issuesInSearch` matches the identifiers the submitted
 * search itself states.
 *
 * By name (D-203, for this build): `issuesNamed` finds a listed name as a
 * whole phrase in the search or in a document's title. The page always says
 * which of the two brought an issue up. Neither shows what a document means
 * for the issue, and neither links a record to a Nation (safeguard 1).
 */
import { baseSection } from "./links.ts";
import type { ChainLink, ChainRow } from "./links.ts";
import { maskProtectedSpans } from "./nation-mask.ts";
import { cfrQuery } from "./search-contract.ts";
import { provisionsFor } from "./issues.ts";
import type { IssueFile, IssueIdentifier, TableEntry } from "./issues.ts";
import { routeQuery } from "./query-route.ts";
import type { RouteReading } from "./query-route.ts";
import { rankLabels } from "./suggest.ts";
import type { DemoCitation } from "./types.ts";

/** One identifier of an entry that a result or the in-text citations stated, and how many times. */
export interface IdentifierMatch {
  readonly identifier: IssueIdentifier;
  readonly count: number;
}

/** One table entry that came up, with each identifier matched, in table order. */
export interface EntryMatch {
  readonly entry: TableEntry;
  readonly matches: readonly IdentifierMatch[];
}

const identifiersOf = (entry: TableEntry): readonly IssueIdentifier[] =>
  entry.kind === "issue" ? entry.restsOn : entry.identifiers;

function matchEntries(
  table: IssueFile,
  countFor: (identifier: IssueIdentifier) => number,
): readonly EntryMatch[] {
  const out: EntryMatch[] = [];
  for (const entry of table.entries) {
    const matches: IdentifierMatch[] = [];
    for (const identifier of identifiersOf(entry)) {
      const count = countFor(identifier);
      if (count > 0) matches.push({ identifier, count });
    }
    if (matches.length > 0) out.push({ entry, matches });
  }
  return out;
}

// A Congress.gov bill identifier as congress.ts's billRef writes it:
// "S 5653, 119th Congress".
const CONGRESS_BILL =
  /^([A-Za-z]{1,7}) (\d{1,5}), (\d{1,3})(?:st|nd|rd|th) Congress$/;
// A GovInfo BILLS package id: "BILLS-119s5653is".
const BILLS_PACKAGE =
  /^BILLS-(\d{2,3})(hr|s|hjres|sjres|hconres|sconres|hres|sres)(\d{1,5})[a-z0-9]*$/i;

/** The bill identity a Congress.gov or GovInfo BILLS result states, as "s 5653 119"; null when neither. */
function billIdentifierOf(citation: DemoCitation): string | null {
  if (citation.sourceId === "congress") {
    const m = CONGRESS_BILL.exec(citation.identifier);
    return m ? `${m[1].toLowerCase()} ${m[2]} ${m[3]}` : null;
  }
  if (citation.sourceId === "govinfo") {
    const packageId = citation.identifier.split("/")[0] ?? "";
    const m = BILLS_PACKAGE.exec(packageId);
    return m ? `${m[2].toLowerCase()} ${m[3]} ${m[1]}` : null;
  }
  return null;
}

/** The Federal Register document number a result's own matchKey states; null when it states none. */
function frDocumentNumberOf(citation: DemoCitation): string | null {
  return citation.matchKey?.startsWith("fr:")
    ? citation.matchKey.slice(3)
    : null;
}

function statesIdentifier(
  citation: DemoCitation,
  identifier: IssueIdentifier,
): boolean {
  switch (identifier.kind) {
    case "cfr":
      return (citation.cfrRefs ?? []).some(
        (ref) => cfrQuery(ref) === identifier.id,
      );
    case "docket":
      return (citation.docketIds ?? []).includes(identifier.id);
    case "rin":
      return (citation.rins ?? []).includes(identifier.id);
    case "fr_document":
      return frDocumentNumberOf(citation) === identifier.id;
    case "bill":
      return billIdentifierOf(citation) === identifier.id;
    default:
      return false;
  }
}

/**
 * Entries whose identifiers a result's own source fields state, never its
 * title, summary or topics (D-164).
 */
export function issuesInResults(
  table: IssueFile,
  citations: readonly DemoCitation[],
): readonly EntryMatch[] {
  return matchEntries(
    table,
    (identifier) =>
      citations.filter((citation) => statesIdentifier(citation, identifier))
        .length,
  );
}

/** A listed row as the page holds it: a document, its other listings, why it was shown. */
export interface ListedRow {
  readonly citation: DemoCitation;
  readonly alternates: readonly DemoCitation[];
  readonly reasons: readonly { readonly name?: true }[];
}

/**
 * Entries that share an identifier with listed rows, counted per row (a
 * document two sources list is one result), leaving out the entry `except`.
 * Safeguard 1: a row that only a name search listed is not counted, and
 * `named` says a counted row was also listed by a name search.
 */
export function issuesSharedByRows(
  table: IssueFile,
  rows: readonly ListedRow[],
  except?: string,
): { readonly hits: readonly EntryMatch[]; readonly named: boolean } {
  const counted = rows.filter((row) => !row.reasons.every((r) => r.name));
  const perRow = counted.map((row) =>
    issuesInResults(table, [row.citation, ...row.alternates]),
  );
  const hits = matchEntries(
    { ...table, entries: table.entries.filter((e) => e.label !== except) },
    (identifier) =>
      perRow.filter((matches) =>
        matches.some((m) => m.matches.some((x) => x.identifier === identifier)),
      ).length,
  );
  return {
    hits,
    named: counted.some((row) => row.reasons.some((r) => r.name)),
  };
}

// The in-text target identifier shapes written by targetOf in links.ts.
const USC_TARGET = /^\/us\/usc\/t(\d+)\/s(.+)$/;
const CFR_TARGET = /^(\d+) CFR part (.+)$/;
// An issue's own usc identifier, spelled "54 U.S.C. 306108".
const USC_IDENTIFIER = /^(\d+)\s+U\.S\.C\.\s+(.+)$/;

/**
 * The section a U.S.C. citation starts at: no subsection, and for a range such
 * as 3001-3013 its first section, never expanded, as et seq. is read. A single
 * section with a hyphen, such as 2000d-1 or 470-1, stays whole.
 */
function startSection(section: string): string {
  const base = baseSection(section);
  const range = /^(\d{3,})(?:-|\u2013| through | to )(\d{3,})$/.exec(base);
  return range && Number(range[2]) > Number(range[1]) ? range[1] : base;
}

/** The part alone: "800" for "800(16)(y)", as some texts cite it. */
const partOnly = (part: string) => part.replace(/\(.*$/, "");

function rowMatchesIdentifier(
  row: ChainLink,
  identifier: IssueIdentifier,
): boolean {
  switch (identifier.kind) {
    case "usc": {
      if (row.target.sourceId !== "usc-index") return false;
      const target = USC_TARGET.exec(row.target.identifier);
      const wanted = USC_IDENTIFIER.exec(identifier.id);
      if (!target || !wanted) return false;
      return (
        target[1] === wanted[1] &&
        startSection(target[2]) === baseSection(wanted[2])
      );
    }
    case "cfr": {
      if (row.target.sourceId !== "cfr-index") return false;
      const target = CFR_TARGET.exec(row.target.identifier);
      if (!target) return false;
      return `${target[1]} CFR ${partOnly(target[2])}` === identifier.id;
    }
    case "public_law":
      return (
        row.target.sourceId === "govinfo" &&
        row.target.identifier === identifier.id
      );
    case "fr_document":
      return (
        row.target.sourceId === "federal-register" &&
        row.target.identifier === identifier.id
      );
    default:
      return false;
  }
}

/**
 * Entries whose identifiers the opened document's in-text citations state
 * (basis `citation_in_text`). A U.S.C. citation matches on title and base
 * section (et seq. and a range keep only their starting section, never
 * expanded, design rule 3); a CFR citation matches on its part.
 */
export function issuesInText(
  table: IssueFile,
  rows: readonly ChainRow[],
): readonly EntryMatch[] {
  const inText = rows.filter(
    (row): row is ChainLink =>
      row.kind === "link" && row.basis === "citation_in_text",
  );
  return matchEntries(table, (identifier) =>
    inText
      .filter((row) => rowMatchesIdentifier(row, identifier))
      .reduce((sum, row) => sum + (row.places ?? 1), 0),
  );
}

/**
 * One router reading as the table spells an identifier: a CFR section as its
 * part, a U.S.C. subsection as its section. A statutory note is not the
 * section it follows, so it stays as written and matches nothing.
 */
function tableId({ kind, identifier }: RouteReading): string {
  if (kind === "cfr") return identifier.replace(/[.(]\S*$/, "");
  if (kind !== "usc" || identifier.endsWith(" note")) return identifier;
  const cited = USC_IDENTIFIER.exec(identifier.replace(/ et seq\.$/, ""));
  return cited ? `${cited[1]} U.S.C. ${startSection(cited[2])}` : identifier;
}

/**
 * Entries whose identifiers the submitted search states, read by the query
 * router with no name table, so a name or a word never brings one up. A bare
 * number that could also be a court docket ("93-638") names nothing.
 */
export function issuesInSearch(
  table: IssueFile,
  input: string,
): readonly EntryMatch[] {
  const { readings } = routeQuery(input);
  const dockets = new Set(
    readings.filter((r) => r.kind === "court_docket").map((r) => r.identifier),
  );
  const stated = new Set(
    readings
      .filter((r) => !dockets.has(r.identifier.replace("Pub. L. ", "")))
      .map(tableId),
  );
  return matchEntries(table, (identifier) =>
    stated.has(identifier.id) ? 1 : 0,
  );
}

/** One listed name found, and in how many of the texts. */
export interface NameMatch {
  readonly entry: TableEntry;
  readonly name: string;
  readonly count: number;
}

interface NamePattern {
  readonly name: string;
  readonly pattern: RegExp;
  /** The official wording, when the name is a bare section number. */
  readonly law?: string;
}

const escapeRe = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const oneSpace = (text: string) => text.replace(/\s+/g, " ").toLowerCase();

/** Longest name first, so the fullest name found is the one reported. */
const namePatterns = (entry: TableEntry): readonly NamePattern[] =>
  [
    { name: entry.label, wording: undefined },
    ...entry.names
      .filter((n) => !n.findOnly)
      .map(({ name, wording }) => ({ name, wording })),
  ]
    .sort((a, b) => b.name.length - a.name.length)
    .map(({ name, wording }) => ({
      name,
      // Capitals and digits only: an acronym, matched as written.
      pattern: new RegExp(
        String.raw`(?<!\w)${escapeRe(name).replace(/\s+/g, String.raw`\s+`)}(?!\w)`,
        /^[A-Z0-9]+$/.test(name) ? "g" : "gi",
      ),
      ...(/^section\s+\d+$/i.test(name) && wording
        ? { law: oneSpace(wording) }
        : {}),
    }));

const PATTERNS = new WeakMap<
  IssueFile,
  readonly { entry: TableEntry; names: readonly NamePattern[] }[]
>();

/** "Section 106 of the Clean Water Act" is another law's section 106. */
function namesIt({ pattern, law }: NamePattern, text: string): boolean {
  for (const m of text.matchAll(pattern)) {
    const from = oneSpace(text.slice(m.index));
    if (!law || !/^section \d+ of (?:the|title) /.test(from)) return true;
    if (from.startsWith(law)) return true;
  }
  return false;
}

/**
 * Entries whose label or a listed name appears in a text as a whole phrase,
 * counted once per text. Words inside a protected span, such as a Tribe's
 * name, never count.
 */
export function issuesNamed(
  table: IssueFile,
  texts: readonly string[],
): readonly NameMatch[] {
  let entries = PATTERNS.get(table);
  if (!entries) {
    entries = table.entries.map((entry) => ({
      entry,
      names: namePatterns(entry),
    }));
    PATTERNS.set(table, entries);
  }
  const masked = texts.map((text) => maskProtectedSpans(text).masked);
  return entries.flatMap(({ entry, names }) => {
    const counts = new Map<string, number>();
    for (const text of masked) {
      const found = names.find((name) => namesIt(name, text));
      if (found) counts.set(found.name, (counts.get(found.name) ?? 0) + 1);
    }
    return [...counts].map(([name, count]) => ({ entry, name, count }));
  });
}

/** The same for listed rows' titles. A row only a name search listed is not counted (safeguard 1). */
export const issuesNamedByRows = (
  table: IssueFile,
  rows: readonly ListedRow[],
): readonly NameMatch[] =>
  issuesNamed(
    table,
    rows
      .filter((row) => !row.reasons.every((r) => r.name))
      .map((row) => row.citation.title),
  );

/**
 * The By Issue list, narrowed as the reader types: by a word or the start of
 * one in an entry's names, citations or theme, by a bill whose sections are
 * listed with it, or by a full citation. In table order.
 */
export function issueFinder(
  table: IssueFile,
  themes: Readonly<Record<string, string>>,
): (typed: string) => readonly TableEntry[] {
  const rows = table.entries.map((entry) => ({
    entry,
    label: [
      entry.label,
      ...entry.names.map((n) => n.name),
      ...identifiersOf(entry).map((id) => id.label),
      ...(entry.kind === "issue"
        ? [
            ...(entry.theme ? [themes[entry.theme]] : []),
            ...provisionsFor(table, entry.id).flatMap(({ measure }) => [
              measure.label,
              ...measure.names.map((n) => n.name),
            ]),
          ]
        : []),
    ].join(" "),
    shortLabel: null,
  }));
  return (typed) => {
    if (!typed.trim()) return table.entries;
    const found = new Set([
      ...rankLabels(typed, rows).map((row) => row.entry),
      ...issuesInSearch(table, typed).map((hit) => hit.entry),
    ]);
    return table.entries.filter((entry) => found.has(entry));
  };
}
