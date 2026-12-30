import type {
  DemoPolicyResponse,
  DemoSearchResponse,
  DemoSource,
  DemoErrorResponse,
  DemoSearchOptions,
} from "../src/demo/types";
import { courtDocketReading } from "../src/demo/courts";
import {
  SearchCriteriaError,
  searchCriteria,
} from "../src/demo/search-contract";
import { grantsDetailValue } from "../src/demo/grants-authority";
import { LOCAL_API } from "../src/demo/mode";
import type { GrantsDetailResponse } from "../src/demo/grants-authority";
import {
  object,
  policyValue,
  policyValueV3,
  relatedValue,
  searchValue,
  sourcesValueV2,
} from "../src/demo/validation";
import type { RelatedRequest } from "../src/demo/validation";
import type { InTextGap } from "../src/demo/document";
export { policyId } from "../src/demo/validation";

const DEFAULT_API = "https://policy-sentinel-demo.atniclimate.workers.dev";
export const REQUEST_TIMEOUT_MS = 30_000;
const MAX_RESPONSE_BYTES = 2_000_000;

/** The service address. A local address may be given with ?api= for testing. */
export function apiBase(): string {
  try {
    const override = new URLSearchParams(window.location.search).get("api");
    if (override && LOCAL_API.test(override)) return override;
  } catch {
    /* use the default */
  }
  return DEFAULT_API;
}

export class ApiFailure extends Error {
  constructor(
    message: string,
    readonly kind: "service" | "limited" | "source",
    readonly code: string | null = null,
    readonly httpStatus: number | null = null,
    readonly status: DemoErrorResponse["status"] | null = null,
  ) {
    super(message);
    this.name = "ApiFailure";
  }
}

async function readJson(response: Response): Promise<unknown> {
  const declared = Number(response.headers.get("Content-Length"));
  if (declared > MAX_RESPONSE_BYTES) {
    await response.body?.cancel().catch(() => undefined);
    throw new Error("Invalid response body");
  }
  if (!response.body) throw new Error("Invalid response body");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_RESPONSE_BYTES) throw new Error("Response is too large");
      chunks.push(value);
    }
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    throw error;
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

