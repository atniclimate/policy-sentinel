// Design section 1 rule 2: the page's own chain labels and exports never use
// a forbidden word. Official wording is skipped by field name, and only for
// exactly VERBATIM_FIELDS (condition F6) and the relation name (decision 12,
// RELATION_FIELD). The main session extends the export
// half when the chain joins buildDocument.
import { cleanup, render } from "@testing-library/preact";
import { h } from "preact";
import { afterEach, describe, expect, it } from "vitest";
import { LinkedRecordsPanel } from "../../demo/app/LinkedRecordsPanel";
import { COPY } from "../../src/demo/copy";
import { chain } from "../../src/demo/copy/chain";
import { issues } from "../../src/demo/copy/issues";
import { laneId } from "../../src/demo/discovery";
import type { Reason } from "../../src/demo/discovery";
import { buildDocument, issueLines } from "../../src/demo/document";
import type { IssueFile } from "../../src/demo/issues";
import type { DocBlock } from "../../src/demo/document";
import { VERBATIM_FIELDS } from "../../src/demo/index-types";
import { relatedRows } from "../../src/demo/links";
import { RELATION_FIELD } from "../../src/demo/relation-names";
import { foundByOf, reportEntries } from "../../src/demo/report-state";
import type { ReportState } from "../../src/demo/report-state";
import type { DemoCitation } from "../../src/demo/types";
import { keyOf } from "../../src/demo/validation";
import { frRecord } from "./fixtures/chain";
import { forbiddenHits } from "./fixtures/chain/forbidden-words";
import { allRows, answered, idle, notices } from "./fixtures/chain/panel-props";
import { policy } from "./frontend-fixtures";

afterEach(cleanup);

// Decision 12 adds the relation name as its own verbatim field.
const SKIPPED = new Set<string>([...VERBATIM_FIELDS, RELATION_FIELD]);

/** The panel's text with exactly the verbatim field elements removed. */
function ownText(root: Element): { text: string; skipped: string[] } {
  const copy = root.cloneNode(true) as Element;
  const marked = [...copy.querySelectorAll("[data-verbatim]")];
  const fields = marked.map((el) => el.getAttribute("data-verbatim") ?? "");
  for (const el of marked)
    if (SKIPPED.has(el.getAttribute("data-verbatim") ?? "")) el.remove();
  return { text: copy.textContent ?? "", skipped: fields };
}

// Strings: every leaf string of the chain copy, whatever its depth.
const leaves = (value: unknown): string[] =>
  typeof value === "string"
    ? [value]
    : typeof value === "function"
      ? [String((value as (s: string) => string)("2099-01-01"))]
      : value && typeof value === "object"
        ? Object.values(value).flatMap(leaves)
        : [];

describe("forbidden words in the issues column", () => {
  it("finds none in the copy that names a match, a list or a passage", () => {
    expect(leaves(issues).flatMap(forbiddenHits)).toEqual([]);
  });
});

