// types/status.ts

export type Status = "unsorted" | "backlog" | "reading" | "on_hold" | "read" | "dropped";

export const ENTRY_STATUSES: Status[] = ["unsorted", "backlog", "reading", "on_hold", "read", "dropped"];

export const STATUS_LABELS: Record<Status, string> = {
	unsorted: "Unsorted",
	backlog: "Backlog",
	reading: "Reading",
	on_hold: "On Hold",
	read: "Read",
	dropped: "Dropped",
};

// reading/read intentionally match GROUP_COLORS in types/groupType.ts (the sidebar's colors for those same buckets) so the two color systems agree.
export const STATUS_COLORS: Record<Status, string> = {
	unsorted: "#8a7d6b",
	backlog: "#a8925c",
	reading: "#c17a3e",
	on_hold: "#7d6a8c",
	read: "#4f7d5c",
	dropped: "#a13f3f",
};
