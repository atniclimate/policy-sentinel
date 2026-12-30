// @vitest-environment node
// The focus pages (config/focus.v1.json): a closed schema, references that
// resolve, every string clear of the personal guard, no Nation named outside
// the official title of a case or treaty,
// no conclusion words in the notes (a word list; a person reads the rest), and searches that send
// only what the reader presses, within AUTO_REQUEST_BUDGET.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import { describe, expect, it } from "vitest";
import {
  isFullProbe,
  loadNationProbe,
  probeHashHit,
} from "../../scripts/demo-index/common.mjs";
import {
  AUTO_REQUEST_BUDGET,
  buildPlan,
  lookupReady,
} from "../../src/demo/discovery";
import { focusFromHash, focusUrl } from "../../src/demo/focus";
import type { FocusFile } from "../../src/demo/focus";
import { entryById } from "../../src/demo/issues";
import type { IssueFile } from "../../src/demo/issues";
import { maskProtectedSpans } from "../../src/demo/nation-mask";
import { personalPatternHits } from "../../src/demo/personal-guard";
import { nationNameBases } from "../support/nation-name-probes";

const read = (path: string) =>
  JSON.parse(readFileSync(resolve(process.cwd(), path), "utf8")) as unknown;
const file = read("config/focus.v1.json") as FocusFile;
const issues = read("config/issues.v1.json") as IssueFile;
const validate = new Ajv2020({
  strict: true,
  allErrors: true,
  strictRequired: false,
}).compile(read("schemas/focus.schema.v1.json") as Record<string, unknown>);
const LIVE = ["federal-register", "govinfo", "congress"];

function* strings(value: unknown, path = ""): Generator<[string, string]> {
  if (typeof value === "string") yield [path, value];
  else if (Array.isArray(value))
    for (const [i, v] of value.entries()) yield* strings(v, `${path}[${i}]`);
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value))
      yield* strings(v, `${path}.${k}`);
}

/** Policy Sentinel's own words: everything but verbatim quotes and source labels. */
const ownWords = file.focuses.flatMap((focus) => [
  focus.summary,
  ...focus.dates.map((d) => d.text),
  ...focus.topics.flatMap((t) => [
    t.heading,
    t.lead,
    ...t.questions,
    ...t.rows.map((r) => r.where),
    ...t.rows.flatMap((r) => (r.note ? [r.note] : [])),
  ]),
]);

describe("the focus pages", () => {
  it("validate strictly against the schema", () => {
    expect(validate(file), JSON.stringify(validate.errors)).toBe(true);
  });

  it("reject an unlisted host, a row with nothing to read, and a question that is a statement", () => {
    const [focus] = file.focuses;
    const [topic] = focus.topics;
    const withFocus = (over: object) => ({
      ...file,
      focuses: [{ ...focus, ...over }],
    });
    const [source] = focus.sources;
    for (const bad of [
      withFocus({ sources: [{ ...source, url: "https://example.org/x" }] }),
      withFocus({
        topics: [{ ...topic, rows: [{ source: "act", where: "Section 1" }] }],
      }),
      withFocus({
        topics: [{ ...topic, questions: ["The Act ends this right."] }],
      }),
    ])
      expect(validate(bad)).toBe(false);
  });

  it("name only sources, issues and a measure that exist, and use every source", () => {
    for (const focus of file.focuses) {
      const ids = focus.sources.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      const used = [
        ...focus.topics.flatMap((t) => t.rows.map((r) => r.source)),
        ...focus.dates.map((d) => d.source),
        ...focus.reading,
      ];
      expect(used.filter((id) => !ids.includes(id))).toEqual([]);
      expect(ids.filter((id) => !used.includes(id))).toEqual([]);
      expect(entryById(issues, focus.measure)?.kind).toBe("measure");
      for (const topic of focus.topics)
        for (const id of topic.issues ?? [])
          expect(entryById(issues, id)?.kind, id).toBe("issue");
      const topics = focus.topics.map((t) => t.id);
      expect(new Set(topics).size).toBe(topics.length);
    }
  });

  it("pass the personal guard and name a Nation only in an official case or treaty title", () => {
    const probe = loadNationProbe();
    expect(isFullProbe(probe)).toBe(true);
    const names = nationNameBases();
    // The Act's own words include "Indian Tribe" and "reservation", which the
    // mask covers in provider text, so the check here is for listed names: the
    // hashed list, and any span the plain list adds to the mask's own.
    const spans = (value: string, listed: readonly string[]) =>
      maskProtectedSpans(value, { names: listed }).spans;
    const titles = new Set(
      file.focuses.flatMap((focus) =>
        focus.sources
          .filter((s) => s.kind === "court" || s.kind === "law")
          .map((s) => s.label),
      ),
    );
    for (const [path, value] of strings(file)) {
      expect(personalPatternHits(value), path).toEqual([]);
      if (/\.sources\[\d+\]\.label$/.test(path) && titles.has(value)) continue;
      // The titles' own names, which the listed names do not all cover.
      if (!path.endsWith(".url"))
        expect(value, path).not.toMatch(
          /\b(?:Apache|Cherokee|Chippewa|Fort Yuma|Jicarilla|Kiowa|Klamath|La Jolla|Lakota|Lummi|Menominee|Mille Lacs|Navajos?|Nisqually|Ojibwe|Puyallup|Quechan|Sandia|Seminoles?|Sioux|Standing Rock|Tee-Hit-Ton|Tlingit|Yakamas?|Yakima)\b/i,
        );
      expect(probeHashHit(value, probe), path).toBe(false);
      expect(spans(value, names), path).toEqual(spans(value, []));
    }
    // The check does catch a listed name.
    expect(names.some((name) => probeHashHit(`Lands of ${name}`, probe))).toBe(
      true,
    );
  });

  it("use no conclusion words in Policy Sentinel's own text", () => {
    const conclusion =
      /\b(?:unconstitutional|unlawful|illegal|violates|invalid|overrules?|extinguish\w*|preempts?|guarantees?)\b/i;
    expect(ownWords.filter((text) => conclusion.test(text))).toEqual([]);
  });

  it("offer only searches that run automatically within budget once pressed", () => {
    for (const focus of file.focuses)
      for (const topic of focus.topics)
        for (const set of topic.searches ?? []) {
          const plan = buildPlan(
            { kind: "example", label: set.label },
            set.searches,
            { federal: [], live: LIVE },
          );
          expect(plan.lanes.length).toBeLessThanOrEqual(AUTO_REQUEST_BUDGET);
          for (const lane of plan.lanes) {
            expect(lane.skip, lane.id).toBeUndefined();
            expect(lookupReady(plan, lane), lane.id).toBe(true);
            expect(lane.name, lane.id).toBeUndefined();
          }
        }
  });
});

describe("the focus address", () => {
  it("opens only an id in the file", () => {
    expect(focusFromHash(file, "#focus=baaja")?.id).toBe("baaja");
    expect(focusFromHash(file, "#mode=grants&focus=baaja")?.id).toBe("baaja");
    expect(focusFromHash(file, "#focus=salmon")).toBeNull();
    expect(focusFromHash(file, "")).toBeNull();
  });

  it("shares the page and the id, and no search words or settings", () => {
    expect(
      focusUrl(
        "https://example.org/demo/?q=salmon&theme=light#mode=grants",
        file.focuses[0],
      ),
    ).toBe("https://example.org/demo/#focus=baaja");
  });
});