describe("forbidden words in chain labels and exports", () => {
  it("finds none in the rendered panel outside verbatim official wording", () => {
    for (const expansions of [idle, answered()]) {
      const { container } = render(
        h(LinkedRecordsPanel, {
          rows: allRows(),
          notices,
          expansions,
          onExpand: () => undefined,
          onHop: () => undefined,
        }),
      );
      const { text, skipped } = ownText(container);
      // Only VERBATIM_FIELDS are ever marked, so nothing else can be skipped.
      expect(skipped.filter((f) => !SKIPPED.has(f))).toEqual([]);
      expect(forbiddenHits(text)).toEqual([]);
      cleanup();
    }
  });

  it("withholds a relation name off the closed list, so its forbidden words never reach the page", () => {
    const relations = [
      { relation: "Public and Private Laws", collection: "PLAW" },
      { relation: "Implements Example Rule", collection: "FR" },
      { relation: "Authorized by Example Act", collection: "PLAW" },
    ];
    expect(relations.flatMap((r) => forbiddenHits(r.relation))).toEqual([
      "implements",
      "authorized by",
    ]);
    const rows = relatedRows(
      {
        ok: true,
        source: "govinfo",
        basis: "source_field",
        accessId: "BILLS-199hr1001ih",
        relations,
        retrievedAt: "2099-01-07T11:59:00.000Z",
      },
      frRecord,
    );
    const { container } = render(
      h(LinkedRecordsPanel, {
        rows: [],
        expansions: [{ id: "govinfo_related", state: "done", rows }],
      }),
    );
    const { text, skipped } = ownText(container);
    expect(skipped).toEqual([RELATION_FIELD]);
    expect(forbiddenHits(container.textContent ?? "")).toEqual([]);
    expect(forbiddenHits(text)).toEqual([]);
  });

  it("would catch a forbidden word: the fixture's official wording holds one", () => {
    const { container } = render(h(LinkedRecordsPanel, { rows: allRows() }));
    expect(forbiddenHits(container.textContent ?? "")).toContain("under");
  });

  it("finds none in the chain copy", () => {
    expect(leaves(chain).flatMap(forbiddenHits)).toEqual([]);
  });

  it("finds none in a built export of a chain record outside the Grants.gov filter wording", () => {
    const opened = policy("a", frRecord);
    const report: ReportState = {
      cited: {
        [keyOf(opened.citation)]: {
          citation: opened.citation,
          policy: opened,
          note: "",
          alternates: [],
        },
      },
      marks: {},
      actors: {
        name: "Example Analyst",
        role: "Policy analyst",
        organization: "Example Office",
        sharingWith: "Example Committee",
        purpose: "Synthetic test",
      },
    };
    const doc = buildDocument({
      version: "0.0.0",
      generatedAt: new Date("2099-03-01T12:00:00Z"),
      entries: reportEntries(report),
      actors: report.actors,
    });
    // The export marks no field names, so nothing is skipped: the synthetic
    // record's titles and quotes hold no forbidden word.
    expect(exportHits(doc.blocks, [])).toEqual([]);
  });

  it("finds none in a built export that carries the chain, outside verbatim official wording", () => {
    const opened = policy("a", frRecord);
    const rows = allRows();
    // A Find related match and a name search, so the export prints the
    // related caveat and the name caution (R3-5).
    const foundBy = [
      ...foundByOf([{ ...reason("99 CFR 100"), match: "cfr" as const }], {
        kind: "record",
        sourceId: "federal-register",
        identifier: "FR Doc. 2099-00001",
      }),
      ...foundByOf([{ ...reason("Sampleperson water"), name: true }], {
        kind: "draft",
        id: "PSC-99-001",
      }),
    ];
    const listed: DemoCitation = { ...grantsRow, listedEligibility: "tribal" };
    const entries = [
      {
        ...reportEntries(reportOf(opened.citation, opened))[0],
        chain: rows,
        foundBy,
      },
      {
        ...reportEntries(reportOf(listed))[0],
        chain: [],
        grants: {
          ok: true as const,
          source: "grants" as const,
          citation: listed,
          authority: "found" as const,
        },
      },
    ];
    for (const template of ["citations", "briefing"] as const) {
      const doc = buildDocument({
        version: "0.0.0",
        generatedAt: new Date("2099-03-01T12:00:00Z"),
        entries,
        actors: ACTORS,
        template,
      });
      // Exactly the rows' VERBATIM_FIELDS wording is skipped (the panel marks
      // the same spans), and nothing else.
      const verbatim = [
        ...rows.flatMap((row) =>
          row.quote?.text && SKIPPED.has(row.quote.field)
            ? [row.quote.text]
            : [],
        ),
        ...rows.flatMap((row) =>
          row.sourceWording ? [row.sourceWording] : [],
        ),
      ];
      expect(exportHits(doc.blocks, verbatim)).toEqual([]);
      if (template === "citations") {
        const text = JSON.stringify(doc.blocks);
        for (const s of [
          COPY.related.caveat,
          COPY.docFoundBy.nameCaution,
          COPY.grants.listedUnder,
        ])
          expect(text).toContain(s);
      }
    }
    // The fixture's official CFR wording holds a forbidden word, so the skip is load-bearing.
    expect(
      rows.some((row) => forbiddenHits(row.quote?.text ?? "").length),
    ).toBe(true);
  });

  it("finds none in the issue copy or an issue's export lines outside verbatim headings", () => {
    expect(leaves(COPY.example).flatMap(forbiddenHits)).toEqual([]);
    const heading = "SEC. 7. CONTRACTS UNDER THE SAMPLE ACT.";
    const table: IssueFile = {
      $schema: "../schemas/issues.schema.v1.json",
      schemaVersion: "1.0.0",
      artifactType: "issues",
      entries: [
        {
          kind: "issue",
          id: "sample",
          label: "Sample review",
          names: [],
          restsOn: [],
          searches: [],
          reviewedOn: "2099-01-01",
          reviewerRole: "owner",
        },
        {
          kind: "measure",
          id: "sample-act",
          label: "Sample Act",
          names: [],
          identifiers: [
            {
              kind: "bill",
              id: "s 9999 119",
              label: "S. 9999 (119th Congress)",
              url: "https://www.govinfo.gov/x",
              stated: "Sample Act",
              readOn: "2099-01-01",
            },
          ],
          provisions: [
            {
              issue: "sample",
              bill: "s 9999 119",
              version: "Introduced in Senate",
              section: "7",
              heading,
              url: "https://www.govinfo.gov/x",
              readOn: "2099-01-01",
              basis: "listed",
              reviewedOn: "2099-01-01",
            },
          ],
          searches: [],
          reviewedOn: "2099-01-01",
          reviewerRole: "owner",
        },
      ],
    };
    const lines = issueLines("Sample review", table);
    // The check would catch it: the verbatim heading holds "under".
    expect(lines.flatMap(forbiddenHits)).toContain("under");
    expect(
      lines.map((l) => l.split(heading).join(" ")).flatMap(forbiddenHits),
    ).toEqual([]);
  });

  it("exempts only the safeguard 1 label general-jurisdiction in the sovereignty notes", () => {
    expect(COPY.docSovereignty.flatMap(forbiddenHits)).toEqual([
      "jurisdiction",
    ]);
    expect(
      COPY.docSovereignty
        .map((s) => s.split(SAFEGUARD_LABEL).join(" "))
        .flatMap(forbiddenHits),
    ).toEqual([]);
  });
});

