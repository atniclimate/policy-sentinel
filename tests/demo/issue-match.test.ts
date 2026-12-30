// @vitest-environment node
// Issues come up from identifiers (D-164) and from listed names (D-203).
import { describe, expect, it } from "vitest";
import bundled from "../../config/issues.v1.json";
import {
  issueFinder,
  issuesInResults,
  issuesInSearch,
  issuesInText,
  issuesNamed,
  issuesNamedByRows,
  issuesSharedByRows,
} from "../../src/demo/issue-match";
import type { ChainLink } from "../../src/demo/links";
import type {
  IssueFile,
  IssueIdentifier,
  IssueIdentifier as Identifier,
} from "../../src/demo/issues";
import type { DemoCitation } from "../../src/demo/types";
import { citationsInText } from "../../src/demo/links";
import { citation as RECORD_OF } from "./frontend-fixtures";

function identifier(kind: Identifier["kind"], id: string): IssueIdentifier {
  return {
    kind,
    id,
    label: id,
    url: "https://example.gov/read",
    stated: id,
    readOn: "2026-11-18",
  };
}

const TABLE: IssueFile = {
  $schema: "../schemas/issues.schema.v1.json",
  schemaVersion: "1.0.0",
  artifactType: "issues",
  entries: [
    {
      kind: "issue",
      id: "section-106",
      label: "Section 106",
      names: [],
      searches: [],
      reviewedOn: "2026-11-18",
      reviewerRole: "owner",
      restsOn: [
        identifier("cfr", "36 CFR 800"),
        identifier("usc", "54 U.S.C. 306108"),
      ],
    },
    {
      kind: "issue",
      id: "forest-planning-rule",
      label: "Forest planning rule",
      names: [],
      searches: [],
      reviewedOn: "2026-11-18",
      reviewerRole: "owner",
      restsOn: [
        identifier("docket", "FS-2025-0001"),
        identifier("rin", "0596-AD66"),
        identifier("fr_document", "2026-16965"),
      ],
    },
    {
      kind: "measure",
      id: "ndaa-fy2027",
      label: "NDAA FY2027",
      names: [],
      searches: [],
      reviewedOn: "2026-11-18",
      reviewerRole: "owner",
      identifiers: [identifier("bill", "s 5653 119")],
      provisions: [],
    },
  ],
};

function citation(overrides: Partial<DemoCitation> = {}): DemoCitation {
  return {
    sourceId: "federal-register",
    identifier: "FR Doc. 2026-16965",
    title: "A rule",
    issuingBody: "Forest Service",
    kind: "RULE",
    date: "2026-01-01",
    officialUrl: "https://example.gov/doc",
    textUrl: null,
    retrievedAt: "2026-01-01T00:00:00.000Z",
    summary: null,
    textAvailable: false,
    matchKey: null,
    ...overrides,
  };
}

function row(
  target: ChainLink["target"],
  overrides: Partial<ChainLink> = {},
): ChainLink {
  return {
    kind: "link",
    section: "inText",
    basis: "citation_in_text",
    labelId: "citation_in_text",
    direction: "forward",
    label: "Cites",
    quote: null,
    sourceWording: null,
    locator: "para 1",
    notice: null,
    sourceName: "Federal Register",
    asOfLabel: "published",
    asOfText: "2026-01-01",
    asOfField: null,
    retrievedAt: "2026-01-01T00:00:00.000Z",
    stale: false,
    liveUrl: null,
    family: "laws_and_bills",
    target,
    targetText: "",
    ...overrides,
  };
}

const RECORD = RECORD_OF();

