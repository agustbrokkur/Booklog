// types/settings.ts
import type { Status } from "./status";
import type { EntrySort } from "./sort";
import type { MediaType } from "./mediaType";
import type { ViewMode } from "../components/entry/EntryRenderer";

export type Settings = {
	defaultEntryStatus: Status;
	defaultSort: EntrySort;
	defaultViewMode: ViewMode;
	autoBackup: { enabled: boolean; intervalHours: number };
	/** Throttle for Google Books requests (search + batch source fetching). Google's default quota is 1000/day with bursts around 100/100s. */
	googleBooksRequestsPerMinute: number;
	/** Optional — Open Library is tried first and needs no key. Without this, Google Books (used as fallback) shares an easily-exhausted anonymous quota. */
	googleBooksApiKey: string | null;
	/** Optional, from hardcover.app account settings. Hardcover requires a token for every call, but has better data for indie/genre fiction — when set, it's tried first ahead of Open Library and Google Books. */
	hardcoverApiKey: string | null;
	/** Throttle for Hardcover API requests. Hardcover's documented hard limit is 60/min. */
	hardcoverRequestsPerMinute: number;
};

export type Backup = { filename: string; createdAt: number; sizeBytes: number };

export type ImportRow = {
	title: string;
	status: Status;
	mediaType: MediaType;
	progress: number | null;
	totalPagesOverride: number | null;
	note: string | null;
	favorite: boolean;
	matchedEntryId: string | null;
};
