import { describe, expect, it } from "vitest";
import { atniReferences, ieeeReference } from "../../src/demo/citations";
import { COPY } from "../../src/demo/copy";
import { laneId } from "../../src/demo/discovery";
import type { Reason } from "../../src/demo/discovery";
import { buildDocument, issueLines } from "../../src/demo/document";
import { provisionsFor } from "../../src/demo/issues";
import type { IssueFile } from "../../src/demo/issues";
import bundledIssues from "../../config/issues.v1.json";
import { localDay } from "../../src/demo/follow";
import type { DocBlock } from "../../src/demo/document";
import {
  emptyActors,
  foundByOf,
  reportEntries,
} from "../../src/demo/report-state";
import type { DataActors, ReportState } from "../../src/demo/report-state";
import type { DemoCitation, DemoIssue } from "../../src/demo/types";
import { keyOf } from "../../src/demo/validation";
import { chain } from "../../src/demo/copy/chain";
import { grantsAuthority as GA } from "../../src/demo/copy/grants-authority";
import { LINK_NOTICES, linkLabel } from "../../src/demo/link-labels";
import type { CfrAuthorityShard } from "../../src/demo/index-types";
import {
  cfrPartLinks,
  citationsInText,
  recordLinks,
} from "../../src/demo/links";
import {
  blocks as textBlocks,
  cfrFile,
  cfrShard,
  frRecord,
  NOW,
  SOURCES,
} from "./fixtures/chain";
import { listing } from "./fixtures";
import { citation, policy, statedCitation } from "./frontend-fixtures";

const VERSION = "0.2.0";
const GENERATED = new Date("2099-01-08T12:00:00Z");
const RETRIEVED = "2099-01-07T11:59:00.000Z";
/** A retrieval field: the reader's day, then the exact stored time. */
const RETRIEVED_LINE = `${localDay(RETRIEVED)} (${RETRIEVED})`;
const ACTORS: DataActors = {
  name: "Sam Example",
  role: "Policy analyst",
  organization: "Example Office",
  sharingWith: "Example working group",
  purpose: "Briefing preparation",
};
const ABSENT: DemoIssue = {
  id: "consultation_absent-1",
  type: "consultation_absent",
  label: "No consultation wording",
  quote: "No consultation wording matched.",
  locator: "whole text",
  rule: "Absence rule.",
  limits: "Missing wording does not show that no consultation occurred.",
  check: "Read the whole record.",
};

/** A read Federal Register policy listed by two more sources, and an unread GovInfo listing. */
function fixture() {
  const base = policy("a", { ...citation(), matchKey: "fr:2099-00001" });
  const first = {
    ...base,
    issues: [
      ...base.issues,
      ABSENT,
      { ...base.issues[0], id: "consultation_language-2", quote: "Left out." },
    ],
  };
  const second = {
    ...listing("govinfo", "2099-00002", null),
    title: 'A  second EXAMPLE; "title"',
    issuingBody: "Not stated",
    date: null,
  };
  const key = keyOf(first.citation);
  const report: ReportState = {
    cited: {
      [key]: {
        citation: first.citation,
        policy: first,
        note: "  Keep this policy note.  ",
        alternates: [listing("govinfo"), listing("regulations")],
      },
      [keyOf(second)]: {
        citation: second,
        policy: null,
        note: "",
        alternates: [],
      },
    },
    marks: {
      [key]: {
        "consultation_language-1": {
          on: true,
          note: " Ask the program office. ",
        },
        "consultation_absent-1": { on: true, note: "" },
        "consultation_language-2": { on: false, note: "Not included." },
      },
    },
    actors: ACTORS,
  };
  return { first, second, report };
}

function build(report: ReportState, actors = report.actors) {
  return buildDocument({
    version: VERSION,
    generatedAt: GENERATED,
    entries: reportEntries(report),
    actors,
  });
}

/** A plain policy-lane reason; spread to add a collection or the name flag. */
const reason = (sourceId: string, terms: string): Reason => ({
  laneId: laneId(sourceId, terms),
  group: "policy",
  sourceId,
  query: terms,
  label: terms,
  terms,
});

const field = (label: string, value: string, mono?: true): DocBlock =>
  mono
    ? { kind: "field", label, value, mono }
    : { kind: "field", label, value };
