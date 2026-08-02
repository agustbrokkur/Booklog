import { BookOpen, CheckCircle2, Layers, type LucideIcon, Diamond } from "lucide-react";

export type GroupType = "reading" | "read" | "backlog" | "other";
export const GROUP_TYPES: GroupType[] = ["reading", "backlog", "read", "other"] as const;
export const GROUP_TYPE_MAPPINGS = {
	reading: "In Progress",
	backlog: "Backlog",
	read: "Read",
	other: "Other",
} as const;

export const GROUP_ICONS: Record<GroupType, LucideIcon> = {
	reading: BookOpen,
	backlog: Layers,
	read: CheckCircle2,
	other: Diamond,
};

export const GROUP_COLORS: Record<GroupType, string> = {
	reading: "#c17a3e",
	backlog: "#a8925c",
	read: "#4f7d5c",
	other: "#7d6a8c",
};

export const GROUP_COLOR_VARS: Record<GroupType, string> = {
	reading: "var(--color-group-reading)",
	backlog: "var(--color-group-backlog)",
	read: "var(--color-group-read)",
	other: "var(--color-group-other)",
};
