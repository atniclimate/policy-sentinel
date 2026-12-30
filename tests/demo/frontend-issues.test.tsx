// The issue table on the page (D-163 to D-165), with a synthetic table in
// place of config/issues.v1.json, which ships only the two rows D-171 allows
// until the Nation-name list is complete (D-168).
import { cleanup, render, waitFor, within } from "@testing-library/preact";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadSources, readPolicy, search } from "../../demo/api";
import { App } from "../../demo/main";
import { COPY } from "../../src/demo/copy";
import { chain } from "../../src/demo/copy/chain";
import type { IssueFile } from "../../src/demo/issues";
import { citationsInText } from "../../src/demo/links";
import type { DemoCitation } from "../../src/demo/types";
import { citation, policy, searchResult, sources } from "./frontend-fixtures";

const TABLE = vi.hoisted((): IssueFile => ({
  $schema: "../schemas/issues.schema.v1.json",
  schemaVersion: "1.0.0",
  artifactType: "issues",
  entries: [
    {
      kind: "issue",
      id: "sample-review",
      label: "Sample review consultation",
      names: [
        {
          name: "Sample review",
          basis: "people_use",
          reviewedOn: "2099-01-01",
        },
      ],
      restsOn: [
        {
          kind: "cfr",
          id: "36 CFR 800",
          label: "36 CFR Part 800",
          url: "https://www.govinfo.gov/link/cfr/36/800",
          stated: "PART 800",
          readOn: "2099-01-01",
        },
        {
          kind: "public_law",
          id: "Pub. L. 93-638",
          label: "Pub. L. 93-638",
          url: "https://www.govinfo.gov/link/plaw/93/public/638",
          stated: "Public Law 93-638",
          readOn: "2099-01-01",
        },
      ],
      searches: [
        {
          group: "policy",
          source: "federal-register",
          query: "36 CFR 800",
          match: "cfr",
          auto: true,
        },
      ],
      reviewedOn: "2099-01-01",
      reviewerRole: "owner",
    },
    {
      kind: "measure",
      id: "sample-act",
      label: "Sample Permitting Act",
      names: [{ name: "SPA", basis: "people_use", reviewedOn: "2099-01-01" }],
      identifiers: [
        {
          kind: "bill",
          id: "s 9999 119",
          label: "S. 9999 (119th Congress)",
          url: "https://www.govinfo.gov/app/details/BILLS-119s9999is",
          stated: "Sample Permitting Act",
          readOn: "2099-01-01",
        },
      ],
      provisions: [
        {
          issue: "sample-review",
          bill: "s 9999 119",
          version: "Introduced in Senate",
          section: "7",
          heading: "SEC. 7. SAMPLE REVIEW.",
          url: "https://www.govinfo.gov/content/pkg/BILLS-119s9999is/html/BILLS-119s9999is.htm",
          readOn: "2099-01-01",
          basis: "cites",
          cites: ["36 CFR 800"],
          reviewedOn: "2099-01-01",
        },
      ],
      searches: [
        {
          group: "legislation",
          source: "congress",
          query: "s 9999 119",
          auto: true,
        },
      ],
      reviewedOn: "2099-01-01",
      reviewerRole: "owner",
    },
  ],
}));

vi.hoisted(() => {
  vi.stubGlobal("__APP_VERSION__", "test-version");
});
vi.mock("../../config/issues.v1.json", () => ({ default: TABLE }));
vi.mock("../../demo/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../demo/api")>()),
  loadSources: vi.fn(),
  readPolicy: vi.fn(),
  search: vi.fn(),
}));
vi.mock("../../demo/pdf-fonts", () => ({
  loadPdfFonts: vi.fn(),
  loadPdfSeal: vi.fn(),
}));
vi.mock("../../src/demo/pdf", () => ({ buildPdf: vi.fn() }));