const fields = (blocks: readonly DocBlock[], label: string) =>
  blocks.flatMap((block) =>
    block.kind === "field" && block.label === label ? [block.value] : [],
  );

describe("document model shared by the PDF and the print view", () => {
  it("lays out the cover, each policy, the data actors, the references and the notes in order", () => {
    const { first, second, report } = fixture();
    expect(build(report)).toEqual({
      title: "Cited Policies, 2099-01-08",
      runningHead: "Cited Policies",
      footer: COPY.limitsShort(VERSION),
      blocks: [
        { kind: "eyebrow", text: "Policy Sentinel 0.2.0, working demo" },
        { kind: "title", text: "Cited Policies" },
        { kind: "lede", text: COPY.pdfIntro },
        field("Prepared by", "Sam Example, Policy analyst"),
        field("Organization or Nation", "Example Office"),
        field("Sharing with", "Example working group"),
        field("Purpose", "Briefing preparation"),
        field("Generated", "2099-01-08"),
        { kind: "small", text: COPY.docActorsIntro },
        { kind: "h3", text: "Limits" },
        { kind: "p", text: COPY.limits(VERSION) },
        { kind: "h3", text: "Policies in This List" },
        { kind: "p", text: "1. Example Water Policy [1]" },
        { kind: "p", text: '2. A  second EXAMPLE; "title" [2]' },

        { kind: "break" },
        { kind: "h2", text: "1. Example Water Policy" },
        field("Identifier", "99 FR 100 (FR Doc. 2099-00001)", true),
        field("Source", "Federal Register"),
        field("Issuing body", "Example Department"),
        field("Type", "Proposed Rule"),
        field("Date", "2099-01-05"),
        field(
          "Official URL",
          "https://www.federalregister.gov/d/2099-00001",
          true,
        ),
        { kind: "h3", text: "Note" },
        { kind: "note", text: "Keep this policy note." },
        { kind: "h3", text: "Consultation wording" },
        {
          kind: "quote",
          text: "The Department invites consultation in snapshot a.",
        },
        { kind: "small", text: "Where: /p[1]" },
        {
          kind: "small",
          text: "Limit: Wording does not show that consultation occurred.",
        },
        { kind: "small", text: "Rule: Exact consultation wording." },
        { kind: "small", text: "Check: Read the official record." },
        { kind: "note", text: "Note: Ask the program office." },
        { kind: "h3", text: "No consultation wording" },
        {
          kind: "assessment",
          text: "Rule assessment: No consultation wording matched.",
        },
        { kind: "small", text: "Where: whole text" },
        {
          kind: "small",
          text: "Limit: Missing wording does not show that no consultation occurred.",
        },
        { kind: "small", text: "Rule: Absence rule." },
        { kind: "small", text: "Check: Read the whole record." },
        { kind: "h3", text: "Provenance" },
        field("Reference", "[1]"),
        field("Metadata retrieved", RETRIEVED_LINE),
        field("Text read from", first.receipt.textUrl),
        field("Text retrieved", RETRIEVED_LINE),
        field("Fingerprint", `SHA-256 ${"a".repeat(64)} (1,234 bytes)`, true),
        field("Extractor", "policy-text 2.0.0"),
        field("Parser configuration SHA-256", "c".repeat(64), true),
        field("Demo rules", "demo-rules-1.0.0"),
        field(
          "Also listed by",
          "GovInfo: https://www.govinfo.gov/app/details/FR-2099-01-05/2099-00001",
        ),
        field(
          "Also listed by",
          "Regulations.gov: https://www.regulations.gov/document/EX-2099-00001",
        ),
        field("Found by", "Not recorded"),

        { kind: "break" },
        { kind: "h2", text: '2. A  second EXAMPLE; "title"' },
        field("Identifier", "govinfo 2099-00002", true),
        field("Source", "GovInfo"),
        field("Issuing body", "Not stated"),
        field("Type", "Notice"),
        field("Date", "Not stated"),
        field(
          "Official URL",
          "https://www.govinfo.gov/app/details/FR-2099-01-05/2099-00002",
          true,
        ),
        { kind: "h3", text: "Note" },
        { kind: "note", text: COPY.pdfNoNote },
        { kind: "small", text: COPY.pdfTextNotRead },
        { kind: "h3", text: "Provenance" },
        field("Reference", "[2]"),
        field("Metadata retrieved", RETRIEVED_LINE),
        field("Text read from", "Not recorded"),
        field("Text retrieved", "Not recorded"),
        field("Fingerprint", "Not recorded"),
        field("Found by", "Not recorded"),

        { kind: "break" },
        { kind: "h2", text: "Data Actors and Sharing" },
        { kind: "p", text: COPY.docActorsIntro },
        field("Prepared by", "Sam Example"),
        field("Role", "Policy analyst"),
        field("Organization or Nation", "Example Office"),
        field("Sharing with", "Example working group"),
        field("Purpose", "Briefing preparation"),
        { kind: "h3", text: "Software" },
        field("Tool", "Policy Sentinel demo 0.2.0, in development"),
        field("Responsible person for this use", "Sam Example"),
        field("Sources cited", "Federal Register, GovInfo"),

        { kind: "h2", text: "References" },
        { kind: "ref", number: 1, text: ieeeReference(first.citation) },
        { kind: "ref", number: 2, text: ieeeReference(second) },
        { kind: "ref", number: 3, text: atniReferences(VERSION)[0] },
        { kind: "ref", number: 4, text: atniReferences(VERSION)[1] },

        { kind: "h2", text: "Data Provenance and Sovereignty Notes" },
        ...COPY.docSovereignty.map((text) => ({ kind: "p", text })),
      ],
    });
  });

  it("dates the document by the reader's calendar day, as the file name is", () => {
    const { report } = fixture();
    // 6 PM Pacific on October 23 is already October 24 in UTC.
    const generatedAt = new Date("2026-10-24T01:00:00Z");
    const doc = buildDocument({
      version: VERSION,
      generatedAt,
      entries: reportEntries(report),
      actors: report.actors,
    });
    const day = localDay(generatedAt);
    expect(doc.title).toBe(`Cited Policies, ${day}`);
    expect(fields(doc.blocks, "Generated")).toEqual([day]);
  });

  it("shares one number between the contents list, the Reference field and the References section", () => {
    const { report } = fixture();
    const { blocks } = build(report);
    const refs = blocks.filter((block) => block.kind === "ref");
    expect(refs.map((ref) => ref.number)).toEqual([1, 2, 3, 4]);
    expect(fields(blocks, "Reference")).toEqual(["[1]", "[2]"]);
    for (const [index, entry] of reportEntries(report).entries()) {
      const n = index + 1;
      expect(blocks).toContainEqual({
        kind: "p",
        text: `${n}. ${entry.citation.title} [${n}]`,
      });
      expect(blocks).toContainEqual({
        kind: "h2",
        text: `${n}. ${entry.citation.title}`,
      });
      expect(refs[index].text).toBe(ieeeReference(entry.citation));
    }
    expect(refs.slice(-2).map((ref) => ref.text)).toEqual(
      atniReferences(VERSION),
    );
  });

  it("starts every policy and the data actors on a new page, and nothing else", () => {
    const { blocks } = build(fixture().report);
    const afterBreak = blocks.flatMap((block, index) =>
      block.kind === "break" ? [blocks[index + 1]] : [],
    );
    expect(afterBreak).toEqual([
      { kind: "h2", text: "1. Example Water Policy" },
      { kind: "h2", text: '2. A  second EXAMPLE; "title"' },
      { kind: "h2", text: "Data Actors and Sharing" },
    ]);
  });

  it("prints Not recorded for every data actor entry that is missing", () => {
    const { report } = fixture();
    const blank = build(report, { ...emptyActors(), role: " \n " }).blocks;
    expect(fields(blank, "Prepared by")).toEqual([
      "Not recorded",
      "Not recorded",
    ]);
    for (const label of ["Role", "Responsible person for this use"])
      expect(fields(blank, label)).toEqual(["Not recorded"]);
    for (const label of ["Organization or Nation", "Sharing with", "Purpose"])
      expect(fields(blank, label)).toEqual(["Not recorded", "Not recorded"]);

    const partial = build(report, { ...ACTORS, role: "" }).blocks;
    expect(fields(partial, "Prepared by")).toEqual([
      "Sam Example",
      "Sam Example",
    ]);
    expect(fields(partial, "Role")).toEqual(["Not recorded"]);

    // A role alone must not read as the preparer on the cover.
    const nameless = build(report, { ...ACTORS, name: "" }).blocks;
    expect(fields(nameless, "Prepared by")).toEqual([
      "Not recorded, Policy analyst",
      "Not recorded",
    ]);
    expect(fields(nameless, "Responsible person for this use")).toEqual([
      "Not recorded",
    ]);
  });

  it("says on the cover, beside the typed entries, that the demo does not verify them", () => {
    const { blocks } = build(fixture().report);
    const cover = blocks.slice(
      0,
      blocks.findIndex((block) => block.kind === "break"),
    );
    expect(COPY.docActorsIntro).toBe(
      "The data actor entries in this document were typed by the person who prepared this list. The demo does not verify them.",
    );
    expect(cover).toContainEqual({ kind: "small", text: COPY.docActorsIntro });
    expect(
      blocks.filter(
        (block) => "text" in block && block.text === COPY.docActorsIntro,
      ),
    ).toHaveLength(2);
  });

  it("says a read policy has no selected passages without calling its text unread", () => {
    const { report } = fixture();
    const { blocks } = build({ ...report, marks: {} });
    expect(blocks.filter((block) => block.kind === "small")).toEqual([
      { kind: "small", text: COPY.docActorsIntro },
      { kind: "small", text: COPY.pdfNoPassages },
      { kind: "small", text: COPY.pdfTextNotRead },
    ]);
    expect(blocks.some((block) => block.kind === "quote")).toBe(false);
    expect(fields(blocks, "Fingerprint")[0]).toMatch(/^SHA-256 a{64} /);
  });

  it("still builds for an empty list, with only the ATNI references", () => {
    const model = build({ cited: {}, marks: {}, actors: emptyActors() });
    expect(model.blocks.some((block) => block.kind === "break")).toBe(true);
    // The document states the gap; it does not print the page's instruction.
    expect(model.blocks).toContainEqual({
      kind: "p",
      text: "No policies are cited in this list.",
    });
    expect(JSON.stringify(model)).not.toContain(COPY.exportEmpty);
    expect(fields(model.blocks, "Sources cited")).toEqual([]);
    expect(model.blocks.filter((block) => block.kind === "ref")).toEqual([
      { kind: "ref", number: 1, text: atniReferences(VERSION)[0] },
      { kind: "ref", number: 2, text: atniReferences(VERSION)[1] },
    ]);
  });

  it("says how each cited document was found, per search, and states the gap when it was not kept", () => {
    const { first, report } = fixture();
    const key = keyOf(first.citation);
    const found = foundByOf(
      [
        reason("federal-register", "salmon habitat"),
        {
          ...reason("govinfo", "salmon habitat"),
          collection: "Federal court opinions",
        },
        {
          ...reason("federal-register", '"Example Nation" salmon'),
          name: true,
        },
      ],
      { kind: "draft", id: "PSC-26-001" },
    );
    const { blocks } = build({
      ...report,
      cited: {
        ...report.cited,
        [key]: { ...report.cited[key], foundBy: found },
      },
    });
    // After the two Also listed by fields, before the second policy's page.
    const start =
      blocks.findLastIndex(
        (block) => block.kind === "field" && block.label === "Also listed by",
      ) + 1;
    expect(blocks.slice(start, start + 5)).toEqual([
      field(
        "Found by",
        "Suggested search for NCAI draft PSC-26-001: salmon habitat (Federal Register)",
      ),
      field(
        "Found by",
        "Suggested search for NCAI draft PSC-26-001: salmon habitat (GovInfo, Federal court opinions)",
      ),
      // The name search's terms are the tracker's sponsor: never exported.
      field(
        "Found by",
        "Name search for the sponsor listed on NCAI draft PSC-26-001 (Federal Register)",
      ),
      { kind: "small", text: COPY.docFoundBy.nameCaution },
      { kind: "break" },
    ]);
    expect(JSON.stringify(blocks)).not.toContain("Example Nation");
    // The entry with nothing kept says so once and prints no caution.
    expect(fields(blocks, "Found by").slice(-1)).toEqual(["Not recorded"]);
    expect(
      blocks.filter(
        (block) =>
          block.kind === "small" && block.text === COPY.docFoundBy.nameCaution,
      ),
    ).toHaveLength(1);

    const typed = build({
      ...report,
      cited: {
        [key]: {
          ...report.cited[key],
          foundBy: foundByOf([reason("federal-register", "water")], {
            kind: "typed",
            query: "water",
          }),
        },
      },
    });
    expect(fields(typed.blocks, "Found by")).toEqual([
      "Typed search: water (Federal Register)",
    ]);
    const area = build({
      ...report,
      cited: {
        [key]: {
          ...report.cited[key],
          foundBy: foundByOf([reason("congress", "H.R. 1 119th Congress")], {
            kind: "area",
            label: "Natural Resources",
          }),
        },
      },
    });
    // The area is not applied to results, so the export does not name it.
    expect(fields(area.blocks, "Found by")).toEqual([
      "Policy area menu search: H.R. 1 119th Congress (Congress.gov)",
    ]);
    expect(JSON.stringify(area)).not.toContain("Natural Resources");

    // Find related: the reader typed nothing; the identifier came from a record.
    const related = build({
      ...report,
      cited: {
        [key]: {
          ...report.cited[key],
          foundBy: foundByOf(
            [
              {
                ...reason("federal-register", "50 CFR 660"),
                laneId: laneId("federal-register", "50 CFR 660", "cfr"),
                group: "related",
                match: "cfr",
              },
            ],
            {
              kind: "record",
              sourceId: "federal-register",
              identifier: "FR Doc. 2026-19346",
            },
          ),
        },
      },
    });
    expect(fields(related.blocks, "Found by")).toEqual([
      "Identifier lookup from Federal Register record FR Doc. 2026-19346: CFR part 50 CFR 660 (Federal Register)",
    ]);
    // Read without the page, the export still says a shared identifier shows no relationship.
    const caveat = { kind: "small", text: COPY.related.caveat };
    expect(related.blocks.filter((b) => b.kind === "small")).toContainEqual(
      caveat,
    );
    expect(area.blocks).not.toContainEqual(caveat);
  });

  it("names an example issue and keeps its caveat in the export", () => {
    const { first, report } = fixture();
    const key = keyOf(first.citation);
    const example = build({
      ...report,
      cited: {
        [key]: {
          ...report.cited[key],
          foundBy: foundByOf([reason("federal-register", "water")], {
            kind: "example",
            label: "Section 106 and S. 5653",
          }),
        },
      },
    });
    expect(fields(example.blocks, "Found by")).toEqual([
      "Issue search (Section 106 and S. 5653): water (Federal Register)",
    ]);
    // Read without the page, the export still says the match is not a finding.
    expect(example.blocks).toContainEqual({
      kind: "small",
      text: COPY.example.loadedCaveat,
    });
  });

  it("prints a name search without its terms whatever seed it grew from", () => {
    const { first, report } = fixture();
    const key = keyOf(first.citation);
    const named = build({
      ...report,
      cited: {
        [key]: {
          ...report.cited[key],
          foundBy: foundByOf(
            [
              {
                ...reason("federal-register", "Example Nation water rights"),
                name: true,
              },
            ],
            { kind: "area", label: "Natural Resources" },
          ),
        },
      },
    });
    expect(fields(named.blocks, "Found by")).toEqual([
      "Policy area menu search: name search for a sponsor listed on an NCAI draft (Federal Register)",
    ]);
    expect(named.blocks).toContainEqual({
      kind: "small",
      text: COPY.docFoundBy.nameCaution,
    });
    expect(JSON.stringify(named)).not.toContain("Example Nation");
    expect(JSON.stringify(named)).not.toContain("Natural Resources");
  });

  it("prints a typed name search as typed, with no NCAI wording and without its terms (D-189)", () => {
    const { first, report } = fixture();
    const key = keyOf(first.citation);
    const typed = build({
      ...report,
      cited: {
        [key]: {
          ...report.cited[key],
          foundBy: foundByOf(
            [
              {
                ...reason("federal-register", "Example River Nation water"),
                name: true,
                narrow: {
                  field: "agency",
                  id: "indian-affairs-bureau",
                  label: "Indian Affairs Bureau",
                },
              },
            ],
            { kind: "typed", query: "Example River Nation water" },
          ),
        },
      },
    });
    expect(fields(typed.blocks, "Found by")).toEqual([
      "Typed search: name search for the name typed (Federal Register); narrowed to the agency Indian Affairs Bureau (Federal Register field)",
    ]);
    expect(typed.blocks).toContainEqual({
      kind: "small",
      text: COPY.docFoundBy.nameCaution,
    });
    expect(JSON.stringify(typed)).not.toContain("Example River");
    expect(JSON.stringify(typed)).not.toContain("NCAI draft");
  });

  it("prints a draft title only when the page supplies one, never from the seed", () => {
    const { first, report } = fixture();
    const key = keyOf(first.citation);
    const withFound = (foundBy: ReturnType<typeof foundByOf>) =>
      build({
        ...report,
        cited: { [key]: { ...report.cited[key], foundBy } },
      });
    const seed = {
      kind: "draft",
      id: "PSC-26-001",
      title: "Sentinel draft title",
    } as const;
    const fromSeed = withFound(
      foundByOf([reason("federal-register", "water")], seed),
    );
    expect(JSON.stringify(fromSeed)).toContain("PSC-26-001");
    expect(JSON.stringify(fromSeed)).not.toContain("Sentinel draft title");

    const supplied = withFound(
      foundByOf(
        [
          {
            ...reason("govinfo", "water"),
            collection: "Federal court opinions",
          },
          { ...reason("federal-register", "Example Nation water"), name: true },
        ],
        { kind: "draft", id: "PSC-26-001" },
        "Sentinel draft title",
      ),
    );
    expect(fields(supplied.blocks, "Found by")).toEqual([
      "Suggested search for NCAI draft PSC-26-001 (Sentinel draft title): water (GovInfo, Federal court opinions)",
      // A name search keeps its terms out, and the title too: it may name the sponsor.
      "Name search for the sponsor listed on NCAI draft PSC-26-001 (Federal Register)",
    ]);
    expect(JSON.stringify(supplied)).not.toContain("Example Nation");
  });

  it("carries a row's stated closing date, topics and identifiers, with the source's own Docket No. printed once", () => {
    const stated = statedCitation();
    const report: ReportState = {
      cited: {
        [keyOf(stated)]: {
          citation: stated,
          policy: null,
          note: "",
          alternates: [],
        },
      },
      marks: {},
      actors: ACTORS,
    };
    const texts = build(report).blocks.flatMap((block) =>
      block.kind === "p" ? [block.text] : [],
    );
    for (const text of [
      "Comment closing date stated by Federal Register: 2099-02-01.",
      "Federal Register topics: Fisheries; Reporting and recordkeeping requirements",
      "Docket No. 990101-0001",
      "RIN: 0648-AA00",
      "CFR part: 50 CFR 660",
    ])
      expect(texts).toContain(text);
    expect(JSON.stringify(build(report))).not.toContain("Docket: Docket No.");
    // A record that states none of them prints none of them.
    const plain = JSON.stringify(build(fixture().report));
    expect(plain).not.toMatch(/closing date|topics:|RIN:|CFR part:/);
  });

  it("states the sovereignty and verification facts and uses no dashes for punctuation", () => {
    const model = build(fixture().report);
    const notes = COPY.docSovereignty.join(" ");
    expect(notes).toMatch(
      /Tiered Sovereign Data Framework \(TSDF\) 0\.9\.8, a pre-release standard/,
    );
    expect(notes).toMatch(/Tier 0 \(T0\)/);
    // The tier is explained once, in the first paragraph, with the framework's own condition.
    expect(COPY.docSovereignty[0]).toMatch(
      /treats documented public federal and state sources as Tier 0 \(T0\), subject to each source's conditions\./,
    );
    expect(COPY.docSovereignty[0]).toMatch(
      /Tier 0 is the framework's open tier: material formally released for public access by an authorized source\./,
    );
    expect(notes).toMatch(
      /no Tribal code source and no Tribal government source/,
    );
    expect(notes).toMatch(/does not detect or exclude/);
    expect(notes).toMatch(/does not classify/);
    // The demo knows who typed an entry, not who it belongs to.
    expect(notes).toMatch(
      /were written by the person who prepared this list\. The demo does not classify them or say who they belong to/,
    );
    expect(notes).not.toMatch(/belong to the person/);
    expect(notes).toMatch(/no certification/);
    expect(notes).toMatch(/no relationship to any Nation/);
    expect(notes).toMatch(/official source/);
    expect(JSON.stringify(model)).not.toMatch(/[–—]/);
  });
});

