import type { MediaType } from "../models/library.model.ts";
import type { EntrySource } from "../models/entry.model.ts";

const OPEN_LIBRARY_ENDPOINT = "https://openlibrary.org/search.json";
const OPEN_LIBRARY_FIELDS = "key,title,author_name,first_publish_year,isbn,cover_i,number_of_pages_median,subject,publisher,ratings_average,first_sentence";
const REQUEST_TIMEOUT_MS = 15000;

type OpenLibraryDoc = {
    key: string;
    title?: string;
    author_name?: string[];
    first_publish_year?: number;
    isbn?: string[];
    cover_i?: number;
    number_of_pages_median?: number;
    subject?: string[];
    publisher?: string[];
    ratings_average?: number;
    first_sentence?: string[] | string;
};

/** No `printType` equivalent on Open Library — always null, kept only so callers can treat every provider's candidates uniformly. */
export type SourceCandidate = EntrySource & { printType: string | null; authors: string[] };

export function toEntrySource(candidate: SourceCandidate): EntrySource {
    const { printType: _printType, authors: _authors, ...source } = candidate;
    return source;
}

function firstSentence(value: OpenLibraryDoc["first_sentence"]): string {
    if (!value) return "";
    return Array.isArray(value) ? (value[0] ?? "") : value;
}

/** Prefers a 13-digit ISBN when the edition list has one; falls back to whatever's first. */
function pickIsbn(isbns: string[] | undefined): string | null {
    if (!isbns || isbns.length === 0) return null;
    return isbns.find((i) => i.length === 13) ?? isbns[0];
}

function mapToCandidate(doc: OpenLibraryDoc): SourceCandidate {
    return {
        provider: "open_library",
        externalId: doc.key.replace(/^\/works\//, ""),
        fetchedAt: Date.now(),
        title: doc.title ?? "",
        synopsis: firstSentence(doc.first_sentence),
        publisher: doc.publisher?.[0] ?? null,
        // Open Library subject lists can run into the hundreds for popular works — capped to the first handful.
        subjects: doc.subject?.slice(0, 8) ?? [],
        coverUrl: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg` : null,
        isbn: pickIsbn(doc.isbn),
        pageCount: doc.number_of_pages_median ?? null,
        communityRating: doc.ratings_average ?? null,
        publishedDate: doc.first_publish_year ? Date.UTC(doc.first_publish_year, 0, 1) : null,
        printType: null,
        authors: doc.author_name ?? [],
    };
}

export async function searchOpenLibrary(query: string): Promise<SourceCandidate[]> {
    if (!query.trim()) return [];
    const url = `${OPEN_LIBRARY_ENDPOINT}?q=${encodeURIComponent(query)}&limit=20&fields=${OPEN_LIBRARY_FIELDS}`;

    let res: Response;
    try {
        // Open Library's own etiquette guidelines ask anonymous callers to identify themselves.
        res = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS), headers: { "User-Agent": "Booklog (personal backlog tracker)" } });
    } catch (error: unknown) {
        if (error instanceof Error && error.name === "TimeoutError") {
            throw new Error(`Open Library request timed out after ${REQUEST_TIMEOUT_MS / 1000}s`);
        }
        throw error;
    }

    if (!res.ok) {
        throw new Error(`Open Library request failed with status ${res.status}`);
    }

    const data = (await res.json()) as { docs?: OpenLibraryDoc[] };
    return (data.docs ?? []).map(mapToCandidate);
}

/** Open Library's search ranking is already relevance-sorted and carries no format signal to refine against. */
export function pickBestMatch(candidates: SourceCandidate[], _mediaType: MediaType): SourceCandidate | null {
    return candidates[0] ?? null;
}
