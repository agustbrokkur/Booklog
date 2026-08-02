import type { MediaType } from "../models/library.model.ts";
import type { EntrySource } from "../models/entry.model.ts";
import { readSettings } from "../utils/fileUtils.ts";
import { searchGoogleBooks, pickBestMatch as pickBestGoogleMatch, type SourceCandidate as GoogleCandidate } from "./googleBooks.ts";
import { searchOpenLibrary, pickBestMatch as pickBestOpenLibraryMatch, type SourceCandidate as OpenLibraryCandidate } from "./openLibrary.ts";
import { searchHardcover, pickBestMatch as pickBestHardcoverMatch, type SourceCandidate as HardcoverCandidate } from "./hardcover.ts";

export type SourceCandidate = GoogleCandidate | OpenLibraryCandidate | HardcoverCandidate;

/** Every field but the provider-only `printType` badge and `authors` (author lives on the Entry, not the cache) — the shape actually persisted onto an entry. */
export function toEntrySource(candidate: SourceCandidate): EntrySource {
    const { printType: _printType, authors: _authors, ...source } = candidate;
    return source;
}

type Provider = { name: string; search: (query: string) => Promise<SourceCandidate[]> };

/**
 * Builds the provider try-order for a search. Hardcover goes first whenever a key is configured —
 * it needs one for every call (no anonymous tier), but tends to have the best data for indie/genre
 * fiction that Google/Open Library catalog poorly. After that: Google Books first once its own key
 * is configured (better synopses/ratings, generous quota), otherwise Open Library first (free,
 * unlimited, but Google's anonymous quota is commonly already exhausted). Magazines always skip
 * Hardcover (book/series-focused catalog) and put Google first — Open Library's periodical
 * coverage is thin.
 */
function buildProviderOrder(mediaType: MediaType | undefined): Provider[] {
    const settings = readSettings();
    const hardcover: Provider = { name: "Hardcover", search: searchHardcover };
    const google: Provider = { name: "Google Books", search: searchGoogleBooks };
    const openLibrary: Provider = { name: "Open Library", search: searchOpenLibrary };

    if (mediaType === "magazine") {
        return [google, openLibrary];
    }

    const bookProviders = settings.googleBooksApiKey ? [google, openLibrary] : [openLibrary, google];
    return settings.hardcoverApiKey ? [hardcover, ...bookProviders] : bookProviders;
}

export async function searchSources(query: string, mediaType?: MediaType): Promise<SourceCandidate[]> {
    const providers = buildProviderOrder(mediaType);

    for (let i = 0; i < providers.length; i++) {
        const isLast = i === providers.length - 1;
        try {
            const results = await providers[i].search(query);
            if (results.length > 0 || isLast) return results;
        } catch (error: unknown) {
            if (isLast) throw error;
            console.warn(`[sourceProviders] ${providers[i].name} search failed, falling back to ${providers[i + 1].name}:`, error);
        }
    }

    return [];
}

export function pickBestMatch(candidates: SourceCandidate[], mediaType: MediaType): SourceCandidate | null {
    if (candidates.length === 0) return null;
    switch (candidates[0].provider) {
        case "google_books":
            return pickBestGoogleMatch(candidates as GoogleCandidate[], mediaType);
        case "hardcover":
            return pickBestHardcoverMatch(candidates as HardcoverCandidate[], mediaType);
        default:
            return pickBestOpenLibraryMatch(candidates as OpenLibraryCandidate[], mediaType);
    }
}