describe("the chain and Grants.gov authority in the cited document", () => {
  const texts = (built: readonly DocBlock[]) =>
    built.map((b) =>
      b.kind === "field" ? `${b.label} ${b.value}` : "text" in b ? b.text : "",
    );
  const one = (c = frRecord, extra: object = {}) => {
    const report: ReportState = {
      cited: {
        [keyOf(c)]: { citation: c, policy: null, note: "", alternates: [] },
      },
      marks: {},
      actors: ACTORS,
    };
    return buildDocument({
      version: VERSION,
      generatedAt: GENERATED,
      entries: [{ ...reportEntries(report)[0], ...extra }],
      actors: ACTORS,
    }).blocks;
  };

  it("prints each chain row with its basis, source, as-of, retrieval and live link, by section", () => {
    const rows = [
      ...recordLinks(frRecord, SOURCES),
      ...citationsInText(textBlocks, frRecord),
    ];
    const out = texts(one(frRecord, { chain: rows }));
    expect(out).toContain(chain.title);
    for (const section of Object.values(chain.sections))
      expect(out).toContain(section);
    expect(out).toContain(
      `${linkLabel("fr_cfr_refs", "forward")} 99 CFR part 100`,
    );
    expect(out).toContain(
      "Basis: Stated in a source field; Source: Federal Register; Published: 2099-01-05; Retrieved: 2099-01-07",
    );
    expect(out).toContain(
      `${chain.openRecord}: https://www.ecfr.gov/current/title-99/part-100`,
    );
    // R3-6: every row keeps the live link to where its evidence is stated, labeled.
    for (const row of rows)
      if (row.liveUrl)
        expect(out).toContain(
          `${chain.liveLink(row.sourceName)}: ${row.liveUrl}`,
        );
    expect(rows.some((r) => r.kind === "link" && r.target.officialUrl)).toBe(
      true,
    );
    // The authority line is quoted once, above its rows.
    expect(
      out.filter(
        (t) => t === "Authority: 99 U.S.C. 1001; section 4 of the Act.",
      ),
    ).toHaveLength(1);
    expect(out.some((t) => t.includes(`Note: ${LINK_NOTICES.shortForm}`))).toBe(
      true,
    );
  });

  it("quotes two omitted lines of one part once each, not once for both", () => {
    const omitted = {
      ...cfrShard,
      entries: [
        {
          ...cfrShard.entries[0],
          authorityText: null,
          sourceText: null,
          authorityCitations: [],
          sourceCitations: [],
          omitted: ["authorityText", "sourceText"],
        },
      ],
    } as CfrAuthorityShard;
    const rows = cfrPartLinks(omitted, "100", cfrFile, NOW)!;
    const out = texts(one(frRecord, { chain: rows }));
    expect(out).toEqual(
      expect.arrayContaining([
        `Authority: ${LINK_NOTICES.omitted}`,
        `Source: ${LINK_NOTICES.omitted}`,
      ]),
    );
  });

  it("says none is stated for an empty chain and leaves the section out when the page holds none", () => {
    expect(texts(one(frRecord, { chain: [] }))).toEqual(
      expect.arrayContaining([chain.title, chain.noneStated]),
    );
    expect(texts(one(frRecord))).not.toContain(chain.title);
  });

  it("says a saved copy's in-text citations were not kept, as the panel does, never none", () => {
    // A Washington bill states no CFR, RIN or docket rows, so its saved chain is empty.
    const saved = texts(
      one(frRecord, { chain: [], inTextGap: "inTextNotKept" }),
    );
    expect(saved).toEqual(
      expect.arrayContaining([chain.sections.inText, chain.inTextNotKept]),
    );
    expect(saved).not.toContain(chain.noneStated);
    // Stated rows do not hide the in-text gap.
    const stated = texts(
      one(frRecord, {
        chain: recordLinks(frRecord, SOURCES),
        inTextGap: "inTextNotRead",
      }),
    );
    expect(stated).toContain(chain.inTextNotRead);
    // A text nobody read is not one that cites nothing, and hides nothing the listing states.
    const unread = texts(
      one(frRecord, { chain: [], inTextGap: "inTextNoText" }),
    );
    expect(unread).toEqual(
      expect.arrayContaining([chain.noneStated, chain.inTextNoText]),
    );
    // A copy saved before its stated fields were kept says so, in the policy and the chain.
    const old = texts(one(frRecord, { chain: [], statedNotKept: true }));
    expect(old.filter((t) => t === chain.statedNotKept)).toHaveLength(2);
    expect(old).not.toContain(chain.noneStated);
  });

  it("prints a Grants.gov passage with its heading, opportunity link, version date and coverage", () => {
    const grants = {
      ok: true as const,
      source: "grants" as const,
      citation: grantsRow,
      authority: "found" as const,
    };
    const out = texts(one(grantsRow, { grants }));
    expect(out).toEqual(
      expect.arrayContaining([
        GA.title,
        "99.001 Example Listing",
        GA.passageFrom("Authority"),
        grantsRow.authorityPassage!.text,
        GA.versionDate("2099-01-04"),
        `${GA.openOpportunity}: ${grantsRow.officialUrl}`,
        GA.coverage,
        COPY.grants.attribution,
      ]),
    );
  });

  it("says a read Grants.gov record states no passage, and prints only the coverage when it was not read", () => {
    const bare: DemoCitation = {
      ...grantsRow,
      authorityPassage: undefined,
      versionDate: undefined,
    };
    const none = texts(
      one(bare, {
        grants: {
          ok: true,
          source: "grants",
          citation: bare,
          authority: "none",
        },
      }),
    );
    expect(none).toEqual(
      expect.arrayContaining([
        `${GA.noPassage}.`,
        GA.versionDateNone,
        GA.coverage,
      ]),
    );
    const unread = texts(one(grantsRow));
    expect(unread).toEqual(expect.arrayContaining([GA.title, GA.coverage]));
    expect(unread).not.toContain(GA.passageTitle);
    expect(unread).not.toContain(`${GA.noPassage}.`);
    expect(unread).toContain(COPY.grants.attribution);
  });
});