describe("issuesInResults", () => {
  it("brings up an issue a result's cfrRefs state", () => {
    const c = citation({ cfrRefs: [{ title: 36, part: "800" }] });
    const found = issuesInResults(TABLE, [c]);
    expect(found).toHaveLength(1);
    expect(found[0].entry.id).toBe("section-106");
    expect(found[0].matches).toEqual([
      { identifier: identifier("cfr", "36 CFR 800"), count: 1 },
    ]);
  });

  it("brings up nothing for a title match with no stated identifier", () => {
    const c = citation({
      title: "Historic Preservation notice",
      summary: "Discusses 36 CFR 800 in prose only",
      topics: ["Historic preservation"],
    });
    expect(issuesInResults(TABLE, [c])).toEqual([]);
  });

  it("matches a docket id", () => {
    const c = citation({ docketIds: ["FS-2025-0001"] });
    const found = issuesInResults(TABLE, [c]);
    expect(found).toHaveLength(1);
    expect(found[0].entry.id).toBe("forest-planning-rule");
    expect(found[0].matches).toEqual([
      { identifier: identifier("docket", "FS-2025-0001"), count: 1 },
    ]);
  });

  it("matches a RIN", () => {
    const c = citation({ rins: ["0596-AD66"] });
    const found = issuesInResults(TABLE, [c]);
    expect(found).toHaveLength(1);
    expect(found[0].matches).toEqual([
      { identifier: identifier("rin", "0596-AD66"), count: 1 },
    ]);
  });

  it("matches the Federal Register document number by matchKey", () => {
    const c = citation({ matchKey: "fr:2026-16965" });
    const found = issuesInResults(TABLE, [c]);
    expect(found[0].entry.id).toBe("forest-planning-rule");
    expect(found[0].matches).toEqual([
      { identifier: identifier("fr_document", "2026-16965"), count: 1 },
    ]);
  });

  it("matches a GovInfo BILLS package and a Congress.gov bill to the same measure", () => {
    const govinfo = citation({
      sourceId: "govinfo",
      identifier: "BILLS-119s5653is",
    });
    const congress = citation({
      sourceId: "congress",
      identifier: "S 5653, 119th Congress",
    });
    const found = issuesInResults(TABLE, [govinfo, congress]);
    expect(found).toHaveLength(1);
    expect(found[0].entry.id).toBe("ndaa-fy2027");
    expect(found[0].matches).toEqual([
      { identifier: identifier("bill", "s 5653 119"), count: 2 },
    ]);
  });

  it("counts every result that states the identifier", () => {
    const a = citation({ docketIds: ["FS-2025-0001"] });
    const b = citation({ docketIds: ["FS-2025-0001"] });
    const found = issuesInResults(TABLE, [a, b]);
    expect(found[0].matches[0].count).toBe(2);
  });
});

describe("issuesSharedByRows", () => {
  const stated = citation({ cfrRefs: [{ title: 36, part: "800" }] });
  const listed = (name?: true) => ({
    citation: stated,
    alternates: [],
    reasons: [name ? { name } : {}],
  });

  it("counts a document two sources list as one result", () => {
    const { hits } = issuesSharedByRows(TABLE, [
      { citation: stated, alternates: [stated], reasons: [{}] },
    ]);
    expect(hits.map((h) => [h.entry.id, h.matches[0].count])).toEqual([
      ["section-106", 1],
    ]);
  });

  // Safeguard 1 (review B1): a sponsor-name search links nothing to an issue.
  it("leaves out a row only a name search listed, and says when a name search also listed one", () => {
    expect(issuesSharedByRows(TABLE, [listed(true)])).toEqual({
      hits: [],
      named: false,
    });
    const mixed = {
      citation: stated,
      alternates: [],
      reasons: [{}, { name: true as const }],
    };
    const both = issuesSharedByRows(TABLE, [mixed]);
    expect(both.hits.map((h) => h.entry.id)).toEqual(["section-106"]);
    expect(both.named).toBe(true);
  });

  it("does not repeat the entry being run", () => {
    expect(issuesSharedByRows(TABLE, [listed()], "Section 106").hits).toEqual(
      [],
    );
  });
});

