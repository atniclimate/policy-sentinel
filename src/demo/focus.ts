/**
 * Focus pages: one law or bill read beside other law, cases and guidance. The
 * content lives in config/focus.v1.json and is validated by
 * schemas/focus.schema.v1.json and tests/demo/focus-table.test.ts.
 *
 * A quote is the source's own words. A note says what a passage says or where
 * it sits. What it means is left as a question, so no row states a legal
 * conclusion (safeguard 2). A Nation is named only where the official title of
 * a case or treaty names it, and nothing links a record to one (safeguard 1).
 *
 * Erasable TypeScript, type-only imports, so Node can load it.
 */
import type { PlanSearch } from "./discovery.ts";

export interface FocusSource {
  readonly id: string;
  readonly kind:
    "act" | "bill" | "law" | "court" | "agency" | "analysis" | "statement";
  readonly label: string;
  readonly publisher: string;
  readonly url: string;
  /** YYYY-MM-DD */
  readonly readOn: string;
}

export interface FocusRow {
  /** A source id. */
  readonly source: string;
  /** The section, page or part, in plain words. */
  readonly where: string;
  /** Verbatim: one unbroken run of the source's words. */
  readonly quote?: string;
  /** Policy Sentinel's words. */
  readonly note?: string;
}

/** Searches the reader can run from a topic, under one label. */
export interface FocusSearchSet {
  readonly label: string;
  readonly searches: readonly PlanSearch[];
}

export interface FocusTopic {
  readonly id: string;
  readonly heading: string;
  readonly lead: string;
  readonly rows: readonly FocusRow[];
  readonly questions: readonly string[];
  /** Issue ids in config/issues.v1.json whose searches the topic offers. */
  readonly issues?: readonly string[];
  readonly searches?: readonly FocusSearchSet[];
}

export interface FocusDate {
  /** YYYY-MM-DD */
  readonly date: string;
  readonly text: string;
  readonly source: string;
  /** "counted": Policy Sentinel counted the days from enactment. */
  readonly basis: "stated" | "counted";
}

export interface Focus {
  /** Lower case and hyphens; the shared address carries it. */
  readonly id: string;
  /** The measure's id in config/issues.v1.json. */
  readonly measure: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly citation: string;
  readonly summary: string;
  /** YYYY-MM-DD */
  readonly readOn: string;
  readonly sources: readonly FocusSource[];
  readonly topics: readonly FocusTopic[];
  readonly dates: readonly FocusDate[];
  /** Source ids: analysis and statements, linked without quoting. */
  readonly reading: readonly string[];
}

export interface FocusFile {
  readonly $schema: string;
  readonly schemaVersion: "1.0.0";
  readonly artifactType: "focus";
  readonly focuses: readonly Focus[];
}

/**
 * The focus page a fragment such as "#focus=baaja" names, or null. Only an id
 * already in the file is accepted, so nothing a reader types is ever kept.
 */
export function focusFromHash(file: FocusFile, hash: string): Focus | null {
  const named = new URLSearchParams(hash.replace(/^#/, "")).get("focus");
  return file.focuses.find((focus) => focus.id === named) ?? null;
}

/** The address to share: this page and the focus id, with no other setting. */
export function focusUrl(href: string, focus: Focus): string {
  const url = new URL(href);
  url.search = "";
  url.hash = `#focus=${focus.id}`;
  return url.toString();
}