const grantsRow: DemoCitation = {
  sourceId: "grants",
  identifier: "EX-2099-001",
  title: "Example Water Program",
  issuingBody: "Example Agency",
  kind: "posted",
  date: "2099-01-05",
  officialUrl: "https://www.grants.gov/search-results-detail/990001",
  textUrl: null,
  retrievedAt: RETRIEVED,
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

describe("issue lines in an export", () => {
  it("say when an entry or a list of sections has not been reviewed", () => {
    const table = bundledIssues as unknown as IssueFile;
    const lines = issueLines("NEPA environmental review", {
      ...table,
      entries: table.entries.map((e) =>
        e.id === "nepa-environmental-review"
          ? { ...e, reviewerRole: "pending" as const }
          : e,
      ),
    });
    expect(lines).toContain(COPY.example.pending);
    expect(lines).toContain(COPY.example.pendingSections);
    // An entry the owner reviewed, with sections still in draft.
    const reviewed = issueLines("Section 106 consultation");
    expect(reviewed).not.toContain(COPY.example.pending);
    expect(reviewed).toContain(COPY.example.pendingSections);
  });

  it("give many sections under one issue a single line that keeps every number", () => {
    const table = bundledIssues as unknown as IssueFile;
    const law = table.entries.find((e) => e.id === "baaja")!;
    const lines = issueLines(law.label);
    expect(lines.length).toBeLessThan(20);
    const nepa = lines.filter((l) =>
      l.startsWith("NEPA environmental review:"),
    );
    expect(nepa).toHaveLength(1);
    for (const p of provisionsFor(table, "nepa-environmental-review"))
      expect(nepa[0]).toContain(p.provision.section);
  });
});
