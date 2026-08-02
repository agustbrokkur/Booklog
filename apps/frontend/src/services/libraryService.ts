import type { Library } from "../types/library";
import type { UpdateEntry } from "../types/entry";
import type { CreateSection, UpdateSection } from "../types/section";
import type { UpdateSeries } from "../types/series";

const BASE_API_URL = import.meta.env.VITE_API_URL;

export const getLibrary = async (): Promise<Library> => {
	const res = await fetch(`${BASE_API_URL}/library`);

	if (!res.ok) throw new Error("Failed to fetch library");

	return res.json();
};

export const updateEntry = async (id: string, entry: UpdateEntry): Promise<void> => {
	const res = await fetch(`${BASE_API_URL}/library/entries/${id}`, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(entry),
	});

	if (!res.ok) throw new Error("Failed to update entry");
};

export const deleteEntry = async (id: string): Promise<void> => {
	const res = await fetch(`${BASE_API_URL}/library/entries/${id}`, {
		method: "DELETE",
	});

	if (!res.ok) throw new Error("Failed to delete entry");
};

export const updateEntrySeries = async (id: string, title: string | null): Promise<void> => {
	const res = await fetch(`${BASE_API_URL}/library/entries/${id}/series`, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ title }),
	});

	if (!res.ok) throw new Error("Failed to update entry series");
};

export const updateSectionEntries = async (sectionId: string, entryIds: string[]): Promise<string[]> => {
	const res = await fetch(`${BASE_API_URL}/library/sections/${sectionId}/entries`, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ entryIds }),
	});

	if (!res.ok) throw new Error("Failed to update section entries");

	return res.json();
};

export const createSection = async (section: CreateSection): Promise<void> => {
	const res = await fetch(`${BASE_API_URL}/library/sections`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(section),
	});

	if (!res.ok) throw new Error("Failed to create section");
};

export const updateSection = async (id: string, section: UpdateSection): Promise<void> => {
	const res = await fetch(`${BASE_API_URL}/library/sections/${id}`, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(section),
	});

	if (!res.ok) throw new Error("Failed to update section");
};

export const deleteSection = async (id: string): Promise<void> => {
	const res = await fetch(`${BASE_API_URL}/library/sections/${id}`, {
		method: "DELETE",
	});

	if (!res.ok) throw new Error("Failed to delete section");
};

export const reorderSections = async (sectionIds: string[]): Promise<string[]> => {
	const res = await fetch(`${BASE_API_URL}/library/sections/reorder`, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ sectionIds }),
	});

	if (!res.ok) throw new Error("Failed to reorder sections");

	return res.json();
};

export const updateSeries = async (id: string, series: UpdateSeries): Promise<void> => {
	const res = await fetch(`${BASE_API_URL}/library/series/${id}`, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(series),
	});

	if (!res.ok) throw new Error("Failed to update series");
};

export const deleteSeries = async (id: string): Promise<void> => {
	const res = await fetch(`${BASE_API_URL}/library/series/${id}`, {
		method: "DELETE",
	});

	if (!res.ok) throw new Error("Failed to delete series");
};

export const updateSeriesEntries = async (seriesId: string, entryIds: string[]): Promise<string[]> => {
	const res = await fetch(`${BASE_API_URL}/library/series/${seriesId}/entries`, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ entryIds }),
	});

	if (!res.ok) throw new Error("Failed to update series entries");

	return res.json();
};
