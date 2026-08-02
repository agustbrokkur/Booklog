// types/sort.ts

export type SortKey = "custom" | "title" | "score" | "communityRating" | "pagesRead" | "totalPages" | "addedAt" | "startedAt" | "finishedAt" | "published";

export type SortDirection = "asc" | "desc";

export interface EntrySort {
	key: SortKey;
	direction: SortDirection;
}

export const DEFAULT_SORT: EntrySort = { key: "custom", direction: "asc" };

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
	{ key: "custom", label: "Custom order" },
	{ key: "title", label: "Title" },
	{ key: "score", label: "Your Rating" },
	{ key: "communityRating", label: "Community Rating" },
	{ key: "pagesRead", label: "Pages Read" },
	{ key: "totalPages", label: "Total Pages" },
	{ key: "addedAt", label: "Date Added" },
	{ key: "startedAt", label: "Date Started" },
	{ key: "finishedAt", label: "Date Finished" },
	{ key: "published", label: "Date Published" },
];

// Sensible starting direction when a key is first selected (newest/highest first for most fields).
export const SORT_DEFAULT_DIRECTION: Record<SortKey, SortDirection> = {
	custom: "asc",
	title: "asc",
	score: "desc",
	communityRating: "desc",
	pagesRead: "desc",
	totalPages: "desc",
	addedAt: "desc",
	startedAt: "desc",
	finishedAt: "desc",
	published: "desc",
};
