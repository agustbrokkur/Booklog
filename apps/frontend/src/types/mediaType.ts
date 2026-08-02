import { BookOpen, BookText, FileText, Layers, Newspaper, ScrollText, Shapes, type LucideIcon } from "lucide-react";

export type MediaType = "novel" | "novella" | "novelette" | "short_story" | "anthology" | "magazine" | "other";
export const MEDIA_TYPES: MediaType[] = ["novel", "novella", "novelette", "short_story", "anthology", "magazine", "other"] as const;

export const MEDIA_ICONS: Record<MediaType, LucideIcon> = {
	novel: BookOpen,
	novella: BookText,
	novelette: ScrollText,
	short_story: FileText,
	anthology: Layers,
	magazine: Newspaper,
	other: Shapes,
};

export const MEDIA_TYPE_COLORS: Record<MediaType, string> = {
	novel: "#c9a227",
	novella: "#4f7d5c",
	novelette: "#7d6a8c",
	short_story: "#b0562f",
	anthology: "#3e7d84",
	magazine: "#a13f3f",
	other: "#8a7d6b",
};

export const MEDIA_TYPE_LABELS: Record<MediaType, string> = {
	novel: "Novel",
	novella: "Novella",
	novelette: "Novelette",
	short_story: "Short Story",
	anthology: "Anthology",
	magazine: "Magazine",
	other: "Other",
};