describe("issuesInText", () => {
  it("matches a U.S.C. citation on title and base section", () => {
    const r = row({
      sourceId: "usc-index",
      identifier: "/us/usc/t54/s306108",
    });
    const found = issuesInText(TABLE, [r]);
    expect(found).toHaveLength(1);
    expect(found[0].entry.id).toBe("section-106");
    expect(found[0].matches).toEqual([
      { identifier: identifier("usc", "54 U.S.C. 306108"), count: 1 },
    ]);
  });

  it("matches only the starting section for an et seq. citation, never an expanded range", () => {
    // targetOf keeps the starting section as the target identity even when
    // the parsed citation read "et seq."; nothing here expands it.
    const r = row({
      sourceId: "usc-index",
      identifier: "/us/usc/t54/s306108",
    });
    const found = issuesInText(TABLE, [r]);
    expect(found[0].matches[0].count).toBe(1);
  });

  it("matches a CFR citation on its part", () => {
    const r = row({
      sourceId: "cfr-index",
      identifier: "36 CFR part 800",
    });
    const found = issuesInText(TABLE, [r]);
    expect(found[0].entry.id).toBe("section-106");
    expect(found[0].matches).toEqual([
      { identifier: identifier("cfr", "36 CFR 800"), count: 1 },
    ]);
  });

  it("counts a CFR part cited without its decimal point, and a U.S.C. range by its first section", () => {
    const text = (words: string) =>
      issuesInText(
        TABLE,
        citationsInText([{ locator: "/p[1]", text: words }], RECORD),
      );
    const part = text("See 36 CFR 800(16)(y) and 36 CFR part 800(c)(2)(ii).");
    expect(part[0].entry.id).toBe("section-106");
    expect(part[0].matches[0].count).toBe(2);
    const range = text("The Act, 54 U.S.C. 306108-306114, requires review.");
    expect(range[0].entry.id).toBe("section-106");
    // One section whose own number has a hyphen is not a range.
    expect(text("See 54 U.S.C. 306108-1.")).toEqual([]);
    expect(text("See 36 CFR 8001.2.")).toEqual([]);
  });

  it("brings up nothing for a non citation_in_text link", () => {
    const r = row(
      { sourceId: "usc-index", identifier: "/us/usc/t54/s306108" },
      { basis: "source_field" },
    );
    expect(issuesInText(TABLE, [r])).toEqual([]);
  });

  it("counts grouped places, not just rows", () => {
    const r = row(
      { sourceId: "cfr-index", identifier: "36 CFR part 800" },
      { places: 3 },
    );
    const found = issuesInText(TABLE, [r]);
    expect(found[0].matches[0].count).toBe(3);
  });
});

describe("issuesInSearch", () => {
  const cited: IssueFile = {
    ...TABLE,
    entries: [
      {
        kind: "issue",
        id: "sample-contracting",
        label: "Sample contracting",
        names: [{ name: "638", basis: "people_use", reviewedOn: "2026-11-18" }],
        searches: [],
        reviewedOn: "2026-11-18",
        reviewerRole: "owner",
        restsOn: [
          identifier("public_law", "Pub. L. 93-638"),
          identifier("executive_order", "E.O. 13175"),
          identifier("usc", "25 U.S.C. 1901"),
        ],
      },
      ...TABLE.entries,
    ],
  };
  const ids = (input: string) =>
    issuesInSearch(cited, input).map((hit) => hit.entry.id);

  it.each([
    ["36 CFR 800", "section-106"],
    ["36 CFR 800.14", "section-106"],
    ["consultation in 36 CFR part 800", "section-106"],
    ["54 USC 306108(a)", "section-106"],
    ["54 U.S.C. 306108 et seq.", "section-106"],
    ["54 U.S.C. 306108-306114", "section-106"],
    ["36 CFR 800(16)(y)", "section-106"],
    ["Public Law 93-638", "sample-contracting"],
    ["Executive Order 13175", "sample-contracting"],
    ["0596-AD66", "forest-planning-rule"],
    ["FS-2025-0001", "forest-planning-rule"],
    ["2026-16965", "forest-planning-rule"],
    ["S. 5653 119", "ndaa-fy2027"],
  ])("brings up the entry listed with the citation in %s", (input, id) => {
    expect(ids(input)).toEqual([id]);
  });

  it.each([
    "Section 106",
    "Section 106 consultation",
    "638",
    "forest planning rule",
    // Also a court docket number, so it names nothing by itself.
    "93-638",
    // No Congress stated.
    "S. 5653",
    // A note is not the section it follows, and a longer part number is another part.
    "25 U.S.C. 1901 note",
    "36 CFR 8000",
  ])("brings up nothing for %s", (input) => {
    expect(ids(input)).toEqual([]);
  });

  it("names the identifier that brought the entry up", () => {
    expect(issuesInSearch(cited, "36 CFR 800.14")[0].matches).toEqual([
      { identifier: identifier("cfr", "36 CFR 800"), count: 1 },
    ]);
  });
});

