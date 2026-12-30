// The issues and bills the reviewed table lists (config/issues.v1.json), as
// closed disclosures: opening one sends nothing. Shown in the third column
// when no document is open, and above an opened document's passages for the
// entries it cites or names. An entry comes up by a citation (D-164) or by a
// listed name (D-203), and what brought it up is always said.
import type { ComponentChildren } from "preact";
import { COPY } from "../../src/demo/copy";
import { issues as I } from "../../src/demo/copy/issues";
import type { EntryMatch, NameMatch } from "../../src/demo/issue-match";
import type { TableEntry } from "../../src/demo/issues";

export interface IssueItem {
  readonly entry: TableEntry;
  /** The citation or name that brought the entry up, and what states it. */
  readonly why?: string;
}

/** An entry's facts and search button. `place` tells apart an entry shown in two lists. */
type Body = (entry: TableEntry, place: string) => ComponentChildren;

function Items({
  items,
  body,
  labelledBy,
  openFirst = false,
}: {
  items: readonly IssueItem[];
  body: Body;
  labelledBy: string;
  /** Only for entries the reader chose: the latest is open. */
  openFirst?: boolean;
}) {
  // Otherwise closed: an entry that opened by itself would push a document's
  // passages out of view, and close or move under the reader as results arrive.
  return (
    <ul class="issue-list" aria-labelledby={labelledBy}>
      {items.map(({ entry, why }, index) => (
        <li key={entry.id}>
          <details open={openFirst && index === 0}>
            <summary>
              {entry.label}{" "}
              {entry.reviewerRole === "pending" && (
                <span class="help">{COPY.example.draft}. </span>
              )}
              {why && <span class="help">{why}</span>}
            </summary>
            <div class="issue-body">{body(entry, labelledBy)}</div>
          </details>
        </li>
      ))}
    </ul>
  );
}

/** The third column with no document open. The two lists below the matches stay whole, so nothing in them moves. */
export function ListedIssues({
  matched,
  notes,
  issues,
  measures,
  chosen = null,
  help,
  body,
}: {
  matched: readonly IssueItem[];
  /** What the match cannot show, or that nothing matched. */
  notes: readonly string[];
  issues: readonly TableEntry[];
  measures: readonly TableEntry[];
  /** By Issue mode: what the reader chose, latest first, in place of the two full lists. */
  chosen?: readonly TableEntry[] | null;
  /** What pressing a search inside an entry does. */
  help: string;
  body: Body;
}) {
  const said = notes.map((note) => (
    <p class="help" key={note}>
      {note}
    </p>
  ));
  const groups = [
    ["listed-issues-h", I.listedTitle, issues],
    ["listed-bills-h", I.billsTitle, measures],
  ] as const;
  const meaning = <p class="help">{I.whatIsAnIssue}</p>;
  return (
    <div class="listed-issues">
      {!chosen?.length && meaning}
      {!chosen && <p class="help">{I.comesUp}</p>}
      {chosen && (
        <section>
          <h3 id="chosen-issues-h">{I.picker.chosenTitle}</h3>
          {chosen.length > 0 ? (
            <Items
              items={chosen.map((entry) => ({ entry }))}
              body={body}
              labelledBy="chosen-issues-h"
              openFirst
            />
          ) : (
            <p class="help">{I.picker.noneChosen}</p>
          )}
        </section>
      )}
      {matched.length > 0 ? (
        <section>
          <h3 id="matched-issues-h">{I.matchedTitle}</h3>
          {said}
          <Items items={matched} body={body} labelledBy="matched-issues-h" />
        </section>
      ) : (
        said
      )}
      {!chosen &&
        groups.map(
          ([id, title, entries]) =>
            entries.length > 0 && (
              <section key={id}>
                <h3 id={id}>{title}</h3>
                <Items
                  items={entries.map((entry) => ({ entry }))}
                  body={body}
                  labelledBy={id}
                />
              </section>
            ),
        )}
      <p id="issue-help" class="help">
        {help}
      </p>
      {/* What the reader chose comes first; what an issue is stays on the page. */}
      {!!chosen?.length && meaning}
    </div>
  );
}

/** The listed issues an opened document's text cites or its title names, or that none came up. */
export function CitedIssues({
  hits,
  named = [],
  partly,
  body,
}: {
  hits: readonly EntryMatch[];
  /** Listed names in the document's title. */
  named?: readonly NameMatch[];
  /** Some of the text's citations did not reach the page. */
  partly: boolean;
  body: Body;
}) {
  const items = [...new Set([...hits, ...named].map((hit) => hit.entry))].map(
    (entry) => ({
      entry,
      why: [
        ...hits
          .filter((hit) => hit.entry === entry)
          .flatMap((hit) =>
            hit.matches.map((m) => I.citedAt(m.identifier.label, m.count)),
          ),
        ...named.filter((n) => n.entry === entry).map((n) => I.inTitle(n.name)),
      ].join("; "),
    }),
  );
  return (
    <section class="cited-issues" aria-labelledby="cited-issues-h">
      <h3 id="cited-issues-h">{I.citedTitle}</h3>
      {items.length > 0 ? (
        <>
          <p class="help">{I.citedHelp}</p>
          <Items labelledBy="cited-issues-h" items={items} body={body} />
          <p id="issue-help" class="help">
            {I.citedSearchHelp}
          </p>
        </>
      ) : (
        <p class="help">{I.citedNone}</p>
      )}
      {partly && <p class="help">{I.citedPartly}</p>}
    </section>
  );
}
