import { render, type ComponentChildren } from "preact";
import type { RefObject } from "preact";
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import MANIFEST_JSON from "../docs/demo-data/manifest.json";
import { calendarRows } from "../src/demo/calendar";
import { SOURCE_LABELS } from "../src/demo/citations";
import { COPY, EXAMPLES, namesItsKind } from "../src/demo/copy";
import { courts as COURTS } from "../src/demo/copy/courts";
import { focus as FOCUS } from "../src/demo/copy/focus";
import { privacy } from "../src/demo/copy/privacy";
import { router as ROUTER } from "../src/demo/copy/router";
import { sourceModel } from "../src/demo/copy/sources";
import { caseRowText } from "../src/demo/courts";
import { findCitations } from "../src/demo/cite-patterns";
import { chain as CHAIN } from "../src/demo/copy/chain";
import { trackingState } from "../src/demo/document";
import type { BriefingCheck, DocEntry } from "../src/demo/document";
import type { GrantsDetailResponse } from "../src/demo/grants-authority";
import { focusFromHash, focusUrl } from "../src/demo/focus";
import type { Focus, FocusFile, FocusSearchSet } from "../src/demo/focus";
import { createIndexLoader, shardNotice } from "../src/demo/index-loader";
import { hasPersonalPattern } from "../src/demo/personal-guard";
import type {
  CfrAuthorityShard,
  IndexManifest,
  UscSourceCreditShard,
  VocabularyFile,
} from "../src/demo/index-types";
import {
  cfrPartLinks,
  cfrPartUrl,
  recordLinks,
  relatedRows,
  relatedTargetOf,
  targetOf,
  uscSectionLinks,
  uscSectionUrl,
} from "../src/demo/links";
import type { ChainLink, ChainRow } from "../src/demo/links";
import {
  availableModes,
  MODE_DEFAULTS,
  modeFromHash,
  modeUrl,
} from "../src/demo/mode";
import type { Mode, ModePanel } from "../src/demo/mode";
import type { RouteReading } from "../src/demo/query-route";
import { searchOutcomes, sourceRows } from "../src/demo/source-model";
import type { SourceRow } from "../src/demo/source-model";
import {
  addFollow,
  checkBatch,
  checkDates,
  FOLLOW_KEY,
  fitsFollowFile,
  followId,
  followItem,
  followLookups,
  importFollows,
  localDay,
  MAX_FOLLOWED,
  MAX_FOLLOW_FILE,
  removeFollow,
  restoreFollows,
  serializeFollows,
  settleCheck,
} from "../src/demo/follow";
import type {
  FollowAnswer,
  FollowCheck,
  Followed,
  FollowKind,
} from "../src/demo/follow";
import {
  appendPage,
  laneKeep,
  AUTO_REQUEST_BUDGET,
  buildPlan,
  failLane,
  isSeedRecord,
  isSuggested,
  LaneCache,
  laneId,
  laneOptions,
  lookupReady,
  listingCap,
  mergeLanes,
  NO_FEDERAL_SOURCE,
  readingSearch,
  recordPlan,
  replayLane,
  settleLane,
  startLane,
  startPlan,
  typedPlan,
  totalIsFloor,
  unresolvedEmpty,
} from "../src/demo/discovery";
import type {
  DiscoveryRow,
  Lane,
  LaneSearch,
  Narrow,
  Plan,
  PlanDates,
  Reason,
  Seed,
  SkipReason,
} from "../src/demo/discovery";
import {
  areaPlan,
  caseWords,
  courtLinks,
  draftPlan,
  FEDERAL_COURT_LINKS,
  NCAI_RETRIEVED,
  NCAI_TRACKER_URL,
  namesSponsor,
  ncaiAreas,
  ncaiSearches,
  NILL_TRIBAL_LAW_URL,
  NILL_BULLETINS_URL,
  STATE_RESEARCH_SOURCES,
} from "../src/demo/ncai-2026";
import type {
  NcaiArea,
  NcaiDraft,
  NcaiPlanSearch,
  NcaiSearch,
} from "../src/demo/ncai-2026";
import bundledFocus from "../config/focus.v1.json";
import bundledIssues from "../config/issues.v1.json";
import {
  entryById,
  FEW_SECTIONS,
  entryByLabel,
  entrySearches,
  issuesIn,
  provisionsFor,
} from "../src/demo/issues";
import type { IssueFile, Provision, TableEntry } from "../src/demo/issues";
import {
  issuesInSearch,
  issuesInText,
  issuesNamed,
  issuesNamedByRows,
  issuesSharedByRows,
} from "../src/demo/issue-match";
import { holdsTribeName } from "../src/demo/name-search";
import { maskProtectedSpans } from "../src/demo/nation-mask";
import NCAI_VAULT from "../src/demo/ncai-2026.vault.json";
import { NcaiVaultError, openNcaiDrafts } from "../src/demo/ncai-vault";
import {
  CONGRESS_REFERENCE,
  isCongressReference,
  logicalResultKey,
} from "../src/demo/merge";
import type {
  DemoCitation,
  DemoDocumentType,
  DemoIssue,
  DemoPolicyResponse,
  DemoSearchCursor,
  DemoSource,
} from "../src/demo/types";
import {
  ApiFailure,
  inTextGap,
  loadSources,
  policyId,
  readGrantsDetail,
  readPolicy,
  readRelated,
  search,
} from "./api";
import { AuthorityCitations } from "./app/AuthorityCitations";
import type { GrantsDetailState } from "./app/AuthorityCitations";
import { DocumentPane } from "./app/DocumentPane";
import type { DocumentPanel, Selected } from "./app/DocumentPane";
import { CitedIssues, ListedIssues } from "./app/IssueList";
import { IssuePicker } from "./app/IssuePicker";
import type { IssueItem } from "./app/IssueList";
import { LinkedRecordsPanel } from "./app/LinkedRecordsPanel";
import type {
  ChainExpansion,
  ChainIndexNotice,
} from "./app/LinkedRecordsPanel";
import { CaseRow } from "./app/CaseRow";
import { FocusView } from "./app/FocusView";
import type { FocusSearch } from "./app/FocusView";
import { ModeTabs } from "./app/ModeTabs";
import { bodyOf, Leader } from "./app/parts";
import { PrintView } from "./app/PrintView";
import { ResultsList, SourceSummary } from "./app/ResultsList";
import type { Found } from "./app/ResultsList";
import { SearchBox } from "./app/SearchBox";
import { SearchCombobox } from "./app/SearchCombobox";
import { SourceList, SourcesPanel } from "./app/SourcesPanel";
import {
  downloadCalendar,
  downloadFollows,
  downloadPdf,
  openPrint,
} from "./app/state/exports";
import SEAL from "./logos/atni-seal-on-dark.png";
import {
  ACTOR_FIELDS,
  attachPolicy,
  emptyReport,
  findCitedKey,
  foundByOf,
  keepStated,
  MAX_ACTOR_TEXT,
  MAX_CITATIONS,
  MAX_NOTE,
  missingActorFields,
  removeFromReport,
  reportEntries,
  restoreReport,
  serializeReport,
  STORAGE_KEY,
} from "../src/demo/report-state";
import type {
  DataActors,
  Mark,
  ReportState,
  RestoredReport,
} from "../src/demo/report-state";
import { keyOf } from "../src/demo/validation";
import {
  cfrQuery,
  dateRangeValue,
  REGULATIONS_V2_CONFIRMED,
  unifiedAgendaUrl,
} from "../src/demo/search-contract";

const VERSION = __APP_VERSION__;
const TSDF_URL =
  "https://atniclimate.github.io/TieredSovereignDataFramework/#overview";
const REPO_URL = "https://github.com/atniclimate/policy-sentinel";
const THEME_KEY = "ps-demo-theme";
/** From this width the search and results panes are always in view. */
const WIDE = "(min-width: 64rem)";
/** From this width all four panes are in view. */
const FULL = "(min-width: 100rem)";
const PANES = ["search", "results", "issues", "report"] as const;
type Pane = (typeof PANES)[number];
type Scope = "federal" | "state";
type Theme = "dark" | "light";

function param(name: string): string | null {
  try {
    return new URLSearchParams(window.location.search).get(name);
  } catch {
    return null;
  }
}
const EMBED = param("embed") === "1";

const isTheme = (value: unknown): value is Theme =>
  value === "dark" || value === "light";

/** Dark unless the address or this tab's earlier choice says otherwise. */
function startTheme(): Theme {
  const asked = param("theme");
  if (isTheme(asked)) return asked;
  try {
    const kept = window.sessionStorage.getItem(THEME_KEY);
    if (isTheme(kept)) return kept;
  } catch {
    /* use the default */
  }
  return "dark";
}

// Shown until the catalog answers: every source listed, none claimed available.
const FALLBACK_SOURCES: DemoSource[] = (
  [
    ["federal-register", "federal"],
    ["govinfo", "federal"],
    ["congress", "federal"],
    ["regulations", "federal"],
    ["grants", "federal"],
    ["washington", "state"],
    ["oregon", "state"],
    ["idaho", "state"],
  ] as const
).map(([id, level]) => ({
  id,
  label: SOURCE_LABELS[id],
  level,
  status: "unknown",
  note: COPY.notCheckedNote,
}));

/** The static index manifest bundled at demo:build; it says which files are current and which are unavailable. */
const MANIFEST = MANIFEST_JSON as unknown as IndexManifest;
/** No committee library is approved yet (N5), so that mode stays off. */
const COMMITTEE_LIBRARY = false;
/** The pane each mode panel lives in; the committee library has none yet. */
const PANEL_PANE: Readonly<Record<ModePanel, Pane | null>> = {
  document: "issues",
  cited: "report",
  following: "report",
  sources: "search",
  "issue-list": "search",
  "committee-library": null,
};

/** One loader per page, so each index file is fetched and checked once. */
const INDEX = createIndexLoader(MANIFEST);

/** An index hop's answer: the part's or section's rows, or the notice with its live link. */
interface HopResult {
  readonly rows: readonly ChainRow[];
  readonly notices: readonly ChainIndexNotice[];
  readonly sourceName: string;
  readonly liveUrl: string;
}

/**
 * One chain hop into the shipped index: a CFR part to its title file, a
 * U.S.C. section to its title file. A file the manifest does not list as
 * current, or that fails its digest, shows its notice and the live link,
 * never an empty list. Null for a target that is not an index entry.
 */
async function indexHop(
  target: ChainLink["target"],
): Promise<HopResult | null> {
  const cfr =
    target.sourceId === "cfr-index"
      ? /^(\d{1,2}) CFR part (\S+)$/.exec(target.identifier)
      : null;
  const usc =
    target.sourceId === "usc-index"
      ? /^\/us\/usc\/t(\d{1,2})\/s(\S+)$/.exec(target.identifier)
      : null;
  const m = cfr ?? usc;
  if (!m) return null;
  const title = Number(m[1]);
  const sourceName = CHAIN.indexSources[cfr ? "cfr-index" : "usc-index"];
  const liveUrl = cfr ? cfrPartUrl(title, m[2]) : uscSectionUrl(title, m[2]);
  const result = await INDEX.load<CfrAuthorityShard | UscSourceCreditShard>(
    `${cfr ? "cfr" : "usc"}/title-${title}.json`,
  );
  let notice = shardNotice(result);
  if (notice === null && "data" in result) {
    try {
      const rows = cfr
        ? cfrPartLinks(
            result.data as CfrAuthorityShard,
            m[2],
            result.file,
            new Date(),
          )
        : uscSectionLinks(
            result.data as UscSourceCreditShard,
            target.identifier,
            result.file,
            new Date(),
          );
      if (rows) return { rows, notices: [], sourceName, liveUrl };
      notice = CHAIN.notInIndex;
    } catch {
      // A file that passed its digest but not its shape is still unavailable.
      notice = CHAIN.indexUnavailable;
    }
  }
  return {
    rows: [],
    notices: [{ text: notice ?? CHAIN.indexUnavailable, sourceName, liveUrl }],
    sourceName,
    liveUrl,
  };
}

/** The mode and a listed focus id are the only fields read from the fragment; search words never are (N3). */
function startMode(): Mode {
  try {
    return modeFromHash(new URL(window.location.href).hash, COMMITTEE_LIBRARY);
  } catch {
    return "research";
  }
}

/** The focus page the address names, if the bundled file lists it. */
function startFocus(): Focus | null {
  try {
    return focusFromHash(FOCUSES, new URL(window.location.href).hash);
  } catch {
    return null;
  }
}

/** Vocabulary files the manifest lists as current, each read once and checked against its digest. */
async function loadVocabulary(): Promise<VocabularyFile[]> {
  const paths = MANIFEST.files
    .filter(
      (file) =>
        file.kind === "vocabulary" &&
        (file.status === "current" ||
          file.status === "retained_after_failed_refresh"),
    )
    .map((file) => file.path);
  if (!paths.length) return [];
  const read = await Promise.all(
    paths.map((path) => INDEX.load<VocabularyFile>(path)),
  );
  return read.flatMap((result) =>
    "data" in result &&
    result.data?.artifactType === "vocabulary" &&
    Array.isArray(result.data.entries)
      ? [result.data]
      : [],
  );
}

const NCAI_GROUPS = [
  "policy",
  "legislation",
  "bill",
  "case",
  "sponsor",
] as const;

/** Status words for Find related; the reader typed no words to change. */
const RELATED_WORDS = { ...COPY, ...COPY.related };

/** Status words for an issue or bill: a draft's, except where those name a draft. */
const EXAMPLE_WORDS = { ...COPY.ncai, ...COPY.example };

/** The reviewed issue table (config/issues.v1.json), bundled with the page. */
const ISSUES = bundledIssues as unknown as IssueFile;
const ISSUE_ENTRIES = ISSUES.entries.filter((e) => e.kind === "issue");
const BILL_ENTRIES = ISSUES.entries.filter((e) => e.kind === "measure");

/** The hand-written focus pages (config/focus.v1.json), bundled with the page. */
const FOCUSES = bundledFocus as unknown as FocusFile;

/** A bill's acronym where the table lists one, else its label. */
const shortName = (entry: TableEntry) =>
  entry.names.find(({ name }) => /^[A-Z0-9]+$/.test(name))?.name ?? entry.label;

/** The identifiers an entry rests on (an issue) or is numbered by (a bill). */
const entryIdentifiers = (entry: TableEntry) =>
  entry.kind === "issue" ? entry.restsOn : entry.identifiers;

/** Why a provision is listed with its issue, in the reader's words (D-165). */
const provisionBasis = (provision: Provision, entry: TableEntry | undefined) =>
  provision.basis === "cites"
    ? COPY.example.cites(
        (provision.cites ?? [])
          .map(
            (id) =>
              (entry?.kind === "issue" &&
                entry.restsOn.find((r) => r.id === id)?.label) ||
              id,
          )
          .join(", "),
        provision.readOn,
      )
    : COPY.example.listed(provision.reviewedOn, provision.readOn);

const SKIP_TEXT: Readonly<Record<SkipReason, string>> = {
  none_checked: COPY.laneNoneChecked,
  source_off: COPY.laneSourceOff,
  congress_reference: COPY.congressSkipped,
  congress_dates: COPY.congressDatesSkipped,
  govinfo_dates: COPY.govinfoDatesSkipped,
  grants_dates: COPY.grantsDatesSkipped,
  narrow_no_words: COPY.laneNarrowNoWords,
  budget: COPY.laneBudget(AUTO_REQUEST_BUDGET),
};

/** One lane's next state, applied to the latest results when it settles. */
type Settle = (item: LaneSearch) => LaneSearch;

/** A lane the reader asked for: the automatic request budget no longer holds it back. */
const asked = (lane: Lane): Lane =>
  lane.skip === "budget" ? { ...lane, skip: undefined } : lane;

/** Only a missing exact reference is a definite answer; anything else is an outage. */
function missingReference(sourceId: string, error: unknown): boolean {
  if (!(error instanceof ApiFailure)) return false;
  // A court lookup with no package, or a U.S. Reports volume past GovInfo's, is answered, not down.
  if (sourceId === "govinfo-courts")
    return (
      (error.code === "not_found" && error.httpStatus === 404) ||
      error.code === "not_resolvable"
    );
  return (
    (sourceId === "congress" || sourceId === "washington") &&
    error.code === "not_found" &&
    error.httpStatus === 404
  );
}

function sourceOutcome(item: LaneSearch): string {
  if (item.state === "loading") return COPY.sourceLoading;
  if (item.state === "not_searched") return COPY.skipped;
  if (item.state === "unavailable") return COPY.sourceFailed;
  if (item.state === "empty")
    return unresolvedEmpty(item) ? COPY.zeroLoaded : COPY.sourceNothing;
  return COPY.resultsCount(
    item.listings.length,
    item.response?.total ?? null,
    totalIsFloor(item),
  );
}

function foundMessage(found: Found): string {
  const { searches } = found;
  // A draft also asks sources the reader did not check, and lists bills and opinions.
  const draft = isSuggested(found.plan.seed);
  const words =
    found.plan.seed.kind === "draft"
      ? COPY.ncai
      : found.plan.seed.kind === "example"
        ? EXAMPLE_WORDS
        : found.plan.seed.kind === "record"
          ? RELATED_WORDS
          : COPY;
  if (searches.some((item) => item.state === "loading")) return words.searching;
  const failures = searches.filter((item) => item.state === "unavailable");
  if (found.rows.length) {
    const listed = draft
      ? COPY.ncai.listed(found.rows.length)
      : COPY.resultsListed(
          found.rows.length,
          found.rows.filter((row) => row.citation.sourceId === "grants").length,
        );
    return failures.length ? `${listed} ${words.someFailed}` : listed;
  }
  const sent = searches.filter((item) => item.state !== "not_searched");
  if (failures.length === sent.length && failures.length) {
    return failures.every((item) => item.reason === failures[0].reason)
      ? failures[0].reason!
      : words.allFailed;
  }
  if (failures.length) return words.partialNoResults;
  if (searches.some(unresolvedEmpty)) return words.continuationNoResults;
  if (searches.some((item) => item.state === "empty")) return words.noResults;
  return COPY.noneSearched;
}

/** A committee area as the menu and the select name it. */
const areaName = (area: NcaiArea) =>
  area.label === area.committee
    ? area.label
    : `${area.committee}: ${area.label}`;

/**
 * A search holding one of these drafts' listed sponsors is a name search in
 * effect, as a case caption often is, so it is worded apart (safeguard 1).
 */
const withNames = (plan: Plan, from: readonly NcaiDraft[]): Plan => ({
  ...plan,
  lanes: plan.lanes.map((lane) =>
    from.some((each) => namesSponsor(each, lane.query))
      ? { ...lane, name: true as const }
      : lane,
  ),
});