beforeEach(() => {
  vi.resetAllMocks();
  window.sessionStorage.clear();
  vi.mocked(loadSources).mockResolvedValue(sources);
  vi.mocked(search).mockResolvedValue(searchResult());
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("policy issues and bills on the page", () => {
  it("runs a bill's searches and lists its issue with the section and why", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    const ui = within(container.querySelector(".screen-only") as HTMLElement);
    const chip = await ui.findByRole("button", {
      name: "Search this bill: Sample Permitting Act",
    });
    await waitFor(() => expect(chip).toHaveAttribute("aria-disabled", "false"));
    await user.click(chip);
    await waitFor(() => expect(search).toHaveBeenCalled());
    // The bill's own lookup, sent to Congress.gov whatever is checked.
    expect(
      vi.mocked(search).mock.calls.map(([source, query]) => [source, query]),
    ).toEqual([["congress", "s 9999 119"]]);
    const header = container.querySelector(".submitted-search") as HTMLElement;
    expect(header).toHaveTextContent("Bill searches: Sample Permitting Act");
    expect(header).toHaveTextContent("Issues listed with this bill");
    expect(header).toHaveTextContent(
      "S. 9999 (119th Congress), Introduced in Senate, section 7: SEC. 7. SAMPLE REVIEW.",
    );
    expect(header).toHaveTextContent(
      "The section's own text cites 36 CFR Part 800 (read 2099-01-01).",
    );
    expect(header).toHaveTextContent(
      "SPA (a name people use; no official page is recorded for it)",
    );
    expect(
      within(header).getByRole("button", {
        name: "Search this issue: Sample review consultation",
      }),
    ).toBeInTheDocument();
  });

  /** Runs a typed search and returns the page's screen half. */
  async function searched(query: string, results: DemoCitation[]) {
    vi.mocked(search).mockResolvedValue(searchResult(results, query));
    const user = userEvent.setup();
    const { container } = render(<App />);
    const shell = container.querySelector(".screen-only") as HTMLElement;
    const ui = within(shell);
    const submit = ui.getByRole("button", { name: "Search" });
    await waitFor(() =>
      expect(submit).toHaveAttribute("aria-disabled", "false"),
    );
    await user.type(ui.getByRole("combobox", { name: "Search terms" }), query);
    await user.click(submit);
    await ui.findByText(/^\d+ documents? listed\.$/);
    const column = shell.querySelector(".pane-issues") as HTMLElement;
    return { user, ui, shell, column };
  }

  it("lists every issue and bill before any search, and opening one sends nothing", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    const column = container.querySelector(".pane-issues") as HTMLElement;
    expect(column).toHaveTextContent(COPY.whatIsAnIssue);
    for (const name of ["Sample review consultation", "Sample Permitting Act"])
      await user.click(within(column).getByText(name, { selector: "summary" }));
    expect(within(column).getAllByText(/36 CFR Part 800/)).not.toHaveLength(0);
    expect(search).not.toHaveBeenCalled();
    expect(readPolicy).not.toHaveBeenCalled();
  });

  it("brings up an issue by the citation typed and the citation a result states, and says which", async () => {
    const { ui, column, user, shell } = await searched("36 CFR 800", [
      { ...citation(), cfrRefs: [{ title: 36, part: "800" }] },
      citation("2099-00002", "Another Policy"),
    ]);
    expect(
      within(column).getByRole("heading", { name: COPY.matchedTitle }),
    ).toBeInTheDocument();
    const [entry] = column.querySelectorAll("details");
    expect(entry).toHaveTextContent("Sample review consultation");
    expect(entry).toHaveTextContent("36 CFR Part 800, named in the search");
    expect(entry).toHaveTextContent(
      COPY.example.sharedRow("36 CFR Part 800", 1),
    );
    expect(entry.open).toBe(false);
    expect(within(column).getByText(COPY.matchedHelp)).toBeInTheDocument();
    // Its bill section names the act, and says it changes nothing cited here.
    expect(entry).toHaveTextContent(
      "Sample Permitting Act: S. 9999 (119th Congress).",
    );
    expect(entry).toHaveTextContent(COPY.example.withSectionsHelp);
    // One line in Results says what came up and why, in the announced status.
    const status = shell.querySelector('.pane-results [role="status"]');
    expect(status).toHaveTextContent(
      `${COPY.matchedLine} Sample review consultation (36 CFR Part 800, named in the search;`,
    );
    expect(status).not.toHaveTextContent(COPY.example.sharedNameCaution);
    await user.click(ui.getByRole("button", { name: COPY.showInIssues }));
    expect(shell).toHaveAttribute("data-pane", "issues");
    expect(column).toHaveFocus();
  });

  it("brings up an issue by a name typed or in a result's title, and says which", async () => {
    const { column } = await searched("sample review consultation", [
      citation("2099-00001", "Sample review consultation"),
      citation("2099-00002", "Another Policy"),
    ]);
    const [entry] = column.querySelectorAll("details");
    expect(entry).toHaveTextContent(
      "Sample review consultation, named in the search",
    );
    expect(entry).toHaveTextContent(
      "Sample review consultation, in the title of 1 result",
    );
    expect(column).toHaveTextContent(COPY.matchedHelp);
  });

  it("says what was compared when nothing matches", async () => {
    const { ui, column } = await searched("river water", [
      citation("2099-00001", "River Policy"),
      citation("2099-00002", "Another Policy"),
    ]);
    expect(column).toHaveTextContent(COPY.matchedNone(true));
    expect(
      within(column).queryByRole("heading", { name: COPY.matchedTitle }),
    ).toBeNull();
    expect(ui.queryByRole("button", { name: COPY.showInIssues })).toBeNull();
  });

  it("says once why a typed search listed its rows, and only the filters that were set", async () => {
    const { shell } = await searched("river water", [
      citation(),
      citation("2099-00002", "Another Policy"),
    ]);
    const results = shell.querySelector(".pane-results") as HTMLElement;
    expect(results.textContent!.split(COPY.whyShownLabel)).toHaveLength(2);
    expect(results.querySelector(".result")).not.toHaveTextContent(
      COPY.whyShownLabel,
    );
    expect(results).not.toHaveTextContent(COPY.noDateRange);
  });

  it("leads an opened document with the listed issues its own text cites, and leads back to the list", async () => {
    const { ui, column, user } = await searched("river water", [
      citation(),
      citation("2099-00002", "Another Policy"),
    ]);
    const read = policy();
    vi.mocked(readPolicy).mockResolvedValue({
      ...read,
      chain: citationsInText(
        [{ locator: "/p[1]", text: "The agency followed 36 CFR part 800." }],
        read.citation,
      ),
    });
    await user.click(
      ui.getByRole("button", {
        name: "Show passages for Example Water Policy",
      }),
    );
    const cited = await within(column).findByRole("heading", {
      name: COPY.citedTitle,
    });
    expect(column).toHaveTextContent("36 CFR Part 800, cited at 1 place");
    const passages = within(column).getByRole("heading", {
      name: COPY.passagesTitle,
    });
    expect(cited.compareDocumentPosition(passages)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    await user.click(
      within(column).getByRole("button", { name: COPY.backToIssues }),
    );
    expect(column).toHaveTextContent(COPY.whatIsAnIssue);
    expect(column).toHaveFocus();
  });

  it("keeps the name caution beside a match when the search holds a Tribe's name", async () => {
    const { shell } = await searched("Example Tribe 36 CFR 800", [
      citation(),
      citation("2099-00002", "Another Policy"),
    ]);
    expect(
      shell.querySelector('.pane-results [role="status"]'),
    ).toHaveTextContent(COPY.example.sharedNameCaution);
  });

  it("says results found only by a name were not compared, even when one states a listed citation", async () => {
    const { column } = await searched("Example Tribe", [
      { ...citation(), cfrRefs: [{ title: 36, part: "800" }] },
    ]);
    expect(column).toHaveTextContent(COPY.matchedNames);
    expect(column).not.toHaveTextContent(COPY.matchedNone(true));
  });

  it("brings up an issue by a chosen citation that sends no search", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    const ui = within(container.querySelector(".screen-only") as HTMLElement);
    await waitFor(() =>
      expect(ui.getByRole("button", { name: "Search" })).toHaveAttribute(
        "aria-disabled",
        "false",
      ),
    );
    const box = ui.getByRole("combobox", { name: "Search terms" });
    await user.type(box, "Pub. L. 93-638");
    const [law] = ui
      .getAllByRole("option")
      .filter((option) => !option.textContent!.startsWith("Issue:"));
    await user.click(law);
    const column = container.querySelector(".pane-issues") as HTMLElement;
    await within(column).findByRole("heading", { name: COPY.matchedTitle });
    expect(column.querySelector("details")).toHaveTextContent(
      "Pub. L. 93-638, named in the search",
    );
    expect(search).not.toHaveBeenCalled();
  });

  it("marks the issue whose searches are running by what its results state, and names it once in Results", async () => {
    vi.mocked(search).mockResolvedValue(
      searchResult([{ ...citation(), cfrRefs: [{ title: 36, part: "800" }] }]),
    );
    const user = userEvent.setup();
    const { container } = render(<App />);
    const column = container.querySelector(".pane-issues") as HTMLElement;
    const button = within(column).getByRole("button", {
      name: "Search this issue: Sample review consultation",
    });
    await waitFor(() =>
      expect(button).toHaveAttribute("aria-disabled", "false"),
    );
    await user.click(button);
    await within(column).findByRole("heading", { name: COPY.matchedTitle });
    expect(column.querySelector("details")).toHaveTextContent(
      COPY.example.sharedRow("36 CFR Part 800", 1),
    );
    expect(container.querySelector(".pane-results")).not.toHaveTextContent(
      COPY.matchedLine,
    );
  });

  it("gives the reason beside the one search that is off, not beside the others", async () => {
    vi.mocked(loadSources).mockResolvedValue(
      sources.map((source) =>
        source.id === "congress"
          ? { ...source, status: "not_available" as const }
          : source,
      ),
    );
    const { container } = render(<App />);
    const column = container.querySelector(".pane-issues") as HTMLElement;
    const button = (name: string) =>
      within(column).getByRole("button", { name });
    const works = button("Search this issue: Sample review consultation");
    await waitFor(() =>
      expect(works).toHaveAttribute("aria-disabled", "false"),
    );
    const off = button("Search this bill: Sample Permitting Act");
    expect(off).toHaveAttribute("aria-disabled", "true");
    expect(off).toHaveAccessibleDescription(COPY.example.off);
    expect(works).toHaveAccessibleDescription(COPY.example.help);
  });

  it("never says an unread text cites nothing, and links to the source", async () => {
    const { ui, column, user } = await searched("river water", [
      { ...citation(), textAvailable: false },
      citation("2099-00002", "Another Policy"),
    ]);
    await user.click(
      ui.getByRole("button", {
        name: "Show linked records for Example Water Policy",
      }),
    );
    expect(column).toHaveTextContent(chain.inTextNoText);
    expect(column).not.toHaveTextContent(COPY.citedNone);
    expect(
      within(column).getByRole("link", { name: COPY.openOfficial }),
    ).toHaveAttribute("href", citation().officialUrl);
  });

  it("opens a list to choose from in By Issue, and shows what was chosen without sending anything", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    const ui = within(container.querySelector(".screen-only") as HTMLElement);
    const column = container.querySelector(".pane-issues") as HTMLElement;
    await user.click(ui.getByRole("tab", { name: "By Issue" }));
    expect(ui.queryByRole("combobox", { name: "Search terms" })).toBeNull();
    expect(column).toHaveTextContent(COPY.picker.noneChosen);
    // Typing shortens the list; Enter chooses the last one left.
    const find = ui.getByRole("searchbox", { name: COPY.picker.findLabel });
    await user.type(find, "sample review{Enter}");
    const box = ui.getByRole("checkbox", {
      name: "Sample review consultation",
    });
    expect(box).toBeChecked();
    expect(column.querySelector("details")).toHaveAttribute("open");
    expect(column).toHaveTextContent("36 CFR Part 800");
    // A second choice opens on top; the first closes and stays.
    await user.clear(find);
    await user.click(
      ui.getByRole("checkbox", { name: "Sample Permitting Act" }),
    );
    const picked = () => [
      ...column.querySelectorAll<HTMLDetailsElement>(
        ".issue-list > li > details",
      ),
    ];
    const chosen = picked();
    expect(chosen.map((item) => item.open)).toEqual([true, false]);
    expect(chosen[0]).toHaveTextContent("Sample Permitting Act");
    await user.click(
      box.isConnected
        ? box
        : ui.getByRole("checkbox", { name: "Sample review consultation" }),
    );
    expect(picked()).toHaveLength(1);
    expect(search).not.toHaveBeenCalled();
    expect(readPolicy).not.toHaveBeenCalled();
    // Only the mode is in the address, and the search box comes back.
    expect(window.location.hash).toBe("#mode=issues");
    await user.click(ui.getByRole("tab", { name: "Research" }));
    expect(
      ui.getByRole("combobox", { name: "Search terms" }),
    ).toBeInTheDocument();
    window.history.replaceState(null, "", "/");
  });

  it("says when the By Issue list holds nothing for the words typed", async () => {
    window.history.replaceState(null, "", "/#mode=issues");
    const user = userEvent.setup();
    const { container } = render(<App />);
    const ui = within(container.querySelector(".screen-only") as HTMLElement);
    await user.type(
      ui.getByRole("searchbox", { name: COPY.picker.findLabel }),
      "zzzz{Enter}",
    );
    expect(ui.getByText(COPY.picker.noneShown)).toBeInTheDocument();
    expect(ui.queryAllByRole("checkbox")).toHaveLength(0);
    window.history.replaceState(null, "", "/");
  });
});