/** A GET, or a POST of `post` as JSON when given (search words never go in the address). */
async function get<T>(
  path: string,
  validate: (value: unknown) => T,
  signal?: AbortSignal,
  post?: Record<string, string>,
): Promise<T> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener("abort", abort, { once: true });
  if (signal?.aborted) abort();
  const timeout = setTimeout(abort, REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${apiBase()}${path}`, {
      ...(post
        ? {
            method: "POST",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            body: JSON.stringify(post),
          }
        : { headers: { Accept: "application/json" } }),
      signal: controller.signal,
    });
    let body: Record<string, unknown>;
    try {
      body = object(await readJson(response));
    } catch (error) {
      if (response.status === 429)
        throw new ApiFailure("limited", "limited", null, 429);
      throw error;
    }
    if (!response.ok || body.ok === false) {
      throw new ApiFailure(
        typeof body.message === "string" && body.message.length <= 2000
          ? body.message
          : "The source did not answer.",
        response.status === 429 ? "limited" : "source",
        typeof body.error === "string" && /^[a-z_]{1,80}$/.test(body.error)
          ? body.error
          : null,
        response.status,
        ["live", "key_pending", "not_available", "unknown", "error"].includes(
          String(body.status),
        )
          ? (body.status as DemoErrorResponse["status"])
          : null,
      );
    }
    return validate(body);
  } catch (error) {
    if (error instanceof ApiFailure) throw error;
    throw new ApiFailure("service", "service");
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
  }
}

/** The version 2 catalog, which adds court cases; the plain catalog stays for ATNI-ResIST. */
export function loadSources(signal?: AbortSignal): Promise<DemoSource[]> {
  return get("/api/sources?version=2", sourcesValueV2, signal);
}

export async function search(
  source: string,
  query: string,
  page: number,
  signal?: AbortSignal,
  options?: DemoSearchOptions,
): Promise<DemoSearchResponse> {
  try {
    searchCriteria(source, query, page, options);
  } catch (error) {
    throw new ApiFailure(
      error instanceof Error ? error.message : "Invalid search.",
      "source",
      error instanceof SearchCriteriaError ? error.code : "bad_query",
      400,
      "error",
    );
  }
  const params = new URLSearchParams({ source, q: query, page: String(page) });
  if (options) {
    params.set("searchVersion", String(options.version ?? 1));
    if (options.match && options.match !== "text")
      params.set("match", options.match);
    if (options.documentType) params.set("documentType", options.documentType);
    if (options.eligibility) params.set("eligibility", options.eligibility);
    if (options.agency) params.set("agency", options.agency);
    if (options.topic) params.set("topic", options.topic);
    if (options.dateFrom !== null) params.set("dateFrom", options.dateFrom);
    if (options.dateTo !== null) params.set("dateTo", options.dateTo);
    if (options.continuation !== null)
      params.set("continuation", JSON.stringify(options.continuation));
    // A docket lookup names its court in the query; the Worker takes it apart too.
    const court =
      source === "govinfo-courts" && options.match === "court_docket"
        ? courtDocketReading(query)?.court
        : undefined;
    if (court) params.set("court", court);
  }
  return get(
    "/api/search",
    (value) => searchValue(value, source, query, page, options),
    signal,
    Object.fromEntries(params),
  );
}

/** Sources whose policy read asks for version 3, which adds the chain rows found in the text. */
export const POLICY_V3 = new Set(["federal-register", "washington"]);

/**
 * Why an opened record's in-text section has no rows, for the panel and every
 * export alike, or null when the read carries them. A version 3 read always
 * carries chain, so version 3 without it is a saved copy (restoreReport keeps
 * the version, never the rows); no version is an answer from a Worker before
 * version 3, or a copy saved from one, which never checked the text. No read
 * at all says so too: an unread text never reads as one that cites nothing.
 */
export function inTextGap(
  sourceId: string,
  policy: DemoPolicyResponse | null | undefined,
): InTextGap | null {
  if (!policy) return "inTextNoText";
  if (!POLICY_V3.has(sourceId) || policy.chain) return null;
  return policy.version === 3 ? "inTextNotKept" : "inTextNotRead";
}

export function readPolicy(
  source: string,
  id: string,
  signal?: AbortSignal,
): Promise<DemoPolicyResponse> {
  const v3 = POLICY_V3.has(source);
  const params = new URLSearchParams({
    source,
    id,
    ...(v3 && { version: "3" }),
  });
  return get(
    `/api/policy?${params.toString()}`,
    (value) =>
      v3
        ? policyValueV3(value, { source, id })
        : policyValue(value, { source, id }),
    signal,
  );
}

/** One Grants.gov opportunity record, by the digits its official address ends in. */
export function readGrantsDetail(
  id: string,
  signal?: AbortSignal,
): Promise<GrantsDetailResponse> {
  const params = new URLSearchParams({ source: "grants", id });
  return get(
    `/api/policy?${params.toString()}`,
    (value) => {
      const detail = grantsDetailValue(value);
      if (!detail.citation.officialUrl.endsWith(`/${id}`))
        throw new Error("Grants.gov record does not match request");
      return detail;
    },
    signal,
  );
}

/** Related records on one press: GovInfo relations or Congress.gov related bills. */
export function readRelated(
  request: RelatedRequest,
  signal?: AbortSignal,
): Promise<ReturnType<typeof relatedValue>> {
  const params = new URLSearchParams(
    request.source === "congress"
      ? { source: "congress", bill: request.bill }
      : { source: "govinfo", id: request.id },
  );
  return get(
    `/api/related?${params.toString()}`,
    (value) => relatedValue(value, request),
    signal,
  );
}