describe("issues that come up by name (D-203)", () => {
  const named: IssueFile = {
    ...TABLE,
    entries: [
      {
        kind: "issue",
        id: "sample-review",
        label: "Sample review",
        theme: "cultural",
        names: [
          {
            name: "Section 106",
            basis: "official",
            statedAt: "https://example.gov/read",
            wording: "Section 106 of the Sample Preservation Act",
            reviewedOn: "2026-11-18",
          },
          { name: "SPA", basis: "people_use", reviewedOn: "2026-11-18" },
        ],
        searches: [],
        reviewedOn: "2026-11-18",
        reviewerRole: "owner",
        restsOn: [identifier("cfr", "36 CFR 800")],
      },
    ],
  };
  const found = (...texts: string[]) =>
    issuesNamed(named, texts).map(({ name, count }) => [name, count]);

  it("finds a listed name as a whole phrase, once per text, the longest first", () => {
    expect(found("Section 106 and SPA", "A section  106 review")).toEqual([
      ["Section 106", 2],
    ]);
    expect(found("Sample Review handbook")).toEqual([["Sample review", 1]]);
    expect(found("Section 1061", "Subsection 106", "Spa services")).toEqual([]);
  });

  it("does not take another law's section of the same number", () => {
    expect(found("Section 106 of the Clean Water Act")).toEqual([]);
    expect(found("Section 106 of title 17")).toEqual([]);
    expect(
      found("Section 106 of the Sample Preservation Act; Program Comment"),
    ).toEqual([["Section 106", 1]]);
    expect(found("Section 106 of the Clean Water Act and SPA grants")).toEqual([
      ["SPA", 1],
    ]);
  });

  it("never counts words inside a Tribe's name, or a row only a name search listed", () => {
    const tribe: IssueFile = {
      ...named,
      entries: [{ ...named.entries[0], label: "Example Tribe", names: [] }],
    };
    expect(issuesNamed(tribe, ["Example Tribe water plan"])).toEqual([]);
    const row = (reasons: { name?: true }[]) => ({
      citation: { ...RECORD, title: "Section 106 handbook" },
      alternates: [],
      reasons,
    });
    expect(issuesNamedByRows(named, [row([{ name: true }])])).toEqual([]);
    expect(issuesNamedByRows(named, [row([{}])])).toHaveLength(1);
  });

  it("narrows the By Issue list by name, citation, theme, or bill", () => {
    const find = issueFinder(TABLE, { cultural: "Cultural Sites Protection" });
    const ids = (typed: string) => find(typed).map((entry) => entry.id);
    expect(ids("")).toEqual(TABLE.entries.map((entry) => entry.id));
    expect(ids("36 CFR 800.14")).toEqual(["section-106"]);
    expect(ids("zzzz")).toEqual([]);
    expect(
      issueFinder(named, { cultural: "Cultural Sites Protection" })("cultu"),
    ).toHaveLength(1);
    // A bill brings up every issue its listed sections are filed under.
    const filed: IssueFile = {
      ...TABLE,
      entries: TABLE.entries.map((entry) =>
        entry.kind === "measure"
          ? {
              ...entry,
              provisions: [
                {
                  issue: "section-106",
                  bill: "s 5653 119",
                  version: "Introduced in Senate",
                  section: "2301",
                  heading: "Sample heading",
                  url: "https://example.gov/read",
                  readOn: "2026-11-18",
                  basis: "cites" as const,
                  cites: ["36 CFR 800"],
                  reviewedOn: "2026-11-18",
                },
              ],
            }
          : entry,
      ),
    };
    const bill = filed.entries.find((entry) => entry.kind === "measure")!;
    expect(issueFinder(filed, {})(bill.label).map((entry) => entry.id)).toEqual(
      ["section-106", bill.id],
    );
  });
});

describe("short names with another common meaning (sovereignty review, 2026-12-30)", () => {
  const table = bundled as unknown as IssueFile;
  const named = (text: string) =>
    issuesNamed(table, [text]).map((hit) => hit.entry.id);

  it("never brings up an entry from ARPA, ESA, or TAS in a search or a title", () => {
    expect(named("ARPA-E funding")).toEqual([]);
    expect(named("ARPA Tribal fiscal recovery funds")).toEqual([]);
    expect(named("Phase I Environmental Site Assessment (ESA)")).toEqual([]);
    expect(named("Treasury Account Symbol (TAS)")).toEqual([]);
    expect(named("Archaeological Resources Protection Act")).toEqual([
      "archaeological-resources-protection",
    ]);
  });

  it("still finds the entry in the By Issue list", () => {
    const find = issueFinder(table, {});
    expect(find("ARPA").map((e) => e.id)).toContain(
      "archaeological-resources-protection",
    );
    expect(find("ESA").map((e) => e.id)).toContain(
      "endangered-species-consultation",
    );
  });
});
