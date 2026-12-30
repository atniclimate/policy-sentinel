// The third column's two lists: every listed issue and bill at rest, and the
// ones an opened document cites (D-164) or names in its title (D-203).
// Rendering only; what comes up is decided in issue-match.ts.
import axe from "axe-core";
import { cleanup, render, screen } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import { CitedIssues, ListedIssues } from "../../demo/app/IssueList";
import { COPY } from "../../src/demo/copy";
import type { EntryMatch } from "../../src/demo/issue-match";
import type {
  IssueEntry,
  IssueIdentifier,
  MeasureEntry,
} from "../../src/demo/issues";

afterEach(cleanup);

const identifier = (
  kind: IssueIdentifier["kind"],
  id: string,
): IssueIdentifier => ({
  kind,
  id,
  label: id,
  url: "https://example.gov/read",
  stated: id,
  readOn: "2026-11-18",
});
const USC = identifier("usc", "54 U.S.C. 306108");
const BILL = identifier("bill", "s 5653 119");

const ISSUE: IssueEntry = {
  kind: "issue",
  id: "section-106",
  label: "Section 106",
  names: [],
  restsOn: [USC],
  searches: [],
  reviewedOn: "2026-11-18",
  reviewerRole: "owner",
};
const OTHER: IssueEntry = { ...ISSUE, id: "other", label: "Another subject" };
const MEASURE: MeasureEntry = {
  kind: "measure",
  id: "ndaa-fy2027",
  label: "NDAA FY2027",
  names: [],
  identifiers: [BILL],
  provisions: [],
  searches: [],
  reviewedOn: "2026-11-18",
  reviewerRole: "owner",
};
const HITS: readonly EntryMatch[] = [
  { entry: ISSUE, matches: [{ identifier: USC, count: 3 }] },
  { entry: MEASURE, matches: [{ identifier: BILL, count: 1 }] },
];
const body = (entry: { label: string }) => <p>{`About ${entry.label}`}</p>;
const labels = (root: ParentNode) =>
  [...root.querySelectorAll(".issue-list summary")].map((item) =>
    item.textContent!.trim(),
  );
const open = (root: ParentNode) =>
  [...root.querySelectorAll<HTMLDetailsElement>(".issue-list details")].map(
    (item) => item.open,
  );

describe("the issues an opened text cites", () => {
  it("names each entry with its citation and how many places cite it, closed", () => {
    const { container } = render(
      <CitedIssues hits={HITS} partly={false} body={body} />,
    );
    expect(
      screen.getByRole("heading", { name: COPY.citedTitle }),
    ).toBeInTheDocument();
    expect(container).toHaveTextContent("54 U.S.C. 306108, cited at 3 places");
    expect(container).toHaveTextContent("s 5653 119, cited at 1 place");
    expect(container).not.toHaveTextContent("s 5653 119, cited at 1 places");
    expect(screen.getByText(COPY.citedHelp)).toBeInTheDocument();
    expect(open(container)).toEqual([false, false]);
  });

  it("keeps a single one closed, so the passages below stay in view, and says what its search does", () => {
    const { container } = render(
      <CitedIssues hits={HITS.slice(0, 1)} partly={false} body={body} />,
    );
    expect(open(container)).toEqual([false]);
    expect(container.querySelector("#issue-help")).toHaveTextContent(
      COPY.citedSearchHelp,
    );
    expect(screen.queryByText(COPY.citedPartly)).toBeNull();
  });

  it("adds an entry named only in the title, and says that is why", () => {
    const { container } = render(
      <CitedIssues
        hits={HITS.slice(0, 1)}
        named={[
          { entry: HITS[0].entry, name: "Section 106", count: 1 },
          { entry: HITS[1].entry, name: "NDAA", count: 1 },
        ]}
        partly={false}
        body={body}
      />,
    );
    expect(container.querySelectorAll(".issue-list > li")).toHaveLength(2);
    expect(container).toHaveTextContent(
      "54 U.S.C. 306108, cited at 3 places; Section 106, in the title",
    );
    expect(container).toHaveTextContent("NDAA, in the title");
  });

  it("says so when the text cites none, and when some citations did not reach the page", () => {
    render(<CitedIssues hits={[]} partly body={body} />);
    expect(screen.getByText(COPY.citedNone)).toBeInTheDocument();
    expect(screen.getByText(COPY.citedPartly)).toBeInTheDocument();
  });
});

describe("the listed issues at rest", () => {
  it("lists every issue and bill closed, and says what an issue is", () => {
    const { container } = render(
      <ListedIssues
        matched={[]}
        notes={[]}
        issues={[OTHER, ISSUE]}
        measures={[MEASURE]}
        help="Help words."
        body={body}
      />,
    );
    expect(screen.getByText(COPY.whatIsAnIssue)).toBeInTheDocument();
    expect(labels(container)).toEqual([
      "Another subject",
      "Section 106",
      "NDAA FY2027",
    ]);
    expect(open(container)).toEqual([false, false, false]);
    expect(
      screen.queryByRole("heading", { name: COPY.matchedTitle }),
    ).toBeNull();
  });

  it("puts a matched entry first with what matched it, and leaves the lists below whole", () => {
    const { container } = render(
      <ListedIssues
        matched={[
          { entry: ISSUE, why: "54 U.S.C. 306108, named in the search" },
        ]}
        notes={["A caution."]}
        issues={[OTHER, ISSUE]}
        measures={[MEASURE]}
        help="Help words."
        body={body}
      />,
    );
    expect(labels(container)).toEqual([
      "Section 106 54 U.S.C. 306108, named in the search",
      "Another subject",
      "Section 106",
      "NDAA FY2027",
    ]);
    expect(open(container)).toEqual([false, false, false, false]);
    // The caution comes before what it is about.
    const list = container.querySelector(".issue-list")!;
    expect(screen.getByText("A caution.").compareDocumentPosition(list)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("has no automated axe violations with a match and the lists shown", async () => {
    const { container } = render(
      <main>
        <h1>Synthetic column fixture</h1>
        <h2>Issues and Passages</h2>
        <ListedIssues
          matched={[{ entry: ISSUE, why: "54 U.S.C. 306108" }]}
          notes={["A caution."]}
          issues={[OTHER, ISSUE]}
          measures={[MEASURE]}
          help="Help words."
          body={body}
        />
        <CitedIssues hits={HITS} partly={false} body={body} />
      </main>,
    );
    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations.map(({ id, help }) => ({ id, help }))).toEqual(
      [],
    );
  });
});
