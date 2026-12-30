import { useState } from "preact/hooks";
import { focus as FOCUS } from "../../src/demo/copy/focus";
import type { Focus, FocusRow } from "../../src/demo/focus";

/** A search the reader can run from the page; `ready` is false when no source it needs is available. */
export interface FocusSearch {
  readonly label: string;
  readonly ready: boolean;
  readonly run: () => void;
}

/**
 * One law read beside other law, cases, and guidance. It shows bundled,
 * hand-written text and sends nothing itself; a search runs only when pressed.
 */
export function FocusView({
  focus,
  shareUrl,
  lawSearch,
  searchesFor,
  onClose,
}: {
  focus: Focus;
  shareUrl: string;
  lawSearch: FocusSearch | null;
  searchesFor: (topicId: string) => readonly FocusSearch[];
  onClose: () => void;
}) {
  const [copied, setCopied] = useState("");
  const source = (id: string) => focus.sources.find((s) => s.id === id);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(FOCUS.copied);
    } catch {
      setCopied(FOCUS.copyFailed(shareUrl));
    }
  }

  const link = (id: string) => {
    const item = source(id);
    return (
      item && (
        <>
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            {item.label}
          </a>
          , {item.publisher} ({FOCUS.read(item.readOn)})
        </>
      )
    );
  };

  const searchChips = (searches: readonly FocusSearch[]) => (
    <ul class="chips">
      {searches.map((search) => (
        <li key={search.label}>
          <button
            type="button"
            class="chip"
            aria-disabled={!search.ready}
            onClick={() => search.ready && search.run()}
          >
            {search.label}
          </button>
        </li>
      ))}
    </ul>
  );

  const row = (item: FocusRow, index: number) => (
    <li key={index}>
      <p class="focus-where">{item.where}</p>
      {item.quote && (
        <blockquote data-verbatim="quote">{item.quote}</blockquote>
      )}
      {item.note && <p>{item.note}</p>}
      <p class="help">{link(item.source)}</p>
    </li>
  );

  return (
    <div class="focus">
      <p class="focus-citation">{focus.citation}</p>
      <p>{focus.summary}</p>
      <p class="help">{FOCUS.limits}</p>
      <p class="focus-actions">
        <button type="button" class="btn" onClick={() => void copyLink()}>
          {FOCUS.copyLink}
        </button>
        <button type="button" class="btn" onClick={onClose}>
          {FOCUS.close}
        </button>
      </p>
      <p class="live" role="status" aria-live="polite">
        {copied}
      </p>
      {lawSearch && searchChips([lawSearch])}

      <h3 class="eyebrow">{FOCUS.topics}</h3>
      {focus.topics.map((topic, index) => {
        const searches = searchesFor(topic.id);
        return (
          <details key={topic.id} class="focus-topic" open={index === 0}>
            <summary>
              <h4>{topic.heading}</h4>{" "}
              <span class="help">{FOCUS.passages(topic.rows.length)}</span>
            </summary>
            <p>{topic.lead}</p>
            <ul class="focus-rows">{topic.rows.map(row)}</ul>
            <h5>{FOCUS.questions}</h5>
            <ul class="focus-questions">
              {topic.questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
            {searches.length > 0 && (
              <>
                <h5>{FOCUS.searches}</h5>
                {searchChips(searches)}
              </>
            )}
          </details>
        );
      })}

      <h3 class="eyebrow">{FOCUS.dates}</h3>
      <p class="help">{FOCUS.datesHelp}</p>
      <ul class="focus-rows">
        {focus.dates.map((item) => (
          <li key={`${item.date}:${item.source}`}>
            <p>
              <time class="mono" dateTime={item.date}>
                {item.date}
              </time>
              {item.basis === "counted" && ` (${FOCUS.counted})`}: {item.text}
            </p>
            <p class="help">{link(item.source)}</p>
          </li>
        ))}
      </ul>

      <h3 class="eyebrow">{FOCUS.reading}</h3>
      <p class="help">{FOCUS.readingHelp}</p>
      <ul class="focus-reading">
        {focus.reading.map((id) => (
          <li key={id}>{link(id)}</li>
        ))}
      </ul>
    </div>
  );
}
