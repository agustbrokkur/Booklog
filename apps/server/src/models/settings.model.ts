import type { Status } from "./library.model.ts";

// defaultSort is an opaque passthrough — the frontend owns the SortKey enum (same decoupling
// section.model.ts's own SortKey already has from the frontend's sort types).
// Mirrors the frontend's ViewMode ("detail" | "list" | "grid") without importing frontend types.
export type ViewMode = "detail" | "list" | "grid";

export type Settings = {
    defaultEntryStatus: Status;
    defaultSort: { key: string; direction: "asc" | "desc" };
    defaultViewMode: ViewMode;
    autoBackup: { enabled: boolean; intervalHours: number };
    /** Throttle for Google Books API requests (search + batch source fetching). Google Books' default quota is 1000/day with bursts around 100/100s — keep this well under that. */
    googleBooksRequestsPerMinute: number;
    /** Optional — Open Library is tried first and needs no key. Without this, Google Books falls back to a shared anonymous quota that's easy to exhaust. */
    googleBooksApiKey: string | null;
    /** Optional, from hardcover.app account settings. Hardcover requires a token for every call (no anonymous tier), but has better data for indie/genre fiction — when set, it's tried first ahead of Open Library and Google Books. */
    hardcoverApiKey: string | null;
    /** Throttle for Hardcover API requests. Hardcover's documented hard limit is 60/min — keep this under that. */
    hardcoverRequestsPerMinute: number;
};

export const DEFAULT_SETTINGS: Settings = {
    defaultEntryStatus: "unsorted",
    defaultSort: { key: "custom", direction: "asc" },
    defaultViewMode: "grid",
    autoBackup: { enabled: false, intervalHours: 24 },
    googleBooksRequestsPerMinute: 24,
    googleBooksApiKey: null,
    hardcoverApiKey: null,
    hardcoverRequestsPerMinute: 50,
};