/** Exports may describe a record's general jurisdiction. */
const SAFEGUARD_LABEL = "general-jurisdiction";

const ACTORS = {
  name: "Example Analyst",
  role: "Policy analyst",
  organization: "Example Office",
  sharingWith: "Example Committee",
  purpose: "Synthetic test",
};

const grantsRow: DemoCitation = {
  sourceId: "grants",
  identifier: "EX-2099-001",
  title: "Example Water Program",
  issuingBody: "Example Agency",
  kind: "posted",
  date: "2099-01-05",
  officialUrl: "https://www.grants.gov/search-results-detail/990001",
  textUrl: null,
  retrievedAt: "2099-01-07T12:00:00.000Z",
  summary: null,
  textAvailable: false,
  matchKey: null,
  assistanceListings: [{ number: "99.001", title: "Example Listing" }],
  authorityPassage: {
    text: "99 U.S.C. 1001, as stated in the program notice.",
    heading: "Authority",
    locator: 'Grants.gov synopsis description, heading "Authority"',
  },
  versionDate: "2099-01-04",
};

function reportOf(
  citation: DemoCitation,
  opened: ReturnType<typeof policy> | null = null,
): ReportState {
  return {
    cited: {
      [keyOf(citation)]: { citation, policy: opened, note: "", alternates: [] },
    },
    marks: {},
    actors: ACTORS,
  };
}

const reason = (terms: string): Reason => ({
  laneId: laneId("federal-register", terms),
  group: "related",
  sourceId: "federal-register",
  query: terms,
  label: terms,
  terms,
});

/** A Grants.gov string with only the word "eligibility" cut out: its filter's own name. */
const grantsExempt = leaves(COPY.grants).map(
  (s) => [s, s.replace(/\beligibility\b/gi, " ")] as const,
);

/** Forbidden words in an export's own wording, after the given verbatim spans and the exemptions are cut out. */
function exportHits(blocks: readonly DocBlock[], verbatim: readonly string[]) {
  const cut = [...verbatim, SAFEGUARD_LABEL];
  return blocks
    .flatMap((b) =>
      b.kind === "field" ? [b.label, b.value] : "text" in b ? [b.text] : [],
    )
    .map((s) => cut.reduce((t, w) => t.split(w).join(" "), s))
    .map((s) => grantsExempt.reduce((t, [w, r]) => t.split(w).join(r), s))
    .flatMap(forbiddenHits);
}
