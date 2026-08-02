import type { MediaType } from "../models/library.model.ts";
import type { EntrySource } from "../models/entry.model.ts";
import { readSettings } from "../utils/fileUtils.ts";

const GOOGLE_BOOKS_ENDPOINT = "https://www.googleapis.com/books/v1/volumes";

type GoogleBooksIdentifier = { type: string; identifier: string };

type GoogleBooksVolume = {
    id: string;
    volumeInfo: {
        title?: string;
        subtitle?: string;
        authors?: string[];
        publisher?: string;
        publishedDate?: string; // "YYYY", "YYYY-MM", or "YYYY-MM-DD"
        description?: string;
        industryIdentifiers?: GoogleBooksIdentifier[];
        pageCount?: number;
        categories?: string[];
        averageRating?: number; // 0-5
        imageLinks?: { thumbnail?: string; smallThumbnail?: string; large?: string; extraLarge?: string };
        printType?: string; // "BOOK" | "MAGAZINE"
    };
};

export type SourceCandidate = EntrySource & { printType: string | null; authors: string[] };

/** Every field but the Google Books-only `printType` badge and `authors` (author lives on the Entry, not the cache) — the shape actually persisted onto an entry. */
export function toEntrySource(candidate: SourceCandidate): EntrySource {
    const { printType: _printType, authors: _authors, ...source } = candidate;
    return source;
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// Every Google Books call funnels through this one promise chain so manual search and batch jobs
// share a single throttle and never combine into a burst against Google's rate limit.
let queue: Promise<void> = Promise.resolve();
let lastCallAt = 0;

function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = queue.then(async () => {
        const intervalMs = 60000 / Math.max(1, readSettings().googleBooksRequestsPerMinute);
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

const REQUEST_TIMEOUT_MS = 15000;

async function request(query: string, attempt = 0): Promise<{ items?: GoogleBooksVolume[] }> {
    const apiKey = readSettings().googleBooksApiKey;
    const url = `${GOOGLE_BOOKS_ENDPOINT}?q=${encodeURIComponent(query)}&maxResults=40${apiKey ? `&key=${encodeURIComponent(apiKey)}` : ""}`;

    let res: Response;
    try {
        res = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    } catch (error: unknown) {
        if (error instanceof Error && error.name === "TimeoutError") {
            throw new Error(`Google Books request timed out after ${REQUEST_TIMEOUT_MS / 1000}s`);
        }
        throw error;
    }

    // A hard 429 here is usually Google's unauthenticated daily quota, not a short burst —
    // retrying after a brief backoff costs little, but don't make the caller wait long for it.
    if (res.status === 429 && attempt < 1) {
        const retryAfterSeconds = Number(res.headers.get("retry-after"));
        await sleep((Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0 ? retryAfterSeconds : 5) * 1000);
        return request(query, attempt + 1);
    }

    if (res.status === 429) {
        throw new Error(
            apiKey
                ? "Google Books rate limit / daily quota exceeded for your API key."
                : "Google Books rate limit / daily quota exceeded — configure an API key in Settings to get your own quota instead of sharing the anonymous one.",
        );
    }

    if (!res.ok) {
        throw new Error(`Google Books request failed with status ${res.status}`);
    }

    return res.json() as Promise<{ items?: GoogleBooksVolume[] }>;
}

function stripHtml(text: string): string {
    return text.replace(/<[^>]*>/g, "").trim();
}

function toEpoch(date: string | undefined): number | null {
    if (!date) return null;
    const [year, month, day] = date.split("-").map(Number);
    if (!year) return null;
    return Date.UTC(year, (month ?? 1) - 1, day ?? 1);
}

function pickIsbn(identifiers: GoogleBooksIdentifier[] | undefined): string | null {
    if (!identifiers) return null;
    return identifiers.find((i) => i.type === "ISBN_13")?.identifier
        ?? identifiers.find((i) => i.type === "ISBN_10")?.identifier
        ?? null;
}

function mapToCandidate(volume: GoogleBooksVolume): SourceCandidate {
    const info = volume.volumeInfo;
    return {
        provider: "google_books",
        externalId: volume.id,
        fetchedAt: Date.now(),
        title: info.subtitle ? `${info.title ?? ""}: ${info.subtitle}` : (info.title ?? ""),
        synopsis: stripHtml(info.description ?? ""),
        publisher: info.publisher ?? null,
        subjects: info.categories ?? [],
        coverUrl: info.imageLinks?.extraLarge ?? info.imageLinks?.large ?? info.imageLinks?.thumbnail ?? null,
        isbn: pickIsbn(info.industryIdentifiers),
        pageCount: info.pageCount ?? null,
        communityRating: info.averageRating ?? null,
        publishedDate: toEpoch(info.publishedDate),
        printType: info.printType ?? null,
        authors: info.authors ?? [],
    };
}

export async function searchGoogleBooks(query: string): Promise<SourceCandidate[]> {
    if (!query.trim()) return [];
    const data = await enqueue(() => request(query));
    return (data.items ?? []).map(mapToCandidate);
}

/** Never returns null when `candidates` is non-empty — Google's own relevance ranking is the fallback, we just prefer a printType-matching result first for magazines. */
export function pickBestMatch(candidates: SourceCandidate[], mediaType: MediaType): SourceCandidate | null {
    if (candidates.length === 0) return null;

    if (mediaType === "magazine") {
        const magazineMatch = candidates.find((c) => c.printType === "MAGAZINE");
        if (magazineMatch) return magazineMatch;
    }

    return candidates[0];
}
