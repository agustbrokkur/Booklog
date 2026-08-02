import type { MediaType } from "../models/library.model.ts";
import type { EntrySource } from "../models/entry.model.ts";
import { readSettings } from "../utils/fileUtils.ts";

const HARDCOVER_ENDPOINT = "https://api.hardcover.app/v1/graphql";
const REQUEST_TIMEOUT_MS = 15000;

// The `search` query is Typesense-backed and returns a raw JSON blob per result rather than a
// typed GraphQL object — see https://docs.hardcover.app/api/guides/Searching/. Field names below
// come straight from that page; not every field is guaranteed present on every result.
const SEARCH_QUERY = `
query SearchBooks($query: String!, $perPage: Int!, $page: Int!) {
    search(query: $query, query_type: "Book", per_page: $perPage, page: $page) {
        results
    }
}`;

type HardcoverBookResult = {
    id?: number | string;
    slug?: string;
    title?: string;
    subtitle?: string;
    description?: string;
    author_names?: string[];
    isbns?: string[];
    series_names?: string[];
    pages?: number;
    release_year?: number;
    rating?: number;
    ratings_count?: number;
    genres?: string[];
    tags?: string[];
    image?: { url?: string };
    cached_image?: { url?: string };
};

/** `search.results` is the raw Typesense envelope, not a flat array — actual books live at `hits[].document`. */
type HardcoverSearchResults = {
    hits?: { document: HardcoverBookResult }[];
};

/** No `printType` equivalent — always null, kept only so callers can treat every provider's candidates uniformly. */
export type SourceCandidate = EntrySource & { printType: string | null; authors: string[] };

export function toEntrySource(candidate: SourceCandidate): EntrySource {
    const { printType: _printType, authors: _authors, ...source } = candidate;
    return source;
}

// Hardcover's `subtitle` is sometimes already folded into `title` (e.g. title "Mistborn: The Final
// Empire" with subtitle "The Final Empire") — only append it when it isn't already there.
function combineTitle(title: string | undefined, subtitle: string | undefined): string {
    const base = title ?? "";
    if (!subtitle || base.toLowerCase().includes(subtitle.toLowerCase())) return base;
    return `${base}: ${subtitle}`;
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// Every Hardcover call funnels through this one promise chain so manual search and batch jobs
// share a single throttle and never combine into a burst against Hardcover's rate limit.
let queue: Promise<void> = Promise.resolve();
let lastCallAt = 0;

function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = queue.then(async () => {
        const intervalMs = 60000 / Math.max(1, readSettings().hardcoverRequestsPerMinute);
        const wait = lastCallAt + intervalMs - Date.now();
        if (wait > 0) await sleep(wait);
        lastCallAt = Date.now();
        return task();
    });
    queue = run.then(
        () => undefined,
        () => undefined, // keep the chain alive even if a task throws
    );
    return run;
}

function mapToCandidate(result: HardcoverBookResult, index: number): SourceCandidate {
    return {
        provider: "hardcover",
        externalId: String(result.id ?? result.slug ?? `search-result-${index}`),
        fetchedAt: Date.now(),
        title: combineTitle(result.title, result.subtitle),
        synopsis: result.description ?? "",
        publisher: null, // not exposed on the search index — only on individual editions
        subjects: (result.genres?.length ? result.genres : result.tags) ?? [],
        // Field name for the cover on search results isn't documented — try both plausible shapes.
        coverUrl: result.image?.url ?? result.cached_image?.url ?? null,
        isbn: result.isbns?.[0] ?? null,
        pageCount: result.pages ?? null,
        // `rating` reads 0 for books with no ratings yet, not "rated zero" — treat that as unrated.
        communityRating: result.ratings_count ? (result.rating ?? null) : null,
        publishedDate: result.release_year ? Date.UTC(result.release_year, 0, 1) : null,
        printType: null,
        authors: result.author_names ?? [],
    };
}

async function request(query: string, apiKey: string): Promise<HardcoverSearchResults> {
    // Hardcover's account settings page gives you the whole header value (already prefixed
    // "Bearer ..."), not a bare token — accept either so pasting either form works.
    const authHeader = /^bearer\s/i.test(apiKey) ? apiKey : `Bearer ${apiKey}`;

    let res: Response;
    try {
        res = await fetch(HARDCOVER_ENDPOINT, {
            method: "POST",
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
            headers: {
                "Content-Type": "application/json",
                Authorization: authHeader,
                "User-Agent": "Booklog (personal backlog tracker)",
            },
            body: JSON.stringify({ query: SEARCH_QUERY, variables: { query, perPage: 20, page: 1 } }),
        });
    } catch (error: unknown) {
        if (error instanceof Error && error.name === "TimeoutError") {
            throw new Error(`Hardcover request timed out after ${REQUEST_TIMEOUT_MS / 1000}s`);
        }
        throw error;
    }

    if (res.status === 401) {
        throw new Error("Hardcover API key is invalid or expired — check Settings.");
    }
    if (res.status === 429) {
        throw new Error("Hardcover rate limit exceeded (60 requests/minute) — try again shortly.");
    }
    if (!res.ok) {
        throw new Error(`Hardcover request failed with status ${res.status}`);
    }

    const json = (await res.json()) as { data?: { search?: { results?: unknown } }; errors?: { message: string }[] };
    if (json.errors?.length) {
        throw new Error(json.errors[0].message);
    }

    // `results` is a jsonb column — Hasura usually returns it already parsed, but be defensive.
    const raw = json.data?.search?.results;
    return typeof raw === "string" ? (JSON.parse(raw) as HardcoverSearchResults) : ((raw as HardcoverSearchResults) ?? {});
}

export async function searchHardcover(query: string): Promise<SourceCandidate[]> {
    if (!query.trim()) return [];
    const apiKey = readSettings().hardcoverApiKey;
    if (!apiKey) return [];

    const parsed = await enqueue(() => request(query, apiKey));
    const hits = parsed.hits ?? [];
    return hits.map((hit, i) => mapToCandidate(hit.document, i));
}

/** Hardcover's own search ranking is already relevance-sorted and carries no format signal to refine against. */
export function pickBestMatch(candidates: SourceCandidate[], _mediaType: MediaType): SourceCandidate | null {
    return candidates[0] ?? null;
}