function loadSaved(): RestoredReport {
  try {
    return restoreReport(window.sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return { report: emptyReport(), notice: COPY.storageUnavailable };
  }
}

/** The followed list is kept between visits; storage that throws leaves it in memory only. */
function loadFollows(): { list: readonly Followed[]; notice: string } {
  try {
    const { list, restored } = restoreFollows(
      window.localStorage.getItem(FOLLOW_KEY),
    );
    return {
      list,
      notice:
        restored === "failed"
          ? COPY.follow.restoreFailed
          : restored === "partial"
            ? COPY.follow.restorePartial
            : "",
    };
  } catch {
    return { list: [], notice: COPY.follow.storageUnavailable };
  }
}

function failureText(error: unknown): string {
  if (error instanceof ApiFailure) {
    if (error.kind === "service") return COPY.serviceDown;
    if (error.kind === "limited") return COPY.rateLimited;
    return error.message;
  }
  return COPY.serviceDown;
}

export function App() {
  const saved = useMemo(loadSaved, []);
  const [sources, setSources] = useState<DemoSource[]>(FALLBACK_SOURCES);
  const [scope, setScope] = useState<Scope>("federal");
  const [checked, setChecked] = useState<readonly string[]>([
    "federal-register",
  ]);
  const [stateId, setStateId] = useState("washington");
  const [query, setQuery] = useState("");
  /**
   * The reading chosen in the suggestions; it holds while the box keeps its
   * identifier. A ref, because choosing may submit before the next render.
   */
  const chosen = useRef<RouteReading | null>(null);
  /** A chosen reading this demo only links to, with the official site to open. */
  const [linkOut, setLinkOut] = useState<{
    label: string;
    url: string;
  } | null>(null);
  const [vocabulary, setVocabulary] = useState<readonly VocabularyFile[]>([]);
  const [mode, setMode] = useState<Mode>(startMode);
  /** Entry ids chosen in By Issue, latest first: held in memory only, never stored or put in the address. */
  const [chosenIssues, setChosenIssues] = useState<readonly string[]>([]);
  /** The focus page last opened. It stays named above the results of a search run from it. */
  const [focus, setFocus] = useState<Focus | null>(startFocus);
  const [focusShown, setFocusShown] = useState(focus !== null);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [dateError, setDateError] = useState("");
  const [docType, setDocType] = useState<DemoDocumentType | "">("");
  const [tribalEligibility, setTribalEligibility] = useState(false);
  /** D-186, D-188: the Federal Register field the typed search narrows to; federal scope only. */
  const [narrowing, setNarrowing] = useState<Narrow | null>(null);
  /** The citation a chosen reading names when it sends no search, so there is no plan to hold it. */
  const [stated, setStated] = useState<string | null>(null);
  /** The row Find related started from, so Results can name it. */
  const [record, setRecord] = useState<DemoCitation | null>(null);
  const [found, setFound] = useState<Found | null>(null);
  const foundRef = useRef<Found | null>(null);
  const [message, setMessage] = useState("");
  const busy = Boolean(
    found?.searches.some((item) => item.state === "loading"),
  );
  const [selected, setSelected] = useState<Selected | null>(null);
  // The opened record's chain hop, expansion and Grants.gov read, each tagged
  // with the record key it belongs to, so another record never shows them.
  const [hop, setHop] = useState<(HopResult & { key: string }) | null>(null);
  const hopSequence = useRef(0);
  const [expansion, setExpansion] = useState<{
    key: string;
    value: ChainExpansion;
  } | null>(null);
  const [grantsDetail, setGrantsDetail] = useState<{
    key: string;
    value: GrantsDetailState;
  } | null>(null);
  /** Grants.gov records read this session, by record key, for the exports. Memory only. */
  const grantsRead = useRef(new Map<string, GrantsDetailResponse>());
  const [report, setReport] = useState<ReportState>(saved.report);
  const reportRef = useRef(report);
  const reportChanged = useRef(false);
  const { cited, marks, actors } = report;
  const [storageMessage, setStorageMessage] = useState("");
  const [citationMessage, setCitationMessage] = useState("");
  const [sourceMessage, setSourceMessage] = useState<string>(
    COPY.checkingSources,
  );
  const [sourceBusy, setSourceBusy] = useState(true);
  const [queryError, setQueryError] = useState("");
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [exportBusy, setExportBusy] = useState(false);
  const exporting = useRef(false);
  const [exportMessage, setExportMessage] = useState("");
  const savedFollows = useMemo(loadFollows, []);
  const [follows, setFollows] = useState(savedFollows.list);
  const followsRef = useRef(follows);
  const memoryOnlyFollows = useRef(false);
  const waitingFollows = useRef<string[]>([]);
  /** Check for new outcomes, by item id. Memory only. */
  const [checks, setChecks] = useState<Record<string, FollowCheck>>({});
  const checking = useRef(false);
  const [followMessage, setFollowMessage] = useState("");
  const [followStorage, setFollowStorage] = useState("");
  const importRef = useRef<HTMLInputElement>(null);
  /** True once an export or print was refused for missing data actor entries. */
  const [actorsAsked, setActorsAsked] = useState(false);
  const [pane, setPane] = useState<Pane>(focus ? "results" : "search");
  const [wide, setWide] = useState(
    () => window.matchMedia?.(WIDE).matches ?? false,
  );
  const [theme, setTheme] = useState<Theme>(startTheme);
  // The NCAI drafts exist only after the shared password opens the vault; kept in memory, never stored.
  const [drafts, setDrafts] = useState<readonly NcaiDraft[] | null>(null);
  const areas = useMemo(() => (drafts ? ncaiAreas(drafts) : []), [drafts]);
  const [draft, setDraft] = useState<NcaiDraft | null>(null);
  const [areaKey, setAreaKey] = useState("");
  const [password, setPassword] = useState("");
  const [gateError, setGateError] = useState("");
  const [gateBusy, setGateBusy] = useState(false);
  const ncaiMenu = useRef<HTMLDetailsElement>(null);
  const gateRef = useRef<HTMLDialogElement>(null);
  const gateSession = useRef(0);
  const gateOpener = useRef<HTMLButtonElement>(null);
  const aboutRef = useRef<HTMLDialogElement>(null);
  const aboutOpener = useRef<HTMLButtonElement>(null);
  const notesRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLElement>(null);
  const detailRef = useRef<HTMLElement>(null);
  const searchRequest = useRef<{
    sequence: number;
    controller?: AbortController;
    signature?: string;
  }>({ sequence: 0 });
  /** Lane ids with a further page loading. */
  const pageRequests = useRef(new Set<string>());
  // Memory only: gone on reload and never written to browser storage.
  const laneCache = useRef(new LaneCache());
  /** Lane answers waiting for the rest of their Results section to answer. */
  const heldAnswers = useRef(new Map<string, Settle>());
  const detailSequence = useRef(0);
  const selectedKey = useRef<string | null>(null);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;
  const revisions = useRef(new Map<string, number>());
  const policyRequests = useRef(
    new Map<
      string,
      { controller: AbortController; promise: Promise<DemoPolicyResponse> }
    >(),
  );
  const sourceRequest = useRef<AbortController | null>(null);
  const mounted = useRef(true);

  function updateReport(update: (current: ReportState) => ReportState) {
    const next = update(reportRef.current);
    reportRef.current = next;
    reportChanged.current = true;
    setReport(next);
  }

  async function updateFollows(
    update: (current: readonly Followed[]) => readonly Followed[],
  ) {
    // Every tab reads and changes the shared list under the same origin lock.
    // If storage or locking is unavailable, keep this tab's edits in memory.
    const apply = (shared: boolean) => {
      if (!mounted.current) return;
      shared = shared && !memoryOnlyFollows.current;
      let current = followsRef.current;
      if (shared) {
        try {
          current = restoreFollows(
            window.localStorage.getItem(FOLLOW_KEY),
          ).list;
        } catch {
          shared = false;
        }
      }
      const next = update(current);
      if (shared && next !== current) {
        try {
          window.localStorage.setItem(FOLLOW_KEY, serializeFollows(next));
        } catch {
          shared = false;
        }
      }
      if (!shared) {
        memoryOnlyFollows.current = true;
        setFollowStorage(COPY.follow.storageSaveFailed);
      }
      followsRef.current = next;
      setFollows(next);
    };
    if (!memoryOnlyFollows.current && navigator.locks) {
      await navigator.locks
        .request(FOLLOW_KEY, () => apply(true))
        .catch(() => apply(false));
    } else apply(false);
  }

  async function refreshSources(moveFocus = false) {
    sourceRequest.current?.abort();
    const controller = new AbortController();
    sourceRequest.current = controller;
    setSourceBusy(true);
    setSourceMessage(COPY.checkingSources);
    try {
      const catalog = await loadSources(controller.signal);
      if (sourceRequest.current !== controller || !mounted.current) return;
      setSources(catalog);
      const listed = catalog.filter((item) => item.level === "state");
      setStateId((current) =>
        listed.some((item) => item.id === current)
          ? current
          : (listed[0]?.id ?? current),
      );
      setSourceMessage(COPY.sourcesChecked);
      if (moveFocus)
        requestAnimationFrame(() => {
          if (mounted.current) document.getElementById("q")?.focus();
        });
    } catch {
      if (sourceRequest.current !== controller || !mounted.current) return;
      setSources(FALLBACK_SOURCES);
      setSourceMessage(COPY.sourcesFailed);
    } finally {
      if (sourceRequest.current === controller && mounted.current)
        setSourceBusy(false);
    }
  }

  useEffect(() => {
    mounted.current = true;
    document.documentElement.classList.toggle("embed", EMBED);
    void refreshSources();
    // Once, never per keystroke; with no vocabulary file the box offers readings and aliases only.
    void loadVocabulary().then(
      (files) => {
        if (mounted.current && files.length) setVocabulary(files);
      },
      () => undefined,
    );
    let focused: HTMLElement | null = null;
    const beforePrint = () => {
      focused =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
    };
    const afterPrint = () => {
      if (focused?.isConnected) focused.focus();
    };
    window.addEventListener("beforeprint", beforePrint);
    window.addEventListener("afterprint", afterPrint);
    const media = window.matchMedia?.(WIDE);
    const full = window.matchMedia?.(FULL);
    // A narrower layout hides panes. The one being typed in stays in front, and
    // focus is put back if the change of layout dropped it.
    const layoutNow = () => `${media?.matches} ${full?.matches}`;
    let layout = layoutNow();
    const keepPane = (at: EventTarget | null) => {
      if (!(at instanceof HTMLElement)) return;
      const holder = PANES.find((id) => at.closest(`.pane-${id}`));
      // Search and Results stay in view down to the single-pane layout.
      const stays = holder === "search" || holder === "results";
      if (!holder || (media?.matches && stays)) return;
      setWide(Boolean(media?.matches));
      setPane(holder);
      requestAnimationFrame(() => {
        if (at.isConnected && document.activeElement === document.body)
          at.focus();
      });
    };
    const onMedia = (event: { matches: boolean }) => {
      layout = layoutNow();
      setWide(Boolean(media?.matches));
      if (!event.matches) keepPane(document.activeElement);
    };
    // Chrome takes focus from a pane the new layout hides before it reports the
    // media change, so the pane is also caught as focus leaves it.
    const onFocusOut = (event: FocusEvent) => {
      if (!event.relatedTarget && layout !== layoutNow())
        keepPane(event.target);
    };
    media?.addEventListener("change", onMedia);
    full?.addEventListener("change", onMedia);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      mounted.current = false;
      sourceRequest.current?.abort();
      searchRequest.current.controller?.abort();
      for (const request of policyRequests.current.values())
        request.controller.abort();
      window.removeEventListener("beforeprint", beforePrint);
      window.removeEventListener("afterprint", afterPrint);
      media?.removeEventListener("change", onMedia);
      full?.removeEventListener("change", onMedia);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  // Not on first render: a saved list that could not be restored is not overwritten until the person changes it.
  useEffect(() => {
    if (!reportChanged.current) return;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, serializeReport(report));
      setStorageMessage("");
    } catch {
      setStorageMessage(COPY.storageSaveFailed);
    }
  }, [report]);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (
        memoryOnlyFollows.current ||
        (event.key !== FOLLOW_KEY && event.key !== null)
      )
        return;
      const saved = loadFollows();
      setFollowStorage(saved.notice);
      if (saved.notice === COPY.follow.storageUnavailable) return;
      followsRef.current = saved.list;
      setFollows(saved.list);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // A focus link opened in a page already on screen changes only the fragment.
  useEffect(() => {
    const onHash = () => {
      const named = startFocus();
      if (!named) return;
      setFocus(named);
      setFocusShown(true);
      setPane("results");
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const labelOf = (id: string) =>
    id === NO_FEDERAL_SOURCE
      ? COPY.scopeFederal
      : (sources.find((item) => item.id === id)?.label ??
        SOURCE_LABELS[id] ??
        id);
  const federal = sources.filter((item) => item.level === "federal");
  const states = sources.filter((item) => item.level === "state");
  const chosenState = states.find((item) => item.id === stateId);
  const federalTargets = federal
    .filter((item) => item.status === "live" && checked.includes(item.id))
    .map((item) => item.id);
  const targets =
    scope === "federal"
      ? federalTargets
      : chosenState?.status === "live"
        ? [chosenState.id]
        : [];
  const usable = targets.length > 0;
  const unchecked = sources.every((item) => item.status === "unknown");
  // Why the Search button is off: no federal source is checked, or the chosen
  // state is not available and its catalog note under the select says why.
  const noneChecked =
    scope === "federal" && !usable && !sourceBusy && !unchecked;
  // Asking for a search anyway says the reason as an alert. The alert then
  // stands in for the plain note, so the reason is on the page once.
  const blockedNote = noneChecked && queryError !== COPY.noSourceChecked;
  const blockedBy = usable
    ? undefined
    : scope === "state"
      ? "state-note"
      : blockedNote
        ? "q-blocked"
        : noneChecked
          ? "q-error"
          : undefined;
  const blockedReason =
    (scope === "state"
      ? chosenState?.note
      : noneChecked
        ? COPY.noSourceChecked
        : sourceBusy || unchecked
          ? sourceMessage
          : "") || COPY.searchOff;
  const help =
    scope === "state"
      ? stateId === "washington"
        ? COPY.searchHelpWashington
        : COPY.searchHelpState
      : federalTargets.length === 1 && federalTargets[0] === "congress"
        ? COPY.searchHelpCongress
        : federalTargets.includes("congress")
          ? `${COPY.searchHelpFederal} ${COPY.searchHelpCongressToo}`
          : COPY.searchHelpFederal;
  // At this width the third column holds Issues unless Report was asked for.
  const front: Pane =
    wide && (pane === "search" || pane === "results") ? "issues" : pane;
  const paneTab = wide ? 0 : -1;
  /** The narrowing a plan's Federal Register lane carries (D-186), or null. */
  const planNarrow = (plan: Plan): Narrow | null =>
    plan.lanes.find((lane) => lane.narrow)?.narrow ?? null;
  /** Same field and vocabulary entry; the label follows the id, so it is not compared. */
  const sameNarrow = (a: Narrow | null, b: Narrow | null) =>
    a?.field === b?.field && a?.id === b?.id;
  const samePendingSearch =
    busy &&
    found?.plan.seed.kind === "typed" &&
    found.plan.seed.query === query.trim() &&
    found.plan.dateFrom === (scope === "federal" ? dateFrom || null : null) &&
    found.plan.dateTo === (scope === "federal" ? dateTo || null : null) &&
    (found.plan.documentType ?? null) ===
      (scope === "federal" ? docType || null : null) &&
    (found.plan.eligibility ?? null) ===
      (scope === "federal" && tribalEligibility ? "tribal" : null) &&
    sameNarrow(planNarrow(found.plan), scope === "federal" ? narrowing : null);
  /** The type filter goes with every federal plan; the state form has none. */
  const documentType = docType || null;
  /** The Grants.gov eligibility filter goes with every federal plan, like the type filter. */
  const eligibility = tribalEligibility ? ("tribal" as const) : null;
  const planSources = {
    federal: federalTargets,
    live: sources
      .filter((item) => item.status === "live")
      .map((item) => item.id),
  };
  /** The opened record's Cited and Linked Records, then a Grants.gov opportunity's authority citations. */
  const documentPanels: readonly DocumentPanel[] = [
    {
      id: "cited-issues",
      lead: true,
      // Only the opened document's own citations (D-164) and title (D-203),
      // never a hopped record's. Text not read, or a saved copy that kept no citations, has
      // nothing to compare, so the block is left out rather than saying none.
      render: (view) =>
        view.policy?.chain ? (
          <CitedIssues
            hits={issuesInText(ISSUES, view.policy.chain)}
            named={issuesNamed(ISSUES, [view.citation.title])}
            // A note with no notice says rows were cut or withheld (validation.ts).
            partly={view.policy.chain.some(
              (row) => row.kind === "note" && row.notice === null,
            )}
            body={listedEntry}
          />
        ) : null,
    },
    {
      id: "chain",
      render: (view) => {
        const key = selectedKey.current;
        const related = relatedTargetOf(view.citation);
        const held = expansion?.key === key ? expansion.value : null;
        const hopped = hop?.key === key ? hop : null;
        return (
          <LinkedRecordsPanel
            rows={[
              ...recordLinks(view.citation, planSources),
              ...(view.policy?.chain ?? []),
              ...(hopped?.rows ?? []),
            ]}
            notices={hopped?.notices ?? []}
            inTextGap={inTextGap(view.citation.sourceId, view.policy)}
            statedNotKept={!!(key && report.cited[key]?.statedNotKept)}
            expansions={
              related
                ? [
                    held?.id === related.id
                      ? held
                      : { id: related.id, state: "idle" },
                  ]
                : []
            }
            onExpand={() => void expandRelated()}
            onHop={(target) => void openHop(target)}
          />
        );
      },
    },
    {
      id: "authority-citations",
      render: (view) =>
        view.citation.sourceId === "grants" ? (
          <AuthorityCitations
            citation={view.citation}
            detail={
              grantsDetail?.key === selectedKey.current
                ? grantsDetail.value
                : { state: "loading" }
            }
          />
        ) : null,
    },
  ];

  /**
   * The cited entries as every export carries them: each with the chain rows
   * the page holds for it (no call at export time) and, for Grants.gov, the
   * opportunity record read this session.
   */
  function exportEntries(current: ReportState): DocEntry[] {
    const held = Object.entries(current.cited);
    return reportEntries(current).map((entry, index) => {
      const [key, saved] = held[index];
      const grants = grantsRead.current.get(key);
      return {
        ...entry,
        chain: [
          ...recordLinks(entry.citation, planSources),
          ...(saved.policy?.chain ?? []),
        ],
        inTextGap: inTextGap(entry.citation.sourceId, saved.policy),
        ...(grants && { grants }),
      };
    });
  }

  /** The Briefing's followed items, each with this session's Check for new result. */
  const briefingChecks = (): BriefingCheck[] =>
    followsRef.current.map((item) => ({
      item,
      ...(checks[item.id] && { check: checks[item.id] }),
    }));

  /** The Sources panel model: the catalog, the bundled index manifest and this search's outcomes. */
  const rows = useMemo(
    () =>
      sourceRows({
        sources,
        manifest: MANIFEST,
        now: new Date(),
        outcomes: found ? searchOutcomes(found.searches) : {},
      }),
    [sources, found],
  );
  /** What the search and its loaded results share with the table; not redone on each keystroke. */
  const compared = useMemo(() => {
    const from = found?.plan.seed;
    const typed = from?.kind === "typed" ? from.query : stated;
    const listed = found?.rows ?? [];
    return {
      typed,
      inSearch: typed ? issuesInSearch(ISSUES, typed) : [],
      nameInSearch: typed ? issuesNamed(ISSUES, [typed]) : [],
      shared: issuesSharedByRows(ISSUES, listed),
      titled: issuesNamedByRows(ISSUES, listed),
    };
  }, [found, stated]);
  /** Where search words go, naming the official services the catalog has enabled. */
  const wordsSent = privacy.searchWordsSent(
    sources.filter((item) => item.status === "live").map((item) => item.label),
  );

  /** A mode opens its panels and changes the address fragment; it never searches or filters. */
  function changeMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    try {
      window.history.replaceState(
        null,
        "",
        modeUrl(window.location.href, next),
      );
    } catch {
      /* the mode still holds for this page view */
    }
    const opens = MODE_DEFAULTS[next].panels
      .map((panel) => PANEL_PANE[panel])
      .find((each) => each !== null);
    if (opens) setPane(opens);
  }

  /** A source, then the collection searched within it, if any. */
  const where = (lane: Pick<Lane, "sourceId" | "collection">) =>
    COPY.laneWhere(labelOf(lane.sourceId), lane.collection);
  /** Names one lane apart from the others in a draft's plan. */
  const laneName = (lane: Lane) => `${where(lane)}: ${lane.terms}`;

  function clearSelection() {
    detailSequence.current += 1;
    selectedKey.current = null;
    setSelected(null);
    if (detailRef.current) detailRef.current.scrollTop = 0;
  }

  /** A change of scope or sources drops the pending search and its results. */
  function resetSearch() {
    searchRequest.current.controller?.abort();
    searchRequest.current.signature = undefined;
    pageRequests.current.clear();
    heldAnswers.current.clear();
    foundRef.current = null;
    searchRequest.current.sequence += 1;
    setFound(null);
    setStated(null);
    setMessage("");
    setLinkOut(null);
    setQueryError("");
    setDateError("");
    clearSelection();
  }

  function changeScope(next: Scope) {
    if (next === scope) return;
    resetSearch();
    setScope(next);
  }

  function toggleSource(id: string, on: boolean) {
    resetSearch();
    setChecked((current) =>
      on ? [...current, id] : current.filter((item) => item !== id),
    );
  }

  /** `say` gives the status; searches added to open results name themselves. */
  function publishFound(value: Found, say = foundMessage) {
    foundRef.current = value;
    setFound(value);
    setMessage(say(value));
  }

  /** Puts the reader at the top of Results after the pane's whole content changes. */
  function topOfResults() {
    setPane("results");
    requestAnimationFrame(() => {
      if (!mounted.current || !resultsRef.current) return;
      resultsRef.current.scrollTop = 0;
      resultsRef.current.focus();
    });
  }

  function setAddress(next: string) {
    try {
      window.history.replaceState(null, "", next);
    } catch {
      /* the view still holds for this page view */
    }
  }

  /** Opens a focus page. It shows bundled text and sends nothing. */
  function openFocus(next: Focus) {
    setFocus(next);
    setFocusShown(true);
    setAddress(`#focus=${next.id}`);
    topOfResults();
  }

  function closeFocus() {
    setFocus(null);
    setFocusShown(false);
    setAddress(modeUrl(window.location.href, mode));
    topOfResults();
  }

  /** Results in front, unless the report is; on a wide layout Issues stays beside it. */
  const showResults = () =>
    setPane((current) => (current === "report" ? current : "results"));

  /** The third column's list of issues, with any open document closed. */
  function showIssueList() {
    clearSelection();
    openIssuesPane();
  }

  /** Chosen in By Issue: shown at the top of the third column, over any open document. */
  function chooseIssue(entry: TableEntry, on: boolean) {
    setChosenIssues((current) => {
      const others = current.filter((id) => id !== entry.id);
      return on ? [entry.id, ...others] : others;
    });
    if (on) clearSelection();
  }

  /** Which bill sections are listed with an issue: "BAAJA sections 2301, 2302". */
  const sectionsNote = (entry: TableEntry) => {
    if (entry.kind !== "issue") return "";
    const listed = provisionsFor(ISSUES, entry.id);
    const sections = [...new Set(listed.map(({ measure }) => measure))]
      .map((measure) => {
        const numbers = listed
          .filter((item) => item.measure === measure)
          .map((item) => item.provision.section);
        return COPY.picker.sections(
          shortName(measure),
          numbers.length,
          numbers.length > FEW_SECTIONS ? "" : numbers.join(", "),
        );
      })
      .join("; ");
    const draft = entry.reviewerRole === "pending" ? COPY.example.draft : "";
    return [draft, sections].filter(Boolean).join(". ");
  };

  /** Issues in front with focus; a document already open keeps the reader's place. */
  function openIssuesPane() {
    const stay = selectedKey.current !== null;
    setPane("issues");
    requestAnimationFrame(() => {
      if (!mounted.current) return;
      if (stay) detailRef.current?.focus();
      else topOfIssues();
    });
  }

  /** Focus alone scrolls neither the column nor, on a narrow layout, the page. */
  function topOfIssues() {
    if (!detailRef.current) return;
    detailRef.current.scrollTop = 0;
    detailRef.current.focus();
    const heading = document.getElementById("detail-h");
    if (!wide && typeof heading?.scrollIntoView === "function")
      heading.scrollIntoView({ block: "start" });
  }

  /** Brings Results forward; on a narrow layout it also takes focus. */
  function bringResults(sequence: number) {
    showResults();
    if (!wide)
      requestAnimationFrame(() => {
        if (!mounted.current || sequence !== searchRequest.current.sequence)
          return;
        resultsRef.current?.focus();
        // Focus leaves a pane already partly on screen where it is, so a reader
        // scrolled down the earlier results would land mid-list.
        const heading = document.getElementById("results-h");
        if (typeof heading?.scrollIntoView === "function")
          heading.scrollIntoView({ block: "start" });
      });
  }

  /** Lane names follow the source alone when the plan is one search. */
  const outcomeName = (plan: Plan, lane: Lane) =>
    isSuggested(plan.seed)
      ? laneName(lane)
      : plan.seed.kind === "record"
        ? lane.label
        : labelOf(lane.sourceId);

  /**
   * Sends each loading lane, or for a draft replays its kept answer without a
   * request. A Results section takes its answers once all its loading lanes
   * have answered, merged in plan order and interleaved by rank as one search's
   * sources are, so a slow section holds back no other and a lower-precedence
   * listing is never shown before the record that takes its place. Rows
   * already shown keep their order. Answers for a replaced plan are dropped.
   */
  async function sendLanes(
    plan: Plan,
    started: readonly LaneSearch[],
    sequence: number,
    signal?: AbortSignal,
    say = foundMessage,
  ) {
    // Only re-choosing a draft or a record is spared its requests; pressing
    // Search again always asks the source, so a repeated search never shows an
    // old answer. The plan itself keys the cache, so its type filter does too.
    const cache =
      isSuggested(plan.seed) || plan.seed.kind === "record"
        ? laneCache.current
        : null;
    const answer = async (lane: Lane): Promise<Settle> => {
      const kept = cache?.get(lane, plan);
      const keep = laneKeep(lane);
      if (kept) return (current) => replayLane(current, kept, keep);
      try {
        const response = await search(
          lane.sourceId,
          lane.query,
          1,
          signal,
          laneOptions(plan, lane),
        );
        cache?.set(lane, plan, response);
        return (current) => settleLane(current, response, keep);
      } catch (error) {
        const reason = failureText(error);
        const missing = missingReference(lane.sourceId, error);
        // An outage is not an answer: it is not kept, so asking again sends again.
        if (missing) cache?.set(lane, plan, { ok: false, missing: reason });
        return (current) => failLane(current, reason, missing);
      }
    };
    await Promise.all(
      started
        .filter((item) => item.state === "loading")
        .map(async (item) => {
          const lane = plan.lanes.find((each) => each.id === item.laneId)!;
          const settle = await answer(lane);
          if (!mounted.current || sequence !== searchRequest.current.sequence)
            return;
          const held = heldAnswers.current;
          held.set(lane.id, settle);
          const latest = foundRef.current!;
          const section = new Set(
            latest.plan.lanes
              .filter((each) => each.group === lane.group)
              .map((each) => each.id),
          );
          const waiting = (each: LaneSearch) =>
            section.has(each.laneId) && each.state === "loading";
          if (
            latest.searches.some(
              (each) => waiting(each) && !held.has(each.laneId),
            )
          )
            return;
          const searches = latest.searches.map((each) => {
            const ready = held.get(each.laneId);
            if (!ready || !waiting(each)) return each;
            held.delete(each.laneId);
            return ready(each);
          });
          publishFound(
            {
              ...latest,
              searches,
              rows: mergeLanes(latest.plan, searches, latest.rows).rows,
            },
            say,
          );
        }),
    );
  }

  /**
   * Starts a plan: its automatic lanes, plus any the reader asked for. A newer
   * plan aborts this one and its late answers are dropped.
   */
  function runPlan(plan: Plan, also: readonly Lane[] = []) {
    const [only] = plan.lanes;
    if (
      !isSuggested(plan.seed) &&
      plan.lanes.length === 1 &&
      only.sourceId === "congress" &&
      !isCongressReference(only.query)
    ) {
      setQueryError(COPY.congressQueryError);
      document.getElementById("q")?.focus();
      return;
    }
    setFocusShown(false);
    const signature = JSON.stringify([
      plan.seed,
      plan.lanes.map((lane) => lane.id),
      plan.dateFrom,
      plan.dateTo,
      plan.documentType ?? null,
      plan.eligibility ?? null,
      also.map((lane) => lane.id),
      planNarrow(plan),
    ]);
    if (
      searchRequest.current.signature === signature &&
      foundRef.current?.searches.some((item) => item.state === "loading")
    )
      return;
    searchRequest.current.controller?.abort();
    const sequence = searchRequest.current.sequence + 1;
    const controller = new AbortController();
    searchRequest.current = { sequence, controller, signature };
    pageRequests.current.clear();
    heldAnswers.current.clear();
    const auto = startPlan(plan);
    const extra = new Map(
      also.map((lane) => [lane.id, startLane(asked(lane))]),
    );
    const searches = [
      ...auto.map((item) => extra.get(item.laneId) ?? item),
      ...[...extra.values()].filter(
        (item) => !auto.some((each) => each.laneId === item.laneId),
      ),
    ];
    publishFound({ plan, searches, rows: [] });
    setLinkOut(null);
    setQueryError("");
    setDateError("");
    // A citation notice speaks of the last list action; a new search retires it.
    setCitationMessage("");
    clearSelection();
    bringResults(sequence);
    void sendLanes(plan, searches, sequence, controller.signal);
  }

  /**
   * Runs lanes inside the current plan: a further search from the draft's
   * panel, or one the request budget held back. A lane already answered is
   * left alone; an unavailable one is asked again.
   */
  async function addLanes(lanes: readonly Lane[]) {
    const current = foundRef.current;
    if (!current) return;
    const sequence = searchRequest.current.sequence;
    const before = new Map(current.searches.map((item) => [item.laneId, item]));
    const started = lanes
      .map((lane) => startLane(asked(lane)))
      .filter((item) => {
        const was = before.get(item.laneId);
        return (
          !was ||
          (item.state === "loading" &&
            (was.state === "not_searched" || was.state === "unavailable"))
        );
      });
    if (started.length === 0) return;
    const ids = new Set(started.map((item) => item.laneId));
    const added = lanes.filter((lane) => ids.has(lane.id));
    const names = added.map((lane) => outcomeName(current.plan, lane));
    // The reader asked for these alone, so the status names them and their
    // outcome, then the whole count, as Load more does for its page.
    const say = (found: Found) => {
      const mine = added.map((lane) =>
        found.searches.find((item) => item.laneId === lane.id)!,
      );
      if (mine.some((item) => item.state === "loading"))
        return COPY.laneSearching(
          names
            .filter((_, index) => mine[index].state === "loading")
            .join("; "),
        );
      return [
        ...mine.map((item, index) =>
          item.state === "unavailable"
            ? COPY.sourceFailure(names[index], item.reason ?? "")
            : `${COPY.sourceAnswer(names[index], sourceOutcome(item))}.`,
        ),
        foundMessage(found),
      ].join(" ");
    };
    publishFound(
      {
        ...current,
        searches: [
          ...current.searches.filter((item) => !ids.has(item.laneId)),
          ...started,
        ],
      },
      say,
    );
    await sendLanes(
      current.plan,
      started,
      sequence,
      searchRequest.current.controller?.signal,
      say,
    );
  }

  async function loadMore(id: string) {
    const current = foundRef.current;
    const lane = current?.plan.lanes.find((each) => each.id === id);
    const lanePage = current?.searches.find((each) => each.laneId === id);
    if (
      !current ||
      !lane ||
      !lanePage ||
      pageRequests.current.has(id) ||
      lanePage.response?.continuation.kind !== "more"
    )
      return;
    const continuation: DemoSearchCursor = lanePage.response.continuation.next;
    const name = outcomeName(current.plan, lane);
    const sequence = searchRequest.current.sequence;
    const ownsView = () =>
      mounted.current && sequence === searchRequest.current.sequence;
    const change = (from: Found, settle: Settle) =>
      from.searches.map((each) => (each.laneId === id ? settle(each) : each));
    pageRequests.current.add(id);
    publishFound({
      ...current,
      searches: change(current, (each) => ({
        ...each,
        loadingMore: true,
        pagingStarted: true,
        pageError: undefined,
      })),
    });
    setMessage(COPY.loadingMore(name));
    try {
      const response = await search(
        lane.sourceId,
        lane.query,
        continuation.page,
        searchRequest.current.controller?.signal,
        laneOptions(current.plan, lane, continuation),
      );
      if (!ownsView()) return;
      const latest = foundRef.current!;
      const paged = appendPage(
        latest.searches.find((each) => each.laneId === id)!,
        response,
        continuation,
        laneKeep(lane),
      );
      const searches = change(latest, () => paged.search);
      publishFound({
        ...latest,
        searches,
        rows: mergeLanes(latest.plan, searches, latest.rows).rows,
      });
      setMessage(COPY.pageLoaded(name, paged.added.length));
    } catch (error) {
      if (!ownsView()) return;
      const latest = foundRef.current!;
      const reason = failureText(error);
      publishFound({
        ...latest,
        searches: change(latest, (each) => ({
          ...each,
          loadingMore: false,
          pageError: reason,
        })),
      });
      setMessage(COPY.pageFailed(name));
    } finally {
      if (ownsView()) pageRequests.current.delete(id);
    }
  }

  /**
   * A U.S.C. section or a law name, read from the shipped index through the
   * same hop as the chain. The answer is the file's notice with the live link.
   */
  async function openIndexHop(reading: RouteReading) {
    resetSearch();
    setStated(reading.identifier);
    const sequence = searchRequest.current.sequence;
    const cite = findCitations(reading.label).find(
      (c) => c.kind === "usc" || c.kind === "cfr",
    );
    const answer = cite ? await indexHop(targetOf(cite).target) : null;
    if (!mounted.current || sequence !== searchRequest.current.sequence) return;
    if (!answer) {
      setMessage(`${reading.label}: ${sourceModel.indexMissing}`);
      setLinkOut(null);
    } else {
      // shortcut: rows found from the search box are counted, not listed;
      // they list in an opened record's chain. Upgrade with an index results family.
      const notice = answer.notices[0]?.text;
      setMessage(
        notice
          ? `${reading.label}: ${notice}. ${sourceModel.indexMissing}`
          : `${reading.label}: ${CHAIN.hopRows(answer.rows.length)}.`,
      );
      setLinkOut({
        label: CHAIN.liveLink(answer.sourceName),
        url: answer.liveUrl,
      });
    }
    bringResults(sequence);
  }

  /**
   * A chosen law name (D-178): its official name searched as words on the
   * federal sources, with the link to the U.S. Code section the Popular Names
   * table points to. The name is searched as printed; nothing is filtered by it.
   */
  async function runLawName(reading: RouteReading, dates: PlanDates) {
    runPlan(
      buildPlan(
        { kind: "typed", query: reading.identifier, reading: reading.label },
        [
          {
            group: "policy",
            source: "federal",
            query: reading.identifier,
            auto: true,
            // A law named for a Tribe is searched by that name (D-189).
            ...(holdsTribeName(reading.identifier) && { name: true as const }),
          },
        ],
        planSources,
        dates,
      ),
    );
    const sequence = searchRequest.current.sequence;
    const cite = findCitations(reading.label).find((c) => c.kind === "usc");
    const answer = cite ? await indexHop(targetOf(cite).target) : null;
    if (
      answer &&
      mounted.current &&
      sequence === searchRequest.current.sequence
    )
      setLinkOut({
        label: CHAIN.liveLink(answer.sourceName),
        url: answer.liveUrl,
      });
  }

  /** A chain hop pressed in the opened record: its rows or notice join that record's chain. */
  async function openHop(target: ChainLink["target"]) {
    const key = selectedKey.current;
    const sequence = ++hopSequence.current;
    setHop(null);
    const answer = await indexHop(target);
    if (
      answer &&
      key &&
      mounted.current &&
      selectedKey.current === key &&
      hopSequence.current === sequence
    )
      setHop({ key, ...answer });
  }

  /** One Worker call per press for the opened record's related records. */
  async function expandRelated() {
    const view = selectedRef.current;
    const key = selectedKey.current;
    const target = view && relatedTargetOf(view.citation);
    if (!view || !key || !target) return;
    if (expansion?.key === key && expansion.value.state === "loading") return;
    setExpansion({ key, value: { id: target.id, state: "loading" } });
    try {
      const answer = await readRelated(target.request);
      if (!mounted.current || selectedKey.current !== key) return;
      const rows = relatedRows(answer, view.citation);
      setExpansion({ key, value: { id: target.id, state: "done", rows } });
    } catch {
      if (mounted.current && selectedKey.current === key)
        setExpansion({ key, value: { id: target.id, state: "error" } });
    }
  }

  /** The opened Grants.gov row's opportunity record, read once per record and kept for the exports. */
  async function readGrants(citation: DemoCitation, key: string) {
    const held = grantsRead.current.get(key);
    if (held) {
      setGrantsDetail({ key, value: { state: "ready", detail: held } });
      return;
    }
    const id = /\/(\d{1,12})$/.exec(citation.officialUrl)?.[1];
    if (!id) {
      setGrantsDetail({ key, value: { state: "error" } });
      return;
    }
    setGrantsDetail({ key, value: { state: "loading" } });
    try {
      const detail = await readGrantsDetail(id);
      grantsRead.current.set(key, detail);
      if (mounted.current && selectedKey.current === key)
        setGrantsDetail({ key, value: { state: "ready", detail } });
    } catch {
      if (mounted.current && selectedKey.current === key)
        setGrantsDetail({ key, value: { state: "error" } });
    }
  }

  /** States the outcome of a chosen reading that sends no search. */
  function sayReading(
    text: string,
    link: { label: string; url: string } | null,
    identifier: string | null = null,
  ) {
    resetSearch();
    setStated(identifier);
    setMessage(text);
    setLinkOut(link);
    bringResults(searchRequest.current.sequence);
  }

  /**
   * A reading chosen in the suggestions: its one lookup in the source that
   * holds that identifier, the official site it links to, or why it has
   * neither. Its jurisdiction or court picks that one source and nothing else.
   */
  function runReading(reading: RouteReading, dates: PlanDates) {
    if (reading.kind === "issue") {
      const entry = entryByLabel(ISSUES, reading.identifier);
      if (entry && issueReady(entry)) return tryIssue(entry);
      return sayReading(`${reading.label}: ${COPY.example.off}`, null);
    }
    if (reading.kind === "law_name") return void runLawName(reading, dates);
    if (reading.action === "static_index") return void openIndexHop(reading);
    if (reading.action === "link_out") {
      const state = { WA: "washington", OR: "oregon", ID: "idaho" }[
        reading.jurisdiction as "WA" | "OR" | "ID"
      ];
      return sayReading(
        `${reading.label}: ${ROUTER.linkOutNote}.`,
        (state && COPY.stateHandoffs[state]) || null,
        reading.identifier,
      );
    }
    const search = readingSearch(reading);
    if (!search)
      return sayReading(
        reading.kind === "court_docket" && reading.action === "live_lookup"
          ? COURTS.courtNotCovered
          : `${reading.label}: ${ROUTER.notCoveredNote}.`,
        null,
        reading.identifier,
      );
    // Only the Federal Register takes the date range and the type filter
    // here; an executive order lookup takes neither (T1.2, D-177).
    const register =
      search.source === "federal-register" &&
      search.lookup !== "executive_order";
    runPlan(
      buildPlan(
        { kind: "typed", query: reading.identifier, reading: reading.label },
        [search],
        planSources,
        {
          dateFrom: register ? dates.dateFrom : null,
          dateTo: register ? dates.dateTo : null,
          documentType: register ? (dates.documentType ?? null) : null,
        },
      ),
    );
  }

  function onSubmit(event: Event) {
    event.preventDefault();
    const reading =
      chosen.current?.identifier === query.trim() ? chosen.current : null;
    // A chosen reading names its own source, checked or not, as Find related does.
    if (!usable && !reading) {
      setQueryError(blockedReason);
      document.getElementById("q")?.focus();
      return;
    }
    // D-186: a narrowing set on the federal scope allows no words typed, so
    // the Federal Register lists that field's documents, newest first.
    const narrowed = scope === "federal" && narrowing;
    const typedLength = query.trim().length;
    if (
      (typedLength === 0 && !narrowed) ||
      typedLength === 1 ||
      typedLength > 200
    ) {
      setQueryError(COPY.queryLength);
      document.getElementById("q")?.focus();
      return;
    }
    let dates: PlanDates = { dateFrom: null, dateTo: null };
    if (scope === "federal") {
      try {
        dates = {
          ...dateRangeValue(dateFrom || null, dateTo || null),
          documentType,
          eligibility,
          ...(narrowing && { narrow: narrowing }),
        };
      } catch {
        setDateError(COPY.dateRangeError);
        document.getElementById("date-from")?.focus();
        return;
      }
    }
    if (reading) return runReading(reading, dates);
    runPlan(
      typedPlan(
        query.trim(),
        scope === "federal" ? "federal" : stateId,
        planSources,
        dates,
      ),
    );
  }

  /** A state example switches to that state; a federal one runs on the checked sources. */
  function exampleTargets(sid: string): readonly string[] {
    const state = states.find((item) => item.id === sid);
    if (!state) return federalTargets;
    return state.status === "live" ? [sid] : [];
  }

  function tryExample(sid: string, q: string) {
    if (exampleTargets(sid).length === 0) return;
    // The scope may change even when the search below is refused.
    resetSearch();
    const state = states.some((item) => item.id === sid);
    setScope(state ? "state" : "federal");
    if (state) setStateId(sid);
    setQuery(q);
    setDateFrom("");
    setDateTo("");
    runPlan(
      typedPlan(q, state ? sid : "federal", planSources, {
        dateFrom: null,
        dateTo: null,
        documentType: state ? null : documentType,
        eligibility: state ? null : eligibility,
      }),
    );
  }

  /** An issue's or bill's plan: its own sources, no dates and no type filter, so it runs the same for everyone. */
  const issuePlan = (entry: TableEntry): Plan =>
    buildPlan(
      { kind: "example", label: entry.label },
      entrySearches(ISSUES, entry),
      planSources,
      { dateFrom: null, dateTo: null, documentType: null, eligibility: null },
    );
  const issueReady = (entry: TableEntry) =>
    issuePlan(entry).lanes.some((lane) => !lane.skip);

  function tryIssue(entry: TableEntry) {
    if (!issueReady(entry)) return;
    // The entry's searches are federal; setScope alone keeps the plan below.
    setScope("federal");
    runPlan(issuePlan(entry));
  }

  /** A focus topic's own searches, run like an issue's: same sources and no dates for everyone. */
  const focusPlan = (set: FocusSearchSet): Plan =>
    buildPlan(
      { kind: "example", label: set.label },
      set.searches,
      planSources,
      { dateFrom: null, dateTo: null, documentType: null, eligibility: null },
    );

  /** The searches a topic offers: its own, then those of the issues it names. */
  const focusSearches = (from: Focus, topicId: string): FocusSearch[] => {
    const topic = from.topics.find((item) => item.id === topicId);
    const own = (topic?.searches ?? []).map((set) => {
      const plan = focusPlan(set);
      return {
        label: set.label,
        ready: plan.lanes.some((lane) => !lane.skip),
        run: () => {
          setScope("federal");
          runPlan(plan);
        },
      };
    });
    const issues = (topic?.issues ?? []).flatMap((id) => {
      const entry = entryById(ISSUES, id);
      return entry
        ? [
            {
              label: `${COPY.example.searchIssue}: ${entry.label}${
                entry.reviewerRole === "pending"
                  ? ` (${COPY.example.draft})`
                  : ""
              }`,
              ready: issueReady(entry),
              run: () => tryIssue(entry),
            },
          ]
        : [];
    });
    return [...own, ...issues];
  };

  /** The whole law's search: its entry in the issue table. */
  const lawSearch = (from: Focus): FocusSearch | null => {
    const entry = entryById(ISSUES, from.measure);
    return entry
      ? {
          label: FOCUS.searchLaw(from.shortTitle),
          ready: issueReady(entry),
          run: () => tryIssue(entry),
        }
      : null;
  };

  /** An NCAI search runs on the checked federal sources, or on its one source if live. */
  function presetTargets(source: NcaiSearch["source"]): readonly string[] {
    if (source === "federal") return federalTargets;
    return federal.some((item) => item.id === source && item.status === "live")
      ? [source]
      : [];
  }

  /** A committee area's search runs alone, like a typed one, and names its area. */
  function tryArea(area: NcaiArea, preset: NcaiPlanSearch) {
    if (presetTargets(preset.source).length === 0) return;
    resetSearch();
    setScope("federal");
    setQuery(preset.query);
    setDateFrom("");
    setDateTo("");
    // Pressed by the reader, yet a search holding a sponsor is still worded apart.
    runPlan(
      withNames(
        buildPlan(
          { kind: "area", label: areaName(area) },
          [{ ...preset, auto: true }],
          planSources,
          { dateFrom: null, dateTo: null, documentType, eligibility },
        ),
        area.drafts,
      ),
    );
  }

  // A draft's searches take no date range, as before; the type filter applies.
  function planForDraft(from: NcaiDraft): Plan {
    return withNames(
      buildPlan({ kind: "draft", id: from.id }, draftPlan(from), planSources, {
        dateFrom: null,
        dateTo: null,
        documentType,
        eligibility,
      }),
      [from],
    );
  }

  /**
   * Find related: the exact identifiers the row's own source stated, each
   * looked up in that source only, with the submitted dates and the type filter.
   */
  function findRelated(citation: DemoCitation) {
    const dates = foundRef.current?.plan;
    setRecord(citation);
    runPlan(
      recordPlan(citation, planSources, {
        dateFrom: dates?.dateFrom ?? null,
        dateTo: dates?.dateTo ?? null,
        documentType,
      }),
    );
    // The pressed button leaves with the earlier rows; Results keeps focus.
    requestAnimationFrame(() => {
      if (mounted.current) resultsRef.current?.focus();
    });
  }

  /** Brings one lane's outcome into view and gives it focus, on any layout. */
  function revealLane(plan: Plan, lane: Lane) {
    showResults();
    requestAnimationFrame(() => {
      const row = document.getElementById(`lane-${plan.lanes.indexOf(lane)}`);
      if (typeof row?.scrollIntoView === "function")
        // Centered, so the fixed footer never covers the row.
        row.scrollIntoView({ block: "center" });
      row?.focus();
    });
  }

  /**
   * A search from a draft's panel. In that draft's plan it is added as a lane,
   * so earlier rows stay; otherwise the draft's plan starts with it. A lane
   * that already answered, or is still searching, is not sent again: its
   * outcome is brought into view. An unavailable one is asked again.
   */
  function runDraftSearch(from: NcaiDraft, preset: NcaiSearch) {
    const ids = presetTargets(preset.source).map((sourceId) =>
      laneId(sourceId, preset.query),
    );
    const lanesOf = (plan: Plan) =>
      plan.lanes.filter((lane) => ids.includes(lane.id));
    const current = foundRef.current;
    if (
      current?.plan.seed.kind !== "draft" ||
      current.plan.seed.id !== from.id ||
      lanesOf(current.plan).length === 0
    ) {
      const plan = planForDraft(from);
      runPlan(plan, lanesOf(plan));
      return;
    }
    const inPlan = lanesOf(current.plan);
    const was = (lane: Lane) =>
      current.searches.find((item) => item.laneId === lane.id);
    // A lane not yet in Results is added even when it cannot be sent, so its
    // outcome line says why it was not searched.
    const send = inPlan.filter((lane) => {
      const item = was(lane);
      return (
        !item ||
        (startLane(asked(lane)).state === "loading" &&
          (item.state === "not_searched" || item.state === "unavailable"))
      );
    });
    if (send.length > 0) {
      bringResults(searchRequest.current.sequence);
      void addLanes(send);
      return;
    }
    const name = (lane: Lane) => outcomeName(current.plan, lane);
    // A lane its source cannot take never ran, so it is not "already in Results".
    const skipped = inPlan.filter(
      (lane) => was(lane)!.state === "not_searched",
    );
    const ran = inPlan.filter((lane) => !skipped.includes(lane));
    setMessage(
      [
        ...(ran.length
          ? [
              (ran.some((lane) => was(lane)!.state === "loading")
                ? COPY.stillSearching
                : COPY.alreadyInResults)(ran.map(name).join("; ")),
            ]
          : []),
        ...skipped.map(
          (lane) => `${COPY.sourceAnswer(name(lane), COPY.skipped)}.`,
        ),
      ].join(" "),
    );
    revealLane(current.plan, inPlan[0]);
  }

  function openDraft(next: NcaiDraft) {
    setDraft(next);
    if (ncaiMenu.current) ncaiMenu.current.open = false;
    setPane("search");
    // A draft's searches are federal; setScope alone keeps the plan below.
    setScope("federal");
    // D-109, widened 2026-10-19: choosing a draft runs its automatic policy,
    // legislation and court searches. With none that can run, the previous
    // draft's results are cleared, not kept.
    const plan = planForDraft(next);
    const auto = plan.lanes.filter((lane) => lane.auto);
    if (auto.some((lane) => !lane.skip)) runPlan(plan);
    else {
      resetSearch();
      setMessage(auto.length ? COPY.ncai.autoOff : COPY.ncai.autoNone);
    }
    // Re-picking the open draft changes no state, so the effect below won't run.
    if (next === draft)
      requestAnimationFrame(() => document.getElementById("ncai-h")?.focus());
  }

  // After render, so the heading of a newly chosen draft exists to take focus.
  useEffect(() => {
    if (draft) document.getElementById("ncai-h")?.focus();
  }, [draft]);

  // The open menu covers the page: close it when a click or focus lands outside.
  useEffect(() => {
    const onOutside = (event: Event) => {
      const menu = ncaiMenu.current;
      if (
        menu?.open &&
        event.target instanceof Node &&
        !menu.contains(event.target)
      )
        menu.open = false;
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, []);

  function openGate() {
    const dialog = gateRef.current;
    if (!dialog || dialog.hasAttribute("open")) return;
    gateSession.current++;
    setGateBusy(false);
    setGateError("");
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    document.getElementById("gate-password")?.focus();
  }

  function closeGate() {
    const dialog = gateRef.current;
    setPassword("");
    if (!dialog?.hasAttribute("open")) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  async function unlock(event: Event) {
    event.preventDefault();
    if (gateBusy) return;
    if (!password.trim()) {
      setGateError(COPY.ncai.gateEmpty);
      document.getElementById("gate-password")?.focus();
      return;
    }
    const session = gateSession.current;
    const stillOpen = () =>
      session === gateSession.current && gateRef.current?.open;
    setGateBusy(true);
    setGateError("");
    try {
      const opened = await openNcaiDrafts(NCAI_VAULT, password);
      if (!stillOpen()) return;
      setDrafts(opened);
      closeGate();
    } catch (error) {
      if (!stillOpen()) return;
      setGateError(
        error instanceof NcaiVaultError && error.code === "wrong_password"
          ? COPY.ncai.gateWrong
          : COPY.ncai.gateBroken,
      );
      document.getElementById("gate-password")?.focus();
    } finally {
      if (session === gateSession.current) setGateBusy(false);
    }
  }

  // Once unlocked, the menu replaces the NCAI button: open it and give it focus.
  useEffect(() => {
    if (!drafts || !ncaiMenu.current) return;
    ncaiMenu.current.open = true;
    ncaiMenu.current.querySelector("summary")?.focus();
  }, [drafts]);

  function requestPolicy(citation: DemoCitation): Promise<DemoPolicyResponse> {
    const key = keyOf(citation);
    const existing = policyRequests.current.get(key);
    if (existing) return existing.promise;
    const controller = new AbortController();
    const promise = readPolicy(
      citation.sourceId,
      policyId(citation),
      controller.signal,
    ).finally(() => {
      if (policyRequests.current.get(key)?.promise === promise)
        policyRequests.current.delete(key);
    });
    policyRequests.current.set(key, { controller, promise });
    return promise;
  }

  async function openDocument(
    citation: DemoCitation,
    alternates: readonly DemoCitation[] = [],
  ) {
    const savedKey = findCitedKey(reportRef.current, citation, alternates);
    const savedEntry = savedKey ? reportRef.current.cited[savedKey] : undefined;
    if (savedEntry) citation = savedEntry.citation;
    const key = savedKey ?? keyOf(citation);
    const sequence = ++detailSequence.current;
    const revision = revisions.current.get(key) ?? 0;
    selectedKey.current = key;
    const snapshot = reportRef.current.cited[key]?.policy;
    setSelected({ citation, state: "loading" });
    setPane("issues");
    if (citation.sourceId === "grants") void readGrants(citation, key);
    requestAnimationFrame(() => {
      if (mounted.current && sequence === detailSequence.current) topOfIssues();
    });
    if (snapshot) {
      setSelected({
        citation: snapshot.citation,
        state: "ready",
        policy: snapshot,
      });
      return;
    }
    if (!citation.textAvailable) {
      setSelected({
        citation,
        state: "unread",
        message: savedEntry ? COPY.savedMetadataNote : COPY.noTextForSource,
      });
      return;
    }
    try {
      const policy = await requestPolicy(citation);
      if (!mounted.current) return;
      if ((revisions.current.get(key) ?? 0) === revision)
        updateReport((current) => attachPolicy(current, key, policy));
      if (sequence !== detailSequence.current) return;
      const authoritative = reportRef.current.cited[key]?.policy ?? policy;
      // The read states no listing fields (docket, RIN, CFR parts); the row's
      // stated fields fill them in, as a cited entry keeps them, so the chain
      // shows the identifiers and CFR parts the listing states.
      setSelected({
        citation: keepStated(citation, authoritative.citation),
        state: "ready",
        policy: authoritative,
      });
    } catch (error) {
      if (!mounted.current || sequence !== detailSequence.current) return;
      setSelected({ citation, state: "error", message: failureText(error) });
    }
  }

  /** On a scrolled page, brings the status line under the header into view. */
  function showNotes() {
    requestAnimationFrame(() => {
      const notes = notesRef.current;
      if (typeof notes?.scrollIntoView === "function")
        notes.scrollIntoView({ block: "nearest" });
    });
  }

  async function addCitation(row: DiscoveryRow) {
    const { citation, alternates } = row;
    const k = keyOf(citation);
    // An entry already cited keeps the provenance it was added with.
    if (findCitedKey(reportRef.current, citation, alternates)) return;
    const plan = foundRef.current?.plan;
    if (Object.keys(reportRef.current.cited).length >= MAX_CITATIONS) {
      setCitationMessage(COPY.citationLimit(MAX_CITATIONS));
      // Nothing else on the page changes, so the reason must be in sight.
      showNotes();
      return;
    }
    const view = selectedRef.current;
    const viewed =
      view?.policy && keyOf(view.citation) === k ? view.policy : null;
    // The row's match key stays: its alternates were matched on it.
    const policy = viewed && {
      ...viewed,
      citation: {
        ...keepStated(citation, viewed.citation),
        matchKey: citation.matchKey,
      },
    };
    const revision = revisions.current.get(k) ?? 0;
    // D-112: the export may name the draft by the title shown on this page.
    const draftId = plan?.seed.kind === "draft" ? plan.seed.id : null;
    const title =
      draftId === null
        ? undefined
        : drafts?.find((item) => item.id === draftId)?.title;
    updateReport((current) => ({
      ...current,
      cited: {
        ...current.cited,
        [k]: {
          citation: policy?.citation ?? citation,
          policy,
          note: "",
          alternates,
          // Memory only: serializeReport leaves it out of browser storage.
          ...(plan && { foundBy: foundByOf(row.reasons, plan.seed, title) }),
        },
      },
    }));
    setCitationMessage(
      COPY.citationAdded(citation.title, !policy && citation.textAvailable),
    );
    if (policy || !citation.textAvailable) return;
    setPending((current) => ({ ...current, [k]: true }));
    try {
      const fetched = await requestPolicy(citation);
      if (!mounted.current || (revisions.current.get(k) ?? 0) !== revision)
        return;
      updateReport((current) => attachPolicy(current, k, fetched));
      const latestReport: ReportState = reportRef.current;
      const authoritative = latestReport.cited[k]?.policy;
      if (!authoritative) throw new Error("Citation evidence was not attached");
      if (selectedKey.current === k)
        setSelected({
          citation: keepStated(citation, authoritative.citation),
          policy: authoritative,
          state: "ready",
        });
      setCitationMessage(COPY.citationSaved(citation.title));
    } catch {
      if (mounted.current && (revisions.current.get(k) ?? 0) === revision)
        setCitationMessage(COPY.citationTextFailed(citation.title));
    } finally {
      if (mounted.current && (revisions.current.get(k) ?? 0) === revision)
        setPending((current) => {
          const next = { ...current };
          delete next[k];
          return next;
        });
    }
  }

  function removeCitation(k: string) {
    const title = reportRef.current.cited[k]?.citation.title ?? "";
    revisions.current.set(k, (revisions.current.get(k) ?? 0) + 1);
    policyRequests.current.get(k)?.controller.abort();
    policyRequests.current.delete(k);
    setPending((current) => {
      const next = { ...current };
      delete next[k];
      return next;
    });
    updateReport((current) => removeFromReport(current, k));
    if (selectedKey.current === k) clearSelection();
    setCitationMessage(COPY.citationRemoved(title));
    // The pressed button leaves with its row. Focus goes to the list heading, not
    // to the next row's Remove, where a second Enter would remove another citation.
    document.getElementById("cited-h")?.focus();
    showNotes();
  }

  function setMark(k: string, issue: DemoIssue, patch: Partial<Mark>) {
    updateReport((currentReport) => {
      if (
        !currentReport.cited[k]?.policy?.issues.some(
          (candidate) =>
            candidate.id === issue.id && candidate.quote === issue.quote,
        )
      )
        return currentReport;
      const m = currentReport.marks;
      const current = m[k]?.[issue.id] ?? { on: false, note: "" };
      return {
        ...currentReport,
        marks: { ...m, [k]: { ...m[k], [issue.id]: { ...current, ...patch } } },
      };
    });
  }

  function includeAll(k: string, issues: readonly DemoIssue[]) {
    updateReport((currentReport) => {
      const policy = currentReport.cited[k]?.policy;
      if (!policy || policy.issues !== issues) return currentReport;
      const m = currentReport.marks;
      const next = { ...m[k] };
      for (const issue of issues)
        next[issue.id] = { on: true, note: next[issue.id]?.note ?? "" };
      return { ...currentReport, marks: { ...m, [k]: next } };
    });
  }

  function setActor(field: keyof DataActors, value: string) {
    // The refusal named the missing entries as they stood; an edit retires it.
    if (actorsAsked) setExportMessage("");
    updateReport((current) => ({
      ...current,
      actors: { ...current.actors, [field]: value },
    }));
  }

  /**
   * Export and print wait for a citation (or, for the Briefing, a followed
   * item) and all five data actor entries.
   */
  function readyToExport(): boolean {
    setCitationMessage("");
    if (
      reportEntries(reportRef.current).length === 0 &&
      (MODE_DEFAULTS[mode].template !== "briefing" ||
        followsRef.current.length === 0)
    ) {
      setExportMessage(COPY.exportEmpty);
      return false;
    }
    const missing = missingActorFields(reportRef.current.actors);
    if (missing.length === 0) return true;
    setActorsAsked(true);
    setExportMessage(
      COPY.actorsMissing(
        missing.map((field) => COPY.actorLabels[field]).join(", "),
      ),
    );
    document.getElementById(`actor-${missing[0]}`)?.focus();
    return false;
  }

  async function exportPdf() {
    if (exporting.current || !readyToExport()) return;
    const entries = exportEntries(reportRef.current);
    const exportActors = reportRef.current.actors;
    setExportMessage(COPY.exportingPdf);
    exporting.current = true;
    setExportBusy(true);
    try {
      await downloadPdf(
        entries,
        exportActors,
        MODE_DEFAULTS[mode].template,
        briefingChecks(),
      );
      setExportMessage(COPY.exportDone);
    } catch (error) {
      // Name the refused character with its code point, so a combining mark is findable too.
      const refused =
        error instanceof Error && error.name === "PdfEncodingError"
          ? ((error as { character?: string }).character ?? "")
          : null;
      const code = refused?.codePointAt(0);
      setExportMessage(
        refused === null
          ? COPY.exportFailed
          : COPY.exportUnsupported(
              code === undefined
                ? ""
                : `${refused} (U+${code.toString(16).toUpperCase().padStart(4, "0")})`,
            ),
      );
    } finally {
      exporting.current = false;
      setExportBusy(false);
    }
  }

  async function printView() {
    if (exporting.current || !readyToExport()) return;
    exporting.current = true;
    setExportMessage(COPY.printPreparing);
    try {
      await openPrint();
    } finally {
      exporting.current = false;
      setExportMessage("");
    }
  }

  function exportCalendar() {
    setCitationMessage("");
    if (calendarSource.length === 0) {
      setExportMessage(COPY.calendar.none);
      return;
    }
    downloadCalendar(calendarSource);
    setExportMessage(COPY.calendar.done(calendarSource.length));
  }

  /** A followed item as the list names it; a docket keeps its own "Docket No.". */
  const followName = (item: Pick<Followed, "kind" | "value" | "record">) =>
    item.kind === "document"
      ? item.record.title
      : item.kind === "case"
        ? // The case name as a case row shows it.
          caseRowText(item.record).caseName
        : COPY.identifierLine(COPY.identifierLabels[item.kind], item.value);

  function follow(record: DemoCitation, kind: FollowKind, value: string) {
    const item = followItem(record, kind, value, new Date());
    if (!item) return;
    void updateFollows((current) => {
      if (current.some((each) => each.id === item.id)) return current;
      const next = addFollow(current, item);
      if (next === current) {
        setCitationMessage(
          current.length >= MAX_FOLLOWED
            ? COPY.follow.full(MAX_FOLLOWED)
            : COPY.follow.tooLarge,
        );
        showNotes();
      } else setCitationMessage(COPY.follow.added(followName(item)));
      return next;
    });
  }

  function unfollow(item: Followed) {
    void updateFollows((current) => removeFollow(current, item.id));
    setChecks((current) => {
      const next = { ...current };
      delete next[item.id];
      return next;
    });
    setFollowMessage(COPY.follow.removed(followName(item)));
    // The pressed button leaves with its item, as Remove does for a citation.
    document.getElementById("follow-h")?.focus();
  }

  /**
   * Check for new: only on this press, never on page load. Each item's exact
   * lookups go to the source that stated them, dated from the last check, and
   * at most the automatic request budget per press; the rest wait their turn.
   */
  async function checkFollowed() {
    if (checking.current) return;
    const list = followsRef.current;
    if (list.length === 0) {
      setFollowMessage(COPY.follow.none);
      return;
    }
    checking.current = true;
    const now = new Date();
    const { now: batch, later } = checkBatch(
      list,
      AUTO_REQUEST_BUDGET,
      waitingFollows.current,
    );
    waitingFollows.current = later.map((item) => item.id);
    const mark = (items: readonly Followed[], check: FollowCheck) =>
      Object.fromEntries(items.map((item) => [item.id, check]));
    setChecks((current) => ({
      ...current,
      ...mark(batch, { state: "checking" }),
      ...mark(later, { state: "waiting" }),
    }));
    setFollowMessage(COPY.follow.checking);
    let unavailable = 0;
    try {
      await Promise.all(
        batch.map(async (item) => {
          const dates = checkDates(item, now);
          const answers = await Promise.all(
            followLookups(item).map(async (lane): Promise<FollowAnswer> => {
              try {
                const response = await search(
                  item.sourceId,
                  lane.query,
                  1,
                  undefined,
                  laneOptions(dates, lane),
                );
                return { ok: true, response };
              } catch (error) {
                return { ok: false, reason: failureText(error) };
              }
            }),
          );
          if (!mounted.current) return;
          const settled = settleCheck(item, answers, now);
          if (settled.check.state === "unavailable") unavailable++;
          // An item removed while it was checked stays removed.
          await updateFollows((current) => {
            const existing = current.find((each) => each.id === item.id);
            if (
              !existing ||
              existing.followedAt !== item.followedAt ||
              (existing.lastChecked ?? "") > now.toISOString()
            ) {
              setChecks((previous) => {
                const next = { ...previous };
                delete next[item.id];
                return next;
              });
              return current;
            }
            setChecks((previous) => ({
              ...previous,
              [item.id]: settled.check,
            }));
            return settled.item === item
              ? current
              : current.map((each) =>
                  each === existing
                    ? { ...each, lastChecked: settled.item.lastChecked }
                    : each,
                );
          });
        }),
      );
    } finally {
      checking.current = false;
    }
    if (mounted.current)
      setFollowMessage(
        COPY.follow.checked(batch.length, unavailable, later.length),
      );
  }

  function exportFollows() {
    if (followsRef.current.length === 0) {
      setFollowMessage(COPY.follow.none);
      return;
    }
    if (!fitsFollowFile(followsRef.current)) {
      setFollowMessage(COPY.follow.tooLarge);
      return;
    }
    downloadFollows(followsRef.current);
    setFollowMessage(COPY.follow.exportDone);
  }

  /** The file is checked whole before anything in it is followed. */
  async function importFile(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    let raw: string | null = null;
    try {
      // A file past the limit is refused unread.
      if (file.size <= MAX_FOLLOW_FILE) {
        raw = await file.text();
      }
    } catch {
      raw = null;
    } finally {
      // The same file can be chosen again.
      input.value = "";
    }
    if (!mounted.current) return;
    if (raw === null) {
      setFollowMessage(COPY.follow.importRejected);
      return;
    }
    const imported = raw;
    await updateFollows((current) => {
      const result = importFollows(current, imported);
      if (!result) {
        setFollowMessage(COPY.follow.importRejected);
        return current;
      }
      setFollowMessage(
        COPY.follow.importDone(
          result.added,
          result.already,
          result.dropped,
          MAX_FOLLOWED,
        ),
      );
      return result.list;
    });
  }

  function switchTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      window.sessionStorage.setItem(THEME_KEY, next);
    } catch {
      /* the switch still holds for this page view */
    }
  }

  // showModal is missing in some embedded and test environments.
  function openAbout() {
    const dialog = aboutRef.current;
    if (!dialog || dialog.hasAttribute("open")) return;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  function closeAbout() {
    const dialog = aboutRef.current;
    if (!dialog?.hasAttribute("open")) return;
    if (typeof dialog.close === "function") dialog.close();
    else {
      dialog.removeAttribute("open");
      aboutOpener.current?.focus();
    }
  }

  const citedEntries = Object.entries(cited);
  // Include each source observation so the newest one determines the deadline.
  const calendarSource = calendarRows([
    ...citedEntries.flatMap(([, entry]) => [
      entry.citation,
      ...entry.alternates,
    ]),
    ...(found?.rows ?? []).flatMap((row) => [row.citation, ...row.alternates]),
  ]);
  const checkBusy = Object.values(checks).some(
    (check) => check.state === "checking",
  );
  const actorsDone = ACTOR_FIELDS.filter((field) => actors[field].trim());
  const alsoListed = (title: string, alternates: readonly DemoCitation[]) =>
    alternates.length > 0 && (
      <div class="also">
        <span>{COPY.docLabels.alsoListedBy}</span>
        <ul class="meta">
          {alternates.map((alternate) => {
            // A source that lists the document more than once is told apart by identifier.
            const repeated =
              alternates.filter(
                (other) => other.sourceId === alternate.sourceId,
              ).length > 1;
            const name = repeated
              ? `${labelOf(alternate.sourceId)} ${alternate.identifier}`
              : labelOf(alternate.sourceId);
            return (
              <li key={keyOf(alternate)}>
                <a
                  href={alternate.officialUrl}
                  aria-label={COPY.alternateLink(name, title)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {name}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    );

  const seed = found?.plan.seed;
  // The Grants.gov API terms ask for its attribution wherever its rows appear.
  const grantsAttribution = (citations: readonly DemoCitation[]) =>
    citations.some((c) => c.sourceId === "grants") ? (
      <p class="help">{COPY.grants.attribution}</p>
    ) : null;
  // The title is shown from the page's own draft list; the plan and the report carry the ID only.
  const draftTitle =
    seed?.kind === "draft"
      ? drafts?.find((item) => item.id === seed.id)?.title
      : undefined;
  // The record's title as its row showed it; the seed holds its identity only.
  const recordTitle =
    seed?.kind === "record" &&
    record?.sourceId === seed.sourceId &&
    record.identifier === seed.identifier
      ? record.title
      : undefined;

  const typeNote = (plan: Plan) => (
    <p class="help">
      {plan.documentType
        ? COPY.submittedType(COPY.docTypes[plan.documentType])
        : COPY.noTypeFilter}
    </p>
  );

  /** D-186: the narrowing a submitted plan ran with, repeated above the results. */
  const narrowNote = (plan: Plan) => {
    const narrow = planNarrow(plan);
    return narrow ? <p class="help">{COPY.narrowedTo(narrow)}</p> : null;
  };

  const eligibilityNote = (plan: Plan) =>
    plan.eligibility &&
    plan.lanes.some((lane) => lane.sourceId === "grants") && (
      <p class="help">{COPY.grants.submittedFilter}</p>
    );

  /** The submitted dates and how loaded rows are ordered. */
  const criteriaNotes = (plan: Plan) => (
    <>
      <p class="help">
        {plan.dateFrom
          ? COPY.submittedDates(plan.dateFrom, plan.dateTo!)
          : COPY.noDateRange}
      </p>
      {eligibilityNote(plan)}
      <p class="help">{COPY.loadedOrder}</p>
    </>
  );

  /**
   * The one plain word match every row of a typed search shares, so it is said
   * once above them. Null when rows differ, or when a name search, a lookup or
   * a narrowing listed one: each of those keeps its own words on the row.
   */
  const sharedReason = (value: Found): Reason | null => {
    const { plan, rows: listed } = value;
    if (
      plan.seed.kind !== "typed" ||
      plan.lanes.length !== 1 ||
      plan.lanes[0].sourceId === "congress" ||
      listed.length < 2
    )
      return null;
    const plain = listed.every(
      ({ reasons: [reason, ...others] }) =>
        others.length === 0 &&
        !reason.name &&
        !reason.match &&
        !reason.lookup &&
        !reason.narrow,
    );
    return plain ? listed[0].reasons[0] : null;
  };

  /** A typed search as it ran: how it was read, the filters set, and why its rows are listed. */
  const typedNotes = (value: Found) => {
    const { plan } = value;
    const seed = plan.seed.kind === "typed" ? plan.seed : null;
    const narrow = planNarrow(plan);
    const reason = sharedReason(value);
    return (
      <>
        <ul class="meta">
          {seed && (seed.query !== "" || !narrow) && (
            <li>{seed.reading ?? ROUTER.searchedAsWords}</li>
          )}
          {plan.documentType && (
            <li>{COPY.submittedType(COPY.docTypes[plan.documentType])}</li>
          )}
          {plan.dateFrom && (
            <li>{COPY.submittedDates(plan.dateFrom, plan.dateTo!)}</li>
          )}
        </ul>
        {narrowNote(plan)}
        {eligibilityNote(plan)}
        {reason && (
          <p class="help">
            <strong>{COPY.whyShownLabel}</strong>{" "}
            {COPY.whySaidOnce(reason.terms, where(reason))}
          </p>
        )}
        <details>
          <summary>{COPY.aboutList}</summary>
          <p class="help">{COPY.loadedOrder}</p>
        </details>
      </>
    );
  };

  /** A link that opens an official page in a new tab. */
  const officialLink = (url: string, label: string) => (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );

  /** One bill section listed with an issue: where it is, its heading as the bill states it, and why (D-165). */
  const provisionRow = (
    provision: Provision,
    measure: TableEntry,
    issue: TableEntry | undefined,
  ) => {
    const bill =
      (measure.kind === "measure" &&
        measure.identifiers.find((id) => id.id === provision.bill)?.label) ||
      provision.bill;
    return (
      <li key={`${provision.bill}:${provision.section}`}>
        {COPY.example.section(bill, provision.version, provision.section)}{" "}
        <span data-verbatim="heading">{provision.heading}</span> (
        {officialLink(provision.url, COPY.example.billText)}).{" "}
        {provisionBasis(provision, issue)}
      </li>
    );
  };

  /** Sections under one name, closed, with their number: one bill can list dozens. */
  const provisionList = (name: string, rows: readonly ComponentChildren[]) => (
    <details>
      <summary>
        {name} ({COPY.example.sectionCount(rows.length)})
      </summary>
      <ul class="help">{rows}</ul>
    </details>
  );

  /** The way into each focus page. */
  const focusStart = () => (
    <div class="zone">
      <h3 class="eyebrow">{FOCUS.heading}</h3>
      <ul class="chips">
        {FOCUSES.focuses.map((item) => (
          <li key={item.id}>
            <button type="button" class="chip" onClick={() => openFocus(item)}>
              {FOCUS.open(item.shortTitle)}
            </button>
          </li>
        ))}
      </ul>
      <p class="help">{FOCUS.help}</p>
    </div>
  );

  /** The Results header for an issue or bill: its name and caution, and the rest one press away. */
  const issueHeader = (plan: Plan, label: string) => {
    const entry = entryByLabel(ISSUES, label);
    return (
      <>
        <p>
          <strong>
            {entry?.kind === "measure"
              ? COPY.example.loadedForBill
              : COPY.example.loadedFor}
          </strong>{" "}
          {label}
        </p>
        <p class="help">{COPY.example.loadedCaveat}</p>
        {entry?.reviewerRole === "pending" && (
          <p class="help">{COPY.example.pending}</p>
        )}
        <details>
          <summary>{COPY.example.about}</summary>
          <div class="issue-body">
            {entry && entryFacts(entry, true)}
            {criteriaNotes(plan)}
          </div>
        </details>
      </>
    );
  };

  /** An entry in the third column: the one control that sends its searches, then its facts. */
  const listedEntry = (entry: TableEntry, place: string) => {
    const ready = issueReady(entry);
    const offId = `issue-off-${place}-${entry.id}`;
    const page = FOCUSES.focuses.find((item) => item.measure === entry.id);
    const search =
      entry.kind === "issue"
        ? COPY.example.searchIssue
        : COPY.example.searchBill;
    return (
      <>
        <p class="actions">
          <button
            type="button"
            class="btn"
            aria-label={COPY.named(search, entry.label)}
            aria-describedby={ready ? "issue-help" : offId}
            aria-disabled={!ready}
            onClick={() => {
              if (!ready) return;
              tryIssue(entry);
              // The pressed button can leave with the list; Results takes focus.
              topOfResults();
            }}
          >
            {search}
          </button>
          {page && (
            <button type="button" class="btn" onClick={() => openFocus(page)}>
              {FOCUS.open(page.shortTitle)}
            </button>
          )}
        </p>
        {!ready && (
          <p id={offId} class="help">
            {COPY.example.off}
          </p>
        )}
        {entryFacts(entry, false)}
      </>
    );
  };

  /**
   * What the table records for an entry: its citations, names and sections.
   * `chips` adds a search beside each issue or bill it names; the third column
   * leaves them out, since each of those is an entry in the same list.
   */
  const entryFacts = (entry: TableEntry, chips: boolean) => {
    // Under the results heading, or under an entry's list heading in the column.
    const H = chips ? "h3" : "h4";
    const ids = entryIdentifiers(entry);
    const oneDay =
      ids.length > 1 && ids.every((id) => id.readOn === ids[0]!.readOn);
    const sections =
      entry.kind === "issue" ? provisionsFor(ISSUES, entry.id) : [];
    return (
      <>
        {!chips && entry.reviewerRole === "pending" && (
          <p class="help">{COPY.example.pending}</p>
        )}
        {sections.length > 0 && (
          <>
            <H>{COPY.example.withSections}</H>
            <p class="help">{COPY.example.withSectionsHelp}</p>
            {sections.some((s) => s.provision.reviewerRole) && (
              <p class="help">{COPY.example.pendingSections}</p>
            )}
            {!chips &&
              [...new Set(sections.map((s) => s.measure))].map((measure) => (
                <p class="help" key={measure.id}>
                  {measure.label}:{" "}
                  {measure.identifiers.map((id) => id.label).join(", ")}.
                </p>
              ))}
            {sections.length > FEW_SECTIONS ? (
              provisionList(
                COPY.example.allSections,
                sections.map(({ measure, provision }) =>
                  provisionRow(provision, measure, entry),
                ),
              )
            ) : (
              <ul class="help">
                {sections.map(({ measure, provision }) =>
                  provisionRow(provision, measure, entry),
                )}
              </ul>
            )}
            {chips && (
              <ul class="chips">
                {[...new Set(sections.map((s) => s.measure))].map((measure) => (
                  <li key={measure.id}>
                    <button
                      type="button"
                      class="chip"
                      aria-disabled={!issueReady(measure)}
                      onClick={() => tryIssue(measure)}
                    >
                      {COPY.example.searchBill}: {measure.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        {ids.length > 0 && (
          <p class="help">
            {entry.kind === "issue"
              ? COPY.example.restsOn
              : COPY.example.billNumbers}{" "}
            {ids.map((id, index) => (
              <span key={id.id}>
                {index > 0 && ", "}
                {officialLink(id.url, id.label)}
                {!oneDay && ` (${COPY.example.read(id.readOn)})`}
              </span>
            ))}
            {oneDay && ` (${COPY.example.allRead(ids[0]!.readOn)})`}.
          </p>
        )}
        {entry.names.length > 0 && (
          <p class="help">
            {COPY.example.alsoCalled}{" "}
            {entry.names
              .map((n) =>
                n.basis === "people_use"
                  ? `${n.name} (${COPY.example.peopleUse})`
                  : n.name,
              )
              .join(", ")}
            .
          </p>
        )}
        {entry.context && (
          <p class="help">
            {COPY.example.context}{" "}
            {officialLink(entry.context.url, entry.context.label)}.{" "}
            {COPY.example.contextHelp}
          </p>
        )}
        {entry.kind === "measure" && entry.provisions.length > 0 && (
          <>
            <H>{COPY.example.inBill}</H>
            <p class="help">{COPY.example.inBillHelp}</p>
            {entry.provisions.some((p) => p.reviewerRole) && (
              <p class="help">{COPY.example.pendingSections}</p>
            )}
            {issuesIn(ISSUES, entry).map((issue) => (
              <div key={issue.id}>
                {provisionList(
                  issue.label,
                  entry.provisions
                    .filter((p) => p.issue === issue.id)
                    .map((p) => provisionRow(p, entry, issue)),
                )}
                {chips && (
                  <ul class="chips">
                    <li>
                      <button
                        type="button"
                        class="chip"
                        aria-disabled={!issueReady(issue)}
                        onClick={() => tryIssue(issue)}
                      >
                        {COPY.example.searchIssue}: {issue.label}
                      </button>
                    </li>
                  </ul>
                )}
              </div>
            ))}
          </>
        )}
      </>
    );
  };

  /**
   * Listed entries whose citation (D-164) or name (D-203) is in the search or
   * in a listed row. Issues first, then bills.
   */
  const matchedIssues = (): {
    items: readonly IssueItem[];
    notes: readonly string[];
  } => {
    const from = found?.plan.seed;
    const { typed, inSearch, nameInSearch, shared, titled } = compared;
    const items = [...ISSUE_ENTRIES, ...BILL_ENTRIES].flatMap(
      (entry): IssueItem[] => {
        const searched = [
          ...inSearch
            .filter((hit) => hit.entry === entry)
            .flatMap((hit) => hit.matches.map((m) => m.identifier.label)),
          ...nameInSearch
            .filter((hit) => hit.entry === entry)
            .map((hit) => hit.name),
        ];
        const why = [
          ...(searched.length ? [COPY.namedInSearch(searched.join(", "))] : []),
          ...shared.hits
            .filter((hit) => hit.entry === entry)
            .flatMap((hit) =>
              hit.matches.map((m) =>
                COPY.example.sharedRow(m.identifier.label, m.count),
              ),
            ),
          ...titled
            .filter((hit) => hit.entry === entry)
            .map((hit) => COPY.namedInTitles(hit.name, hit.count)),
        ];
        return why.length ? [{ entry, why: why.join("; ") }] : [];
      },
    );
    // Safeguard 1: any protected span in the typed words keeps the caution
    // here, wider than the name-search rule (an Island name, a treaty title).
    const named =
      shared.named ||
      (typed !== null && maskProtectedSpans(typed).spans.length > 0);
    if (items.length)
      return {
        items,
        notes: [
          COPY.matchedHelp,
          ...(named ? [COPY.example.sharedNameCaution] : []),
          ...(anyFailed() ? [COPY.matchedPartly] : []),
        ],
      };
    // An issue's own searches say nothing about which other issues came up.
    if (
      !found ||
      from?.kind === "example" ||
      found.searches.some((item) => item.state === "loading")
    )
      return { items, notes: [] };
    const byNameOnly =
      found.rows.length > 0 &&
      found.rows.every((row) => row.reasons.every((reason) => reason.name));
    return {
      items,
      notes: [
        byNameOnly
          ? COPY.matchedNames
          : COPY.matchedNone(from?.kind === "typed"),
        ...(anyFailed() ? [COPY.matchedPartly] : []),
      ],
    };
  };
  const anyFailed = () =>
    found?.searches.some((item) => item.state === "unavailable") ?? false;
  const matched = matchedIssues();
  /** The matches Results names: not the entry whose own searches these are. */
  const alsoListedHere = matched.items.filter(
    ({ entry }) =>
      !(
        found?.plan.seed.kind === "example" &&
        found.plan.seed.label === entry.label
      ),
  );

  const paneCount: Record<Pane, number | null> = {
    search: null,
    results: found ? found.rows.length : null,
    // Never a zero, which would read as nothing here to look at, and none
    // while a document covers the list it counts.
    issues: selected
      ? null
      : (mode === "issues" ? chosenIssues.length : 0) + matched.items.length ||
        null,
    report: citedEntries.length,
  };

  /**
   * Every search that listed the row, then the draft they were suggested for.
   * A committee area is never named: it is not applied to results.
   */
  const whyShown = (reasons: readonly Reason[], from: Seed) => {
    const clauses = reasons.map((reason) => {
      const bill =
        reason.sourceId === "congress" && !reason.name
          ? CONGRESS_REFERENCE.exec(reason.query)
          : null;
      if (bill)
        return COPY.whyLookedUp(
          `${bill[1]} ${bill[2]}`,
          Number(bill[3]),
          where(reason),
        );
      if (reason.match)
        return COPY.whyIdentifier(
          COPY.identifierKinds[reason.match],
          reason.terms,
          where(reason),
        );
      // D-186: the words matched, if any, then the Federal Register's own
      // agency or topic clause; with no words, the clause alone.
      if (reason.narrow)
        return COPY.whyNarrow(
          reason.terms
            ? (reason.name ? COPY.whyName : COPY.whyMatched)(
                reason.terms,
                where(reason),
              )
            : null,
          reason.narrow,
        );
      return (reason.name ? COPY.whyName : COPY.whyMatched)(
        reason.terms,
        where(reason),
      );
    });
    if (from.kind === "draft")
      clauses.push(COPY.whyDraft(from.id, reasons.length));
    if (from.kind === "record")
      clauses.push(
        COPY.whyRecord(labelOf(from.sourceId), from.identifier, reasons.length),
      );
    // Safeguard 1: a name match is said not to show any relationship.
    return COPY.whyShown(
      clauses.join("; "),
      reasons.some((reason) => reason.name),
    );
  };

  /** Load more for one lane, or why there is none. A typed search of one source shows it below its rows. */
  const lanePaging = (plan: Plan, lane: Lane, item: LaneSearch) => {
    const continuation = item.response?.continuation;
    return (
      <>
        {item.pageError && (
          <p class="notice">{COPY.pageFailureDetail(item.pageError)}</p>
        )}
        {(continuation?.kind === "more" || item.pagingStarted) && (
          <button
            type="button"
            class="btn"
            aria-disabled={
              Boolean(item.loadingMore) || continuation?.kind !== "more"
            }
            onClick={() => void loadMore(lane.id)}
          >
            {COPY.loadMore(outcomeName(plan, lane))}
          </button>
        )}
        {continuation?.kind === "stopped" &&
          continuation.reason !== "not_applicable" && (
            <p class="help">
              {continuation.reason === "cap"
                ? COPY.pageCap(listingCap(lane.sourceId))
                : continuation.reason === "unknown"
                  ? COPY.continuationUnknown
                  : COPY.noMoreResults}{" "}
              <a
                href={COPY.officialSearch[lane.sourceId]}
                target="_blank"
                rel="noopener noreferrer"
              >
                {COPY.continueOfficial}
              </a>
            </p>
          )}
      </>
    );
  };
  const pagingBelow = (plan: Plan) =>
    plan.seed.kind === "typed" && plan.lanes.length === 1;

  const laneOutcome = (plan: Plan, lane: Lane, item: LaneSearch) => {
    const label = outcomeName(plan, lane);
    const draft = isSuggested(plan.seed);
    // A draft's topic meets a checked Congress.gov; the reader typed no reference.
    const reason =
      draft && item.skip === "congress_reference"
        ? COPY.ncai.congressSkipped
        : item.skip
          ? SKIP_TEXT[item.skip]
          : item.reason;
    return (
      // Takes focus from its own Search this too, which leaves with the skip,
      // and from a draft panel search that already ran.
      <li key={lane.id} id={`lane-${plan.lanes.indexOf(lane)}`} tabIndex={-1}>
        <p class="row">
          <span class="row-k">{draft ? where(lane) : label}</span>
          <Leader />
          <span class="row-v">{sourceOutcome(item)}</span>
        </p>
        {(draft || lane.name || lane.narrow) && (
          <p class="help">
            {lane.name
              ? COPY.laneNameTerms(lane.terms)
              : lane.narrow
                ? COPY.laneNarrowTerms(lane.terms, lane.narrow)
                : COPY.laneTerms(lane.terms)}
          </p>
        )}
        {plan.dateFrom &&
          item.state !== "not_searched" &&
          COPY.sourceDateMeaning[lane.sourceId] && (
            <p class="help">{COPY.sourceDateMeaning[lane.sourceId]}</p>
          )}
        {lane.typeNotApplied && item.state !== "not_searched" && (
          <p class="help">{COPY.typeNotApplied}</p>
        )}
        {lane.narrowNotApplied && item.state !== "not_searched" && (
          <p class="help">{COPY.notNarrowed}</p>
        )}
        {lane.sourceId === "grants" &&
          plan.eligibility &&
          item.state !== "not_searched" && (
            <p class="help">{COPY.grants.filterApplied}</p>
          )}
        {Boolean(item.leftOut) && (
          <p class="help">
            {lane.narrow
              ? COPY.narrowLeftOut(item.leftOut!, lane.narrow.field)
              : COPY.identifierLeftOut(item.leftOut!)}
          </p>
        )}
        {reason && reason !== message && <p class="help">{reason}</p>}
        {item.skip === "budget" && (
          <button
            type="button"
            class="btn"
            aria-label={COPY.named(COPY.searchThisToo, label)}
            onClick={(event) => {
              // The button leaves with the skip; its lane keeps the reader's place.
              event.currentTarget.closest("li")?.focus();
              void addLanes([lane]);
            }}
          >
            {COPY.searchThisToo}
          </button>
        )}
        {!pagingBelow(plan) && lanePaging(plan, lane, item)}
      </li>
    );
  };

  /** Add to My Citations for one row, as every row family offers it. */
  const citeButton = (row: DiscoveryRow) => {
    const { citation: c, alternates } = row;
    const savedKey = findCitedKey(report, c, alternates);
    const isCited = savedKey !== undefined;
    const addLabel = pending[savedKey ?? keyOf(c)]
      ? COPY.readingCited
      : isCited
        ? COPY.inCitations
        : COPY.addCitation;
    return (
      <button
        type="button"
        class="btn"
        aria-disabled={isCited}
        aria-label={COPY.named(addLabel, c.title)}
        onClick={() => void addCitation(row)}
      >
        {addLabel}
      </button>
    );
  };

  const saidOnce = found !== null && sharedReason(found) !== null;

  /** A court opinion row (T1.5): Follow case only for a GovInfo package with its court. */
  const caseRow = (row: DiscoveryRow, nested: boolean) => (
    <CaseRow
      key={logicalResultKey(row.citation)}
      row={row}
      nested={nested}
      following={follows.some(
        (item) =>
          item.id ===
          followId("govinfo-courts", "case", row.citation.packageId ?? ""),
      )}
      onFollow={(c, packageId) => follow(c, "case", packageId)}
      actions={citeButton(row)}
      why={seed && !saidOnce ? whyShown(row.reasons, seed) : undefined}
    />
  );

  /** One document; under a section heading its title is one level lower. */
  const resultRow = (row: DiscoveryRow, nested: boolean) => {
    const { citation: c, alternates } = row;
    const k = keyOf(c);
    // Identifiers as the source states them, in its own spelling.
    const ids = [
      ...(c.docketIds ?? []).map(
        (id) => [COPY.identifierLabels.docket, id] as const,
      ),
      ...(c.rins ?? []).map((rin) => [COPY.identifierLabels.rin, rin] as const),
      ...(c.cfrRefs ?? []).map(
        (ref) => [COPY.identifierLabels.cfr, cfrQuery(ref)] as const,
      ),
    ];
    const related = recordPlan(c, planSources);
    const canRelate = related.lanes.some((lane) => lookupReady(related, lane));
    // Follow is offered for what Check for new can look up: a docket, a RIN, the document.
    const followable = (
      [
        ...(c.docketIds ?? []).map((id) => ["docket", id] as const),
        ...(c.rins ?? []).map((rin) => ["rin", rin] as const),
        ["document", c.identifier] as const,
      ] as const
    ).filter(
      ([kind, value]) => followLookups({ kind, value, record: c }).length,
    );
    return (
      <li
        class={`result${selectedKey.current === k ? " is-here" : ""}`}
        key={logicalResultKey(c)}
      >
        {nested ? <h4>{c.title}</h4> : <h3>{c.title}</h3>}
        {found && isSeedRecord(found.plan.seed, row) && (
          <p class="help">{COPY.related.startingRecord}</p>
        )}
        <p class="row">
          <span class="row-k">{labelOf(c.sourceId)}</span>
          <Leader />
          <span class="row-v mono">{c.identifier}</span>
        </p>
        <ul class="meta">
          <li>{bodyOf(c)}</li>
          <li>{c.kind}</li>
          <li>{c.date ?? COPY.dateNotStated}</li>
        </ul>
        {c.commentsCloseOn ? (
          <p class="closing">
            {COPY.commentsClose(c.commentsCloseOn, labelOf(c.sourceId))}
          </p>
        ) : c.commentsCloseWithheld ? (
          <p class="help">{COPY.commentsCloseWithheld(labelOf(c.sourceId))}</p>
        ) : (
          // Silence beside a Federal Register date could read as no comment period.
          c.sourceId === "regulations" &&
          !REGULATIONS_V2_CONFIRMED && (
            <p class="help">{COPY.commentsCloseNotRead(labelOf(c.sourceId))}</p>
          )
        )}
        {c.applicationsCloseOn && (
          <p class="closing">
            {COPY.applicationsClose(c.applicationsCloseOn, labelOf(c.sourceId))}
          </p>
        )}
        <SourceSummary citation={c} source={labelOf(c.sourceId)} />
        {/* Congress.gov sends its latest action here, metadata rather than a summary; the D-068 guard still applies. */}
        {c.sourceId === "congress" && c.summary && (
          <p class="help">
            {hasPersonalPattern(c.summary)
              ? COPY.latestActionWithheld(labelOf(c.sourceId))
              : c.summary}
          </p>
        )}
        {c.listedEligibility && (
          <p class="help">
            {COPY.grants.listedUnder} {COPY.grants.limit}
          </p>
        )}
        {c.topics?.length ? (
          <p class="help">
            {COPY.sourceTopics(labelOf(c.sourceId), c.topics.join("; "))}
          </p>
        ) : null}
        {ids.length > 0 && (
          <ul class="meta">
            {ids.map(([label, id]) => (
              <li key={label + id}>
                {/* The source's own "Docket No." is shown once, not labeled again. */}
                {!namesItsKind(label, id) && `${label}: `}
                <span class="mono">{id}</span>
              </li>
            ))}
          </ul>
        )}
        {alsoListed(c.title, alternates)}
        {seed && !saidOnce && (
          <p class="help">
            <strong>{COPY.whyShownLabel}</strong> {whyShown(row.reasons, seed)}
          </p>
        )}
        <p class="actions">
          <button
            type="button"
            class="btn"
            aria-label={
              c.textAvailable
                ? COPY.showPassagesFor(c.title)
                : COPY.showRecordFor(c.title)
            }
            onClick={() => void openDocument(c, alternates)}
          >
            {c.textAvailable ? COPY.showPassages : COPY.showRecord}
          </button>
          {citeButton(row)}
          <a
            href={c.officialUrl}
            aria-label={COPY.openOfficialFor(c.title)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {COPY.openOfficial}
          </a>
        </p>
        {(followable.length > 0 || canRelate) && (
          <details>
            <summary aria-label={COPY.named(COPY.followOrRelate, c.title)}>
              {COPY.followOrRelate}
            </summary>
            <p class="actions">
              {followable.map(([kind, value]) => {
                const on = follows.some(
                  (item) => item.id === followId(c.sourceId, kind, value),
                );
                const F = COPY.follow;
                const label =
                  kind === "document"
                    ? on
                      ? F.followingDocument
                      : F.followDocument
                    : `${on ? F.following : F.follow} ${F.kinds[kind]}`;
                return (
                  <button
                    type="button"
                    class="btn"
                    key={kind + value}
                    aria-disabled={on}
                    aria-label={COPY.named(
                      label,
                      kind === "document" ? c.title : value,
                    )}
                    onClick={() => follow(c, kind, value)}
                  >
                    {kind === "document" ? label : `${label}: ${value}`}
                  </button>
                );
              })}
              {canRelate && (
                <button
                  type="button"
                  class="btn"
                  aria-label={COPY.named(COPY.findRelated, c.title)}
                  onClick={() => findRelated(c)}
                >
                  {COPY.findRelated}
                </button>
              )}
            </p>
            {(c.rins ?? []).some((rin) => unifiedAgendaUrl(rin)) && (
              <ul class="meta">
                {(c.rins ?? []).map((rin) => {
                  const href = unifiedAgendaUrl(rin);
                  return (
                    href && (
                      <li key={rin}>
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {COPY.unifiedAgenda(rin)}
                        </a>
                      </li>
                    )
                  );
                })}
              </ul>
            )}
          </details>
        )}
      </li>
    );
  };

  return (
    <>
      <div class="shell screen-only" data-pane={front}>
        <a class="skip" href="#main">
          {COPY.skipLink}
        </a>
        <header class="head">
          <img
            class="seal"
            src={SEAL}
            alt={COPY.sealAlt}
            width="32"
            height="32"
          />
          <h1>
            {COPY.appName}
            <span class="quiet">
              {COPY.appMode} <span class="mono">{VERSION}</span>
            </span>
          </h1>
          <nav class="panes" aria-label={COPY.panesLabel}>
            {PANES.map((id) => (
              <button
                type="button"
                class={`chip chip-${id}`}
                key={id}
                aria-label={COPY.paneChip(COPY.paneLabels[id], paneCount[id])}
                aria-pressed={front === id}
                onClick={() =>
                  id === "issues" ? openIssuesPane() : setPane(id)
                }
              >
                {COPY.paneLabels[id]}
                {paneCount[id] !== null && (
                  <span class="n">{paneCount[id]}</span>
                )}
              </button>
            ))}
          </nav>
          <div class="head-actions">
            {!drafts ? (
              <button
                type="button"
                class="btn"
                ref={gateOpener}
                aria-haspopup="dialog"
                onClick={openGate}
              >
                {COPY.ncai.menu}
              </button>
            ) : (
              <details
                class="ncai-menu"
                ref={ncaiMenu}
                onKeyDown={(event) => {
                  if (event.key !== "Escape" || !ncaiMenu.current?.open) return;
                  ncaiMenu.current.open = false;
                  ncaiMenu.current.querySelector("summary")?.focus();
                }}
              >
                <summary class="btn">{COPY.ncai.menu}</summary>
                <div class="ncai-list">
                  <p class="eyebrow">{COPY.ncai.menuTitle}</p>
                  <p class="help">{COPY.ncai.menuHelp(NCAI_RETRIEVED)}</p>
                  {areas.map((area) => (
                    <div key={area.committee + area.label}>
                      <p class="ncai-area">{areaName(area)}</p>
                      <ul>
                        {area.drafts.map((item) => (
                          <li key={item.id}>
                            <button
                              type="button"
                              class="ncai-item"
                              onClick={() => openDraft(item)}
                            >
                              <span class="mono">{item.id}</span> {item.title}
                              <span class="help">{` (${item.status})`}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  <ResolutionLinks />
                </div>
              </details>
            )}
            <button
              type="button"
              class="btn"
              ref={aboutOpener}
              onClick={openAbout}
            >
              {COPY.aboutButton}
            </button>
            <button type="button" class="btn" onClick={switchTheme}>
              {theme === "dark" ? COPY.themeLight : COPY.themeDark}
            </button>
          </div>
        </header>

        <main id="main" tabIndex={-1}>
          {/* Outside the panes, so these are seen and announced whichever pane is in front. */}
          <div class="notes" role="status" aria-live="polite" ref={notesRef}>
            {saved.notice && <p class="notice">{saved.notice}</p>}
            {storageMessage && <p class="notice">{storageMessage}</p>}
            {savedFollows.notice && <p class="notice">{savedFollows.notice}</p>}
            {followStorage && <p class="notice">{followStorage}</p>}
            {citationMessage && <p class="live">{citationMessage}</p>}
          </div>
          <ModeTabs
            modes={availableModes(COMMITTEE_LIBRARY)}
            current={mode}
            onChange={changeMode}
          />
          <section
            class="pane pane-search"
            aria-labelledby="search-h"
            tabIndex={paneTab}
          >
            <h2 id="search-h">
              {mode === "issues" ? COPY.picker.title : COPY.searchLabel}
            </h2>
            <p class="live" role="status">
              {sourceMessage}
            </p>
            {unchecked && (
              // aria-disabled, here and on the other buttons that act: the
              // disabled attribute would drop keyboard focus to the page body.
              <button
                type="button"
                class="btn"
                aria-disabled={sourceBusy}
                onClick={() => {
                  if (!sourceBusy) void refreshSources(true);
                }}
              >
                {sourceBusy ? COPY.checkingSourcesButton : COPY.retrySources}
              </button>
            )}
            {draft && (
              <NcaiPanel
                draft={draft}
                usable={(preset) => presetTargets(preset.source).length > 0}
                onSearch={(preset) => runDraftSearch(draft, preset)}
                onClose={() => {
                  setDraft(null);
                  ncaiMenu.current?.querySelector("summary")?.focus();
                }}
              />
            )}
            {mode === "issues" ? (
              <>
                <IssuePicker
                  table={ISSUES}
                  chosen={chosenIssues}
                  quick={FOCUSES.focuses[0]?.shortTitle}
                  noteFor={sectionsNote}
                  onToggle={chooseIssue}
                  showChosen={
                    // Always there, so choosing never moves the list.
                    !wide && (
                      <button type="button" class="btn" onClick={showIssueList}>
                        {COPY.picker.showChosen(chosenIssues.length)}
                      </button>
                    )
                  }
                />
                <p class="help">{wordsSent}</p>
                {!wide && focusStart()}
              </>
            ) : (
              <>
                <SearchBox
                  value={query}
                  onInput={(value) => {
                    setQuery(value);
                    setQueryError("");
                    // A chosen reading holds only while the box keeps its identifier.
                    if (chosen.current?.identifier !== value.trim())
                      chosen.current = null;
                  }}
                  input={(field) => (
                    <SearchCombobox
                      {...field}
                      vocabulary={vocabulary}
                      onChoose={(reading) => {
                        chosen.current = reading;
                      }}
                      onNarrow={(narrow) => setNarrowing(narrow)}
                    />
                  )}
                  onSubmit={onSubmit}
                  help={help}
                  error={queryError}
                  blockedBy={blockedBy}
                  blockedNote={blockedNote}
                  off={!usable || samePendingSearch}
                  scope={
                    <div
                      class="chips"
                      role="group"
                      aria-label={COPY.scopeLabel}
                    >
                      {(["federal", "state"] as const).map((id) => (
                        <button
                          type="button"
                          class="chip"
                          key={id}
                          aria-pressed={scope === id}
                          onClick={() => changeScope(id)}
                        >
                          {id === "federal"
                            ? COPY.scopeFederal
                            : COPY.scopeState}
                        </button>
                      ))}
                    </div>
                  }
                  criteria={
                    <>
                      <div class="help">
                        <span role="status">
                          {narrowing &&
                            (scope === "state"
                              ? COPY.narrowingStateScope(narrowing)
                              : COPY.narrowingSet(narrowing))}
                        </span>{" "}
                        {narrowing && (
                          <button
                            type="button"
                            class="btn"
                            aria-label={COPY.removeNarrowingLabel}
                            onClick={() => {
                              setNarrowing(null);
                              document.getElementById("q")?.focus();
                            }}
                          >
                            {COPY.removeNarrowing}
                          </button>
                        )}
                      </div>
                      {scope === "federal" ? (
                        <fieldset class="date-range">
                          <legend class="field">{COPY.dateRangeTitle}</legend>
                          <p id="date-help" class="help">
                            {COPY.dateRangeHelp}
                          </p>
                          <label class="field" for="date-from">
                            {COPY.dateFrom}
                          </label>
                          <input
                            id="date-from"
                            type="date"
                            value={dateFrom}
                            aria-describedby={
                              dateError ? "date-help date-error" : "date-help"
                            }
                            aria-invalid={dateError ? "true" : undefined}
                            onInput={(event) => {
                              setDateFrom(
                                (event.target as HTMLInputElement).value,
                              );
                              setDateError("");
                            }}
                          />
                          <label class="field" for="date-to">
                            {COPY.dateTo}
                          </label>
                          <input
                            id="date-to"
                            type="date"
                            value={dateTo}
                            aria-describedby={
                              dateError ? "date-help date-error" : "date-help"
                            }
                            aria-invalid={dateError ? "true" : undefined}
                            onInput={(event) => {
                              setDateTo(
                                (event.target as HTMLInputElement).value,
                              );
                              setDateError("");
                            }}
                          />
                          {dateError && (
                            <p id="date-error" class="notice" role="alert">
                              {dateError}
                            </p>
                          )}
                        </fieldset>
                      ) : (
                        <p class="help">{COPY.stateDateHelp}</p>
                      )}
                      {scope === "federal" && (
                        <>
                          <label class="field" for="doc-type">
                            {COPY.docTypeLabel}
                          </label>
                          <select
                            id="doc-type"
                            value={docType}
                            aria-describedby="doc-type-help"
                            onChange={(e) =>
                              setDocType(
                                (e.target as HTMLSelectElement).value as
                                  DemoDocumentType | "",
                              )
                            }
                          >
                            <option value="">{COPY.docTypeAny}</option>
                            {Object.entries(COPY.docTypes).map(
                              ([value, label]) => (
                                <option key={value} value={value}>
                                  {label}
                                </option>
                              ),
                            )}
                          </select>
                          <p id="doc-type-help" class="help">
                            {COPY.docTypeHelp}
                          </p>
                          <label class="check" for="grants-eligibility">
                            <input
                              id="grants-eligibility"
                              type="checkbox"
                              checked={tribalEligibility}
                              aria-describedby="grants-eligibility-help"
                              onChange={(e) =>
                                setTribalEligibility(
                                  (e.target as HTMLInputElement).checked,
                                )
                              }
                            />
                            {COPY.grants.filterLabel}
                          </label>
                          <p id="grants-eligibility-help" class="help">
                            {COPY.grants.filterHelp} {COPY.grants.limit}
                          </p>
                        </>
                      )}
                    </>
                  }
                >
                  <SourcesPanel
                    scope={scope}
                    federal={federal}
                    states={states}
                    checked={checked}
                    stateId={stateId}
                    onToggle={toggleSource}
                    onState={(id) => {
                      resetSearch();
                      setStateId(id);
                    }}
                    rows={rows}
                  />
                </SearchBox>
                <p class="help">{wordsSent}</p>
                {scope === "state" && COPY.stateHandoffs[stateId] && (
                  <div class="zone">
                    <a
                      href={COPY.stateHandoffs[stateId].url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {COPY.stateHandoffs[stateId].label}
                    </a>
                    <p class="help">{COPY.stateHandoffHelp}</p>
                  </div>
                )}
                {!wide && focusStart()}
                <div class="zone">
                  <h3 class="eyebrow">{COPY.examplesLabel}</h3>
                  <ul class="chips">
                    {EXAMPLES.map((ex) => (
                      <li key={ex.label}>
                        <button
                          type="button"
                          class="chip"
                          aria-disabled={exampleTargets(ex.source).length === 0}
                          aria-describedby={
                            exampleTargets(ex.source).length === 0
                              ? "examples-off"
                              : undefined
                          }
                          onClick={() => tryExample(ex.source, ex.query)}
                        >
                          {ex.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                  {EXAMPLES.some(
                    (ex) => exampleTargets(ex.source).length === 0,
                  ) && (
                    <p id="examples-off" class="help">
                      {COPY.ncai.sourceOff}
                    </p>
                  )}
                </div>
                {!wide && (
                  <div class="zone">
                    <h3 class="eyebrow">{COPY.example.heading}</h3>
                    <button type="button" class="chip" onClick={showIssueList}>
                      {COPY.openList}
                    </button>
                  </div>
                )}
                {drafts && (
                  <div class="zone">
                    <label class="field" for="ncai-area">
                      {COPY.ncai.areaLabel}
                    </label>
                    <select
                      id="ncai-area"
                      value={areaKey}
                      aria-describedby="ncai-area-help"
                      onChange={(e) =>
                        setAreaKey((e.target as HTMLSelectElement).value)
                      }
                    >
                      <option value="">{COPY.ncai.areaNone}</option>
                      {areas.map((area, index) => (
                        <option key={index} value={String(index)}>
                          {areaName(area)}
                        </option>
                      ))}
                    </select>
                    <p id="ncai-area-help" class="help">
                      {COPY.ncai.areaHelp}
                    </p>
                    {areaKey !== "" && (
                      <ul class="chips">
                        {areaPlan(areas[Number(areaKey)]).map((preset) => (
                          <li key={preset.query}>
                            <button
                              type="button"
                              class="chip"
                              aria-disabled={
                                presetTargets(preset.source).length === 0
                              }
                              aria-describedby={
                                presetTargets(preset.source).length === 0
                                  ? "ncai-area-off"
                                  : undefined
                              }
                              onClick={() =>
                                tryArea(areas[Number(areaKey)], preset)
                              }
                            >
                              {preset.query}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {areaKey !== "" &&
                      areaPlan(areas[Number(areaKey)]).some(
                        (preset) => presetTargets(preset.source).length === 0,
                      ) && (
                        <p id="ncai-area-off" class="help">
                          {COPY.ncai.sourceOff}
                        </p>
                      )}
                  </div>
                )}
              </>
            )}
          </section>

          <section
            class="pane pane-results"
            aria-labelledby="results-h"
            ref={resultsRef}
            tabIndex={paneTab}
          >
            {focus && focusShown ? (
              <>
                <h2 id="results-h">{focus.title}</h2>
                <FocusView
                  key={focus.id}
                  focus={focus}
                  shareUrl={focusUrl(window.location.href, focus)}
                  lawSearch={lawSearch(focus)}
                  searchesFor={(id) => focusSearches(focus, id)}
                  onClose={closeFocus}
                />
              </>
            ) : (
              <>
                <h2 id="results-h">{COPY.resultsTitle}</h2>
                {focus && (
                  <p>
                    <button
                      type="button"
                      class="chip"
                      onClick={() => openFocus(focus)}
                    >
                      {FOCUS.back(focus.shortTitle)}
                    </button>
                  </p>
                )}
                {found && (
                  <div class="submitted-search">
                    {found.plan.seed.kind === "draft" ? (
                      <>
                        <p>
                          <strong>{COPY.ncai.loadedFor}</strong>{" "}
                          <span class="mono">{found.plan.seed.id}</span>{" "}
                          {draftTitle}
                        </p>
                        {/* Short, so a phone shows the first search outcome; the rest is one press away. */}
                        <p class="help">{COPY.ncai.loadedCaveat}</p>
                        {found.plan.documentType && typeNote(found.plan)}
                        <details>
                          <summary>{COPY.ncai.aboutSearches}</summary>
                          <p class="help">{COPY.ncai.loadedWhy}</p>
                          {criteriaNotes(found.plan)}
                        </details>
                      </>
                    ) : found.plan.seed.kind === "example" ? (
                      <>{issueHeader(found.plan, found.plan.seed.label)}</>
                    ) : found.plan.seed.kind === "record" ? (
                      <>
                        <p>
                          <strong>{COPY.related.loadedFor}</strong>{" "}
                          {labelOf(found.plan.seed.sourceId)}{" "}
                          <span class="mono">{found.plan.seed.identifier}</span>{" "}
                          {recordTitle}
                        </p>
                        <p class="help">{COPY.related.caveat}</p>
                        {typeNote(found.plan)}
                        {criteriaNotes(found.plan)}
                      </>
                    ) : (
                      <>
                        <p>
                          <strong>{COPY.submittedQuery}</strong>{" "}
                          {found.plan.seed.kind === "typed"
                            ? found.plan.seed.query
                            : found.plan.lanes[0]?.query}
                        </p>
                        {typedNotes(found)}
                      </>
                    )}
                  </div>
                )}
                <div class="live" role="status" aria-live="polite">
                  <p>
                    {found === null && !busy && !message
                      ? mode === "issues"
                        ? COPY.picker.emptyResults
                        : COPY.emptyStart
                      : message}
                    {busy && <span class="cursor" aria-hidden="true" />}
                  </p>
                  {alsoListedHere.length > 0 && (
                    <p>
                      <strong>{COPY.matchedLine}</strong>{" "}
                      {alsoListedHere
                        .map(({ entry, why }) => `${entry.label} (${why})`)
                        .join("; ")}
                      .
                      {matched.notes.includes(COPY.example.sharedNameCaution) &&
                        ` ${COPY.example.sharedNameCaution}`}
                    </p>
                  )}
                </div>
                {alsoListedHere.length > 0 && (
                  <button type="button" class="chip" onClick={showIssueList}>
                    {COPY.showInIssues}
                  </button>
                )}
                {linkOut && (
                  <p>
                    <a
                      href={linkOut.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {linkOut.label}
                    </a>
                  </p>
                )}
                <ResultsList
                  found={found}
                  sequence={searchRequest.current.sequence}
                  outcome={laneOutcome}
                  row={resultRow}
                  families={{ cases: caseRow }}
                />
                {found && pagingBelow(found.plan) && found.searches[0] && (
                  <div class="paging">
                    {lanePaging(
                      found.plan,
                      found.plan.lanes[0],
                      found.searches[0],
                    )}
                  </div>
                )}
                {grantsAttribution(
                  (found?.rows ?? []).flatMap((row) => [
                    row.citation,
                    ...row.alternates,
                  ]),
                )}
                {found === null && !busy && !message && !focus && focusStart()}
              </>
            )}
          </section>

          <DocumentPane
            selected={selected}
            cited={cited}
            marks={marks}
            paneTab={paneTab}
            paneRef={detailRef}
            onIncludeAll={includeAll}
            onMark={setMark}
            onClose={showIssueList}
            resting={
              <ListedIssues
                matched={matched.items}
                notes={matched.notes}
                issues={ISSUE_ENTRIES}
                measures={BILL_ENTRIES}
                chosen={
                  mode === "issues"
                    ? chosenIssues.flatMap((id) => entryById(ISSUES, id) ?? [])
                    : null
                }
                help={mode === "issues" ? COPY.picker.help : COPY.example.help}
                body={listedEntry}
              />
            }
            panels={documentPanels}
          />

          {/* The list scrolls in its own area and Export is a row under it, so no field can sit under Export. */}
          <section class="pane pane-report" aria-labelledby="report-h">
            <div
              class="pane-scroll"
              role="group"
              aria-labelledby="report-h"
              tabIndex={paneTab}
            >
              <h2 id="report-h">{COPY.reportTitle}</h2>
              <section class="zone" aria-labelledby="cited-h">
                <div class="row">
                  <h3 id="cited-h" class="eyebrow" tabIndex={-1}>
                    {COPY.citationsTitle}
                  </h3>
                  <Leader />
                  <span class="row-v mono">{citedEntries.length}</span>
                </div>
                {citedEntries.length === 0 && (
                  <p class="help">{COPY.citationsEmpty}</p>
                )}
                <ul class="cited">
                  {citedEntries.map(([k, entry], index) => {
                    const count = Object.values(marks[k] ?? {}).filter(
                      (m) => m.on,
                    ).length;
                    return (
                      <li key={k}>
                        <h4 id={`cited-${index}`}>{entry.citation.title}</h4>
                        <p class="cited-id mono">{entry.citation.identifier}</p>
                        <p class="row">
                          <span class="row-k">{COPY.passagesSelected}</span>
                          <Leader />
                          <span class="row-v mono">{count}</span>
                        </p>
                        {alsoListed(entry.citation.title, entry.alternates)}
                        {pending[k] && (
                          <p class="help">{COPY.readingForCitation}</p>
                        )}
                        {!pending[k] && !entry.policy && (
                          <p class="help">{COPY.textNotReadYet}</p>
                        )}
                        <label class="field">
                          {COPY.citationNote}
                          <textarea
                            rows={2}
                            maxLength={MAX_NOTE}
                            value={entry.note}
                            aria-describedby={`cited-${index}`}
                            onInput={(e) => {
                              const note = (e.target as HTMLTextAreaElement)
                                .value;
                              updateReport((current) =>
                                current.cited[k]
                                  ? {
                                      ...current,
                                      cited: {
                                        ...current.cited,
                                        [k]: { ...current.cited[k], note },
                                      },
                                    }
                                  : current,
                              );
                            }}
                          />
                        </label>
                        <p class="actions">
                          <button
                            type="button"
                            class="btn"
                            aria-label={
                              entry.citation.textAvailable
                                ? COPY.showPassagesForCited(
                                    entry.citation.title,
                                  )
                                : COPY.showRecordForCited(entry.citation.title)
                            }
                            onClick={() => void openDocument(entry.citation)}
                          >
                            {entry.citation.textAvailable
                              ? COPY.showPassages
                              : COPY.showRecord}
                          </button>
                          <button
                            type="button"
                            class="btn"
                            aria-label={COPY.named(
                              COPY.remove,
                              entry.citation.title,
                            )}
                            onClick={() => removeCitation(k)}
                          >
                            {COPY.remove}
                          </button>
                        </p>
                      </li>
                    );
                  })}
                </ul>
                {grantsAttribution(
                  citedEntries.flatMap(([, entry]) => [
                    entry.citation,
                    ...entry.alternates,
                  ]),
                )}
              </section>
              <section class="zone" aria-labelledby="follow-h">
                <div class="row">
                  <h3 id="follow-h" class="eyebrow" tabIndex={-1}>
                    {COPY.follow.title}
                  </h3>
                  <Leader />
                  <span class="row-v mono">{follows.length}</span>
                </div>
                <p class="help">{COPY.follow.intro}</p>
                {follows.length === 0 && (
                  <p class="help">{COPY.follow.empty}</p>
                )}
                <ul class="cited">
                  {follows.map((item, index) => {
                    const check = checks[item.id];
                    // Checking and waiting are not a tracking state yet: nothing is established.
                    const state = trackingState({
                      item,
                      check:
                        check?.state === "checked" ||
                        check?.state === "unavailable"
                          ? check
                          : undefined,
                    });
                    return (
                      <li key={item.id}>
                        <h4 id={`follow-${index}`}>{followName(item)}</h4>
                        <p class="cited-id mono">
                          {COPY.follow.from(
                            labelOf(item.sourceId),
                            item.record.identifier,
                          )}
                        </p>
                        {item.kind !== "document" && (
                          <p class="help">{item.record.title}</p>
                        )}
                        <p class="row">
                          <span class="row-k">{COPY.follow.followedOn}</span>
                          <Leader />
                          <span class="row-v mono">
                            {localDay(item.followedAt)}
                          </span>
                        </p>
                        <p class="row">
                          <span class="row-k">{COPY.follow.lastChecked}</span>
                          <Leader />
                          <span class="row-v mono">
                            {item.lastChecked
                              ? localDay(item.lastChecked)
                              : COPY.follow.notChecked}
                          </span>
                        </p>
                        <p class="help follow-state">
                          <strong>{COPY.follow.states[state]}.</strong>{" "}
                          {COPY.follow.stateHelp[state]}
                        </p>
                        {/* Search results state their retrieval time, never a source as-of date. */}
                        <p class="help">{COPY.follow.dataAsOfLine(null)}</p>
                        {check?.state === "checking" && (
                          <p class="help">{COPY.follow.checkingItem}</p>
                        )}
                        {check?.state === "waiting" && (
                          <p class="help">
                            {COPY.follow.waiting(AUTO_REQUEST_BUDGET)}
                          </p>
                        )}
                        {check?.state === "unavailable" && (
                          <p class="notice">
                            {COPY.follow.unavailable(check.reason)}
                          </p>
                        )}
                        {check?.state === "checked" && (
                          <>
                            <p class="help">
                              {check.fresh.length
                                ? COPY.follow.newSince(
                                    check.since,
                                    check.fresh.length,
                                  )
                                : COPY.follow.nothingNew(check.since)}
                            </p>
                            {check.fresh.length > 0 && (
                              <ul class="follow-new">
                                {check.fresh.map((listing) => (
                                  <li key={keyOf(listing)}>
                                    <a
                                      href={listing.officialUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      {listing.title}
                                    </a>{" "}
                                    <span class="mono">
                                      {listing.date ?? COPY.dateNotStated}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}
                            {check.undated > 0 && (
                              <p class="help">
                                {COPY.follow.undated(check.undated)}
                              </p>
                            )}
                            {check.more && (
                              <p class="help">{COPY.follow.more}</p>
                            )}
                          </>
                        )}
                        <p class="actions">
                          <button
                            type="button"
                            class="btn"
                            aria-label={COPY.named(
                              COPY.follow.remove,
                              followName(item),
                            )}
                            onClick={() => unfollow(item)}
                          >
                            {COPY.follow.remove}
                          </button>
                        </p>
                      </li>
                    );
                  })}
                </ul>
                <p class="actions">
                  <button
                    type="button"
                    class="btn"
                    aria-disabled={checkBusy || follows.length === 0}
                    onClick={() => void checkFollowed()}
                  >
                    {COPY.follow.check}
                  </button>
                  <button
                    type="button"
                    class="btn"
                    aria-disabled={follows.length === 0}
                    onClick={exportFollows}
                  >
                    {COPY.follow.exportButton}
                  </button>
                  <button
                    type="button"
                    class="btn"
                    onClick={() => importRef.current?.click()}
                  >
                    {COPY.follow.importButton}
                  </button>
                  <input
                    ref={importRef}
                    type="file"
                    accept="application/json,.json"
                    hidden
                    aria-label={COPY.follow.importButton}
                    onChange={(event) => void importFile(event.currentTarget)}
                  />
                </p>
                <p class="live" role="status" aria-live="polite">
                  {followMessage}
                </p>
              </section>
              <section class="zone" aria-labelledby="actors-h">
                <div class="row">
                  <h3 id="actors-h" class="eyebrow">
                    {COPY.actorsTitle}
                  </h3>
                  <Leader />
                  <span class="row-v mono">
                    {COPY.actorsCount(actorsDone.length, ACTOR_FIELDS.length)}
                  </span>
                </div>
                <p class="help">{COPY.actorsIntro}</p>
                {ACTOR_FIELDS.map((field) => {
                  const done = actorsDone.includes(field);
                  const input = {
                    id: `actor-${field}`,
                    value: actors[field],
                    maxLength: MAX_ACTOR_TEXT,
                    "aria-required": true,
                    "aria-invalid": actorsAsked && !done ? true : undefined,
                    "aria-describedby": `actor-${field}-state`,
                    onInput: (e: Event) =>
                      setActor(
                        field,
                        (e.target as HTMLInputElement | HTMLTextAreaElement)
                          .value,
                      ),
                  };
                  return (
                    <div class="actor" key={field}>
                      <p class="row">
                        <label class="field" for={input.id}>
                          {COPY.actorLabels[field]}
                        </label>
                        <Leader />
                        <span
                          id={input["aria-describedby"]}
                          class="row-v status"
                        >
                          <span
                            class={done ? "mark is-full" : "mark"}
                            aria-hidden="true"
                          />
                          {done ? COPY.actorEntered : COPY.actorRequired}
                        </span>
                      </p>
                      {field === "purpose" ? (
                        <textarea rows={2} {...input} />
                      ) : (
                        <input
                          type="text"
                          autoComplete={ACTOR_AUTOCOMPLETE[field]}
                          {...input}
                        />
                      )}
                    </div>
                  );
                })}
              </section>
            </div>
            <section class="export" aria-label={COPY.exportTitle}>
              <p class="actions">
                <button
                  type="button"
                  class="btn primary"
                  aria-disabled={exportBusy}
                  onClick={() => void exportPdf()}
                >
                  {COPY.exportPdf}
                </button>
                <button
                  type="button"
                  class="btn"
                  onClick={() => void printView()}
                >
                  {COPY.printView}
                </button>
                <button
                  type="button"
                  class="btn"
                  aria-disabled={calendarSource.length === 0}
                  aria-describedby="calendar-help"
                  onClick={exportCalendar}
                >
                  {COPY.calendar.button}
                </button>
              </p>
              {/* What the file holds, or why the button is off. */}
              <p id="calendar-help" class="help">
                {calendarSource.length
                  ? COPY.calendar.help
                  : COPY.calendar.none}
              </p>
              <p class="live" role="status" aria-live="polite">
                {exportMessage}
              </p>
            </section>
          </section>
        </main>

        {!EMBED && (
          <footer class="foot">
            <ul class="meta">
              {COPY.footerItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
              <li>
                <a href={privacy.noticesHref}>{privacy.noticesLink}</a>
              </li>
            </ul>
            <TsdfLine />
          </footer>
        )}
      </div>
      <About
        dialog={aboutRef}
        rows={rows}
        wordsSent={wordsSent}
        onClose={closeAbout}
        onClosed={() => aboutOpener.current?.focus()}
      />
      <dialog
        class="about gate screen-only"
        ref={gateRef}
        aria-labelledby="gate-h"
        onClose={() => {
          setPassword("");
          // Unlocking replaces the opener with the menu, which takes focus itself.
          if (!drafts) gateOpener.current?.focus();
        }}
      >
        <div class="about-head">
          <h2 id="gate-h">{COPY.ncai.gateTitle}</h2>
          <button type="button" class="btn" onClick={closeGate}>
            {COPY.aboutClose}
          </button>
        </div>
        <form class="about-body" onSubmit={unlock}>
          <section>
            <p>{COPY.ncai.gateIntro}</p>
            <label class="field" for="gate-password">
              {COPY.ncai.gatePassword}
            </label>
            <input
              id="gate-password"
              type="password"
              value={password}
              autoComplete="off"
              aria-describedby={
                gateError ? "gate-help gate-error" : "gate-help"
              }
              aria-invalid={gateError ? "true" : undefined}
              onInput={(e) => {
                setPassword((e.target as HTMLInputElement).value);
                setGateError("");
              }}
            />
            <p id="gate-help" class="help">
              {COPY.ncai.gateHelp}
            </p>
            {gateError && (
              <p id="gate-error" class="notice" role="alert">
                {gateError}
              </p>
            )}
            <p class="live" role="status">
              {gateBusy ? COPY.ncai.gateChecking : ""}
            </p>
            <button
              type="submit"
              class="btn primary"
              aria-disabled={gateBusy || !password.trim()}
            >
              {COPY.ncai.gateOpen}
            </button>
          </section>
          <section>
            <ResolutionLinks />
          </section>
        </form>
      </dialog>
      <PrintView
        report={report}
        entries={exportEntries(report)}
        template={MODE_DEFAULTS[mode].template}
        checks={briefingChecks()}
      />
    </>
  );
}

/** Browser autofill hints for the entries that describe the person. */
const ACTOR_AUTOCOMPLETE: Partial<Record<keyof DataActors, string>> = {
  name: "name",
  role: "organization-title",
  organization: "organization",
};

/** Public resolution archives and Tribal law, linked out; shown locked or not. */
function ResolutionLinks() {
  return (
    <>
      <p class="ncai-area">{COPY.ncai.elsewhere}</p>
      <ul>
        {[
          ...COPY.ncai.links,
          { url: NILL_TRIBAL_LAW_URL, label: COPY.ncai.tribalLaw },
        ].map((link) => (
          <li key={link.url}>
            <a
              class="ncai-item"
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

/** One NCAI draft as the tracker lists it, with the searches drawn from its title. */
function NcaiPanel({
  draft,
  usable,
  onSearch,
  onClose,
}: {
  draft: NcaiDraft;
  usable: (preset: NcaiSearch) => boolean;
  onSearch: (preset: NcaiSearch) => void;
  onClose: () => void;
}) {
  const searches = ncaiSearches(draft);
  const [stateCode, setStateCode] = useState("");
  const stateSource = STATE_RESEARCH_SOURCES.find(
    (state) => state.code === stateCode,
  );
  const facts: [string, string | undefined][] = [
    [COPY.ncai.status, draft.status],
    [COPY.ncai.committee, draft.committee],
    [COPY.ncai.subcommittee, draft.subcommittee],
    [COPY.ncai.sponsor, draft.sponsor],
    [COPY.ncai.note, draft.note],
  ];
  return (
    <section class="zone ncai" aria-labelledby="ncai-h">
      <p class="eyebrow">{COPY.ncai.eyebrow(draft.id)}</p>
      <h3 id="ncai-h" tabIndex={-1}>
        {draft.title}
      </h3>
      <dl class="receipt">
        {facts
          .filter(([, value]) => value)
          .map(([label, value]) => [
            <dt key={label + "t"}>{label}</dt>,
            <dd key={label + "d"}>{value}</dd>,
          ])}
      </dl>
      <p>
        <a href={NCAI_TRACKER_URL} target="_blank" rel="noopener noreferrer">
          {COPY.ncai.tracker}
        </a>
      </p>
      <p class="help">{COPY.ncai.noText}</p>
      <p class="help">{COPY.ncai.caveat}</p>
      {searches.some((preset) => !usable(preset)) && (
        <p id="ncai-search-off" class="help">
          {COPY.ncai.sourceOff}
        </p>
      )}
      {NCAI_GROUPS.map((group) => {
        const items = searches.filter((item) => item.group === group);
        if (items.length === 0) return null;
        return (
          <div key={group}>
            <h4 class="eyebrow">{COPY.ncai.groups[group]}</h4>
            <p class="help">{COPY.ncai.groupHelp[group]}</p>
            <ul class="chips">
              {items.map((preset) => (
                <li key={preset.query}>
                  <button
                    type="button"
                    class="chip"
                    aria-disabled={!usable(preset)}
                    aria-describedby={
                      usable(preset) ? undefined : "ncai-search-off"
                    }
                    onClick={() => {
                      if (usable(preset)) onSearch(preset);
                    }}
                  >
                    {preset.label ?? preset.query}
                  </button>
                </li>
              ))}
            </ul>
            {group === "case" && (
              <>
                <p class="help">{COPY.ncai.courtLinksHelp}</p>
                <ul class="meta">
                  {courtLinks(draft).map((link) => (
                    <li key={link.url}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {COPY.ncai.courtLink[link.kind](link.words)}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        );
      })}
      <details>
        <summary>{COPY.ncai.federalCourts}</summary>
        <p class="help">{COPY.ncai.federalCourtsHelp}</p>
        <ul class="meta">
          {FEDERAL_COURT_LINKS.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </details>
      <h4 class="eyebrow">{COPY.ncai.stateResearch}</h4>
      <p class="help" id="ncai-state-help">
        {COPY.ncai.stateHelp}
      </p>
      {(draft.topics ?? []).length > 0 && (
        <label class="field">
          {COPY.ncai.policyTerms}
          <input type="text" readOnly value={draft.topics?.join("; ")} />
        </label>
      )}
      {caseWords(draft).length > 0 && (
        <label class="field">
          {COPY.ncai.courtTerms}
          <input type="text" readOnly value={caseWords(draft).join("; ")} />
        </label>
      )}
      <label class="field" for="ncai-state">
        {COPY.ncai.stateLabel}
      </label>
      <select
        id="ncai-state"
        value={stateCode}
        aria-describedby="ncai-state-help"
        onChange={(event) => setStateCode(event.currentTarget.value)}
      >
        <option value="">{COPY.ncai.stateChoose}</option>
        {STATE_RESEARCH_SOURCES.map((state) => (
          <option key={state.code} value={state.code}>
            {state.label}
          </option>
        ))}
      </select>
      {stateSource && (
        <div>
          <p class="help" role="status">
            {stateSource.note}
          </p>
          <ul class="meta">
            {stateSource.links.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {stateSource.label}: {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p>
        <a href={NILL_BULLETINS_URL} target="_blank" rel="noopener noreferrer">
          {COPY.ncai.bulletins}
        </a>
      </p>
      <p class="help">{COPY.ncai.bulletinsHelp}</p>
      <p>
        <a href={NILL_TRIBAL_LAW_URL} target="_blank" rel="noopener noreferrer">
          {COPY.ncai.tribalLaw}
        </a>
      </p>
      <button type="button" class="btn" onClick={onClose}>
        {COPY.ncai.close}
      </button>
    </section>
  );
}

function TsdfLine() {
  return (
    <p class="tsdf">
      <span class="mark is-land" aria-hidden="true" />
      <a href={TSDF_URL} target="_blank" rel="noopener noreferrer">
        {COPY.tsdfLink}
      </a>
    </p>
  );
}

function About({
  dialog,
  rows,
  wordsSent,
  onClose,
  onClosed,
}: {
  dialog: RefObject<HTMLDialogElement>;
  rows: readonly SourceRow[];
  /** Where search words go, as the search box states it. */
  wordsSent: string;
  onClose: () => void;
  onClosed: () => void;
}) {
  const [noTracking, ...leaves] = COPY.aboutPrivacy;
  // The document's closing "verify" line is left out: the dialog's limits text already says it.
  const [material, claims, matches] = COPY.docSovereignty;
  return (
    <dialog
      class="about screen-only"
      ref={dialog}
      aria-labelledby="about-h"
      onClose={onClosed}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <div class="about-head">
        <h2 id="about-h">{COPY.aboutButton}</h2>
        <button type="button" class="btn" onClick={onClose}>
          {COPY.aboutClose}
        </button>
      </div>
      <div class="about-body">
        <section>
          <h3>{COPY.aboutWhatTitle}</h3>
          <p>{COPY.statusLine(VERSION)}</p>
          <p>{COPY.introOne}</p>
        </section>
        <section>
          <h3>{COPY.limitsTitle}</h3>
          <p>{COPY.limits(VERSION)}</p>
          <p>{COPY.issuesNote}</p>
          <p>{COPY.flagQuestion}</p>
          <p>{matches}</p>
          <p>{COPY.aboutPdfTagging}</p>
          <p>{COPY.nameSearchLimit}</p>
          <p>{COPY.narrowingLimit}</p>
        </section>
        <section>
          <h3>{COPY.aboutSourcesTitle}</h3>
          <SourceList rows={rows} />
          <p>{COPY.aboutSourcesNote}</p>
          <p>{COPY.mergeRule}</p>
        </section>
        <section>
          <h3>{COPY.aboutPrivacyTitle}</h3>
          <p>{noTracking}</p>
          <p>{wordsSent}</p>
          {leaves.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </section>
        <section>
          <h3>{COPY.aboutTsdfTitle}</h3>
          <p>{material}</p>
          <p>{claims}</p>
          <TsdfLine />
        </section>
        <section>
          <h3>{COPY.aboutVersionTitle}</h3>
          <p>{COPY.docTool(VERSION)}</p>
          <p>{COPY.aboutBuilt}</p>
          <p>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              {COPY.repoLink}
            </a>
          </p>
        </section>
      </div>
    </dialog>
  );
}

const root = document.getElementById("app");
if (root) render(<App />, root);
