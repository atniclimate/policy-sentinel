// The By Issue mode's list: every issue and bill in config/issues.v1.json,
// grouped by theme, narrowed as the reader types. Choosing one sends nothing
// and is not saved; the third column shows what was chosen, with its search.
import type { ComponentChildren } from "preact";
import { useMemo, useState } from "preact/hooks";
import { issues as I } from "../../src/demo/copy/issues";
import { issueFinder } from "../../src/demo/issue-match";
import type { IssueFile, TableEntry } from "../../src/demo/issues";

const P = I.picker;

/** The groups in reading order; an issue with no theme goes last. */
const GROUPS: readonly {
  readonly id: string;
  readonly title: string;
  readonly holds: (entry: TableEntry) => boolean;
}[] = [
  { id: "laws", title: I.billsTitle, holds: (e) => e.kind === "measure" },
  ...Object.entries(P.themes).map(([theme, title]) => ({
    id: theme,
    title,
    holds: (e: TableEntry) => e.kind === "issue" && e.theme === theme,
  })),
  {
    id: "other",
    title: P.otherTheme,
    holds: (e) => e.kind === "issue" && !e.theme,
  },
];

export function IssuePicker({
  table,
  chosen,
  quick,
  noteFor,
  onToggle,
  showChosen,
}: {
  table: IssueFile;
  /** Entry ids. */
  chosen: readonly string[];
  /** One law offered as a shortcut: it narrows the list to that law and its issues. */
  quick?: string;
  /** Which bill sections are listed with the entry, if any. */
  noteFor: (entry: TableEntry) => string;
  onToggle: (entry: TableEntry, on: boolean) => void;
  /** On a layout that hides the third column: the way to what was chosen. */
  showChosen?: ComponentChildren;
}) {
  const [find, setFind] = useState("");
  const finder = useMemo(() => issueFinder(table, P.themes), [table]);
  const shown = finder(find);
  const only = shown.length === 1 ? shown[0] : null;
  return (
    <div class="issue-picker">
      <label class="field" for="find-issue">
        {P.findLabel}
      </label>
      <input
        id="find-issue"
        type="search"
        value={find}
        autoComplete="off"
        spellcheck={false}
        maxLength={200}
        aria-describedby="find-issue-help"
        onInput={(e) => setFind((e.target as HTMLInputElement).value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || e.isComposing || !only) return;
          e.preventDefault();
          if (!chosen.includes(only.id)) onToggle(only, true);
        }}
      />
      <p id="find-issue-help" class="help">
        {P.findHelp}
      </p>
      {quick && (
        <button
          type="button"
          class="chip"
          aria-pressed={find === quick}
          onClick={() => setFind(find === quick ? "" : quick)}
        >
          {P.quick(quick)}
        </button>
      )}
      <p class="help" role="status">
        {shown.length
          ? P.shown(shown.length, table.entries.length)
          : P.noneShown}
      </p>
      {shown.some((entry) => entry.reviewerRole === "pending") && (
        <p class="help">{P.draftHelp}</p>
      )}
      {showChosen}
      {GROUPS.map(({ id, title, holds }) => {
        const entries = shown.filter(holds);
        return (
          entries.length > 0 && (
            <fieldset class="zone" key={id}>
              <legend class="eyebrow">{title}</legend>
              {entries.map((entry) => {
                const note = noteFor(entry);
                return (
                  <div key={entry.id}>
                    <label class="check">
                      <input
                        type="checkbox"
                        checked={chosen.includes(entry.id)}
                        aria-describedby={
                          note ? `issue-note-${entry.id}` : undefined
                        }
                        onChange={(e) =>
                          onToggle(
                            entry,
                            (e.target as HTMLInputElement).checked,
                          )
                        }
                      />
                      {entry.label}
                    </label>
                    {note && (
                      <p id={`issue-note-${entry.id}`} class="help">
                        {note}
                      </p>
                    )}
                  </div>
                );
              })}
            </fieldset>
          )
        );
      })}
    </div>
  );
}
