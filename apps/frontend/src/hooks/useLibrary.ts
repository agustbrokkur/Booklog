import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	createSection,
	deleteEntry,
	deleteSeries,
	deleteSection,
	getLibrary,
	reorderSections,
	updateEntry,
	updateEntrySeries,
	updateSeries,
	updateSeriesEntries,
	updateSection,
	updateSectionEntries,
} from "../services/libraryService";
import type { Library } from "../types/library";
import type { Entry, UpdateEntry } from "../types/entry";
import type { UpdateSeries } from "../types/series";
import type { MediaType } from "../types/mediaType";
import type { Status } from "../types/status";
import { isManualSection, type CreateSection, type Section, type UpdateSection } from "../types/section";

export const useLibrary = () => {
	return useQuery({
		queryKey: ["library"],
		queryFn: getLibrary,
	});
};

export const useReorderSectionEntries = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ sectionId, entryIds }: { sectionId: string; entryIds: string[] }) => updateSectionEntries(sectionId, entryIds),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};

/** Moves an entry into `targetSectionId`, assuming an entry belongs to at most one manual section at a time — so it also removes the entry from whichever manual section currently holds it, if any. */
export const useMoveEntryToSection = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ entryId, targetSectionId, sections }: { entryId: string; targetSectionId: string; sections: Section[] }) => {
			const target = sections.find((s) => s.id === targetSectionId);
			if (!target || !isManualSection(target)) return;

			const source = sections.filter(isManualSection).find((s) => s.id !== targetSectionId && s.entryIds.includes(entryId));

			if (source) await updateSectionEntries(source.id, source.entryIds.filter((id) => id !== entryId));
			if (!target.entryIds.includes(entryId)) await updateSectionEntries(target.id, [...target.entryIds, entryId]);
		},
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};

/** Creates a new manual section. */
export const useCreateSection = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (section: CreateSection) => createSection(section),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};

/** Renames a section and/or changes its group. */
export const useUpdateSection = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ sectionId, patch }: { sectionId: string; patch: UpdateSection }) => updateSection(sectionId, patch),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};

/** Permanently deletes a section. Entries that belonged to it simply lose that membership. */
export const useDeleteSection = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (sectionId: string) => deleteSection(sectionId),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};

/** Reassigns every section's `order` to its index in `sectionIds` — callers pass the full, reordered id list. */
export const useReorderSections = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (sectionIds: string[]) => reorderSections(sectionIds),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};

/** Renames a series and/or changes its cover. */
export const useUpdateSeries = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ seriesId, patch }: { seriesId: string; patch: UpdateSeries }) => updateSeries(seriesId, patch),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};

/** Permanently deletes a series. Member entries simply lose that membership. */
export const useDeleteSeries = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (seriesId: string) => deleteSeries(seriesId),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};

/** Reorders (or removes) entries within a series' reading order. */
export const useReorderSeriesEntries = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ seriesId, entryIds }: { seriesId: string; entryIds: string[] }) => updateSeriesEntries(seriesId, entryIds),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};

/** Adjusts an entry's page progress by `delta`. Missing progress starts from 0, so incrementing lands on 1; progress never drops below 0. */
export const useAdjustEntryProgress = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ entry, delta }: { entry: Entry; delta: number }) => {
			const { id, source, ...rest } = entry;
			const progress = Math.max(0, (entry.progress ?? 0) + delta);
			return updateEntry(id, { ...rest, progress, timestamps: { ...entry.timestamps, updated: Date.now() } });
		},
		onMutate: async ({ entry, delta }) => {
			await queryClient.cancelQueries({ queryKey: ["library"] });
			const previous = queryClient.getQueryData<Library>(["library"]);

			if (previous?.entries[entry.id]) {
				const progress = Math.max(0, (entry.progress ?? 0) + delta);
				queryClient.setQueryData<Library>(["library"], {
					...previous,
					entries: {
						...previous.entries,
						[entry.id]: { ...previous.entries[entry.id], progress },
					},
				});
			}

			return { previous };
		},
		onError: (_error, _vars, context) => {
			if (context?.previous) queryClient.setQueryData(["library"], context.previous);
		},
		onSettled: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};

/** Changes an entry's media type. */
export const useUpdateEntryMediaType = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ entry, mediaType }: { entry: Entry; mediaType: MediaType }) => {
			const { id, source, ...rest } = entry;
			return updateEntry(id, { ...rest, mediaType, timestamps: { ...entry.timestamps, updated: Date.now() } });
		},
		onMutate: async ({ entry, mediaType }) => {
			await queryClient.cancelQueries({ queryKey: ["library"] });
			const previous = queryClient.getQueryData<Library>(["library"]);

			if (previous?.entries[entry.id]) {
				queryClient.setQueryData<Library>(["library"], {
					...previous,
					entries: { ...previous.entries, [entry.id]: { ...previous.entries[entry.id], mediaType } },
				});
			}

			return { previous };
		},
		onError: (_error, _vars, context) => {
			if (context?.previous) queryClient.setQueryData(["library"], context.previous);
		},
		onSettled: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};

/** Generic field patch — merges `patch` onto `entry` and sends the whole entry back (the API is a full replace, not a partial patch). Bumps `timestamps.updated` unless the caller already set it. */
export const useUpdateEntry = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ entry, patch }: { entry: Entry; patch: Partial<UpdateEntry> }) => {
			const { id, source, ...rest } = entry;
			return updateEntry(id, { ...rest, ...patch, timestamps: patch.timestamps ?? { ...entry.timestamps, updated: Date.now() } });
		},
		onMutate: async ({ entry, patch }) => {
			await queryClient.cancelQueries({ queryKey: ["library"] });
			const previous = queryClient.getQueryData<Library>(["library"]);

			if (previous?.entries[entry.id]) {
				queryClient.setQueryData<Library>(["library"], {
					...previous,
					entries: { ...previous.entries, [entry.id]: { ...previous.entries[entry.id], ...patch } },
				});
			}

			return { previous };
		},
		onError: (_error, _vars, context) => {
			if (context?.previous) queryClient.setQueryData(["library"], context.previous);
		},
		onSettled: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};

/** Permanently deletes an entry. Does not clean up references in sections/series client-side — the server invalidation refetch reflects whatever the backend leaves behind. */
export const useDeleteEntry = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (entryId: string) => deleteEntry(entryId),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};

/** Assigns an entry to the series matching `title` (case-insensitive), creating one if needed; pass `null` to clear membership. Series membership lives outside `entries`, so this always refetches rather than patching optimistically. */
export const useUpdateEntrySeries = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ entryId, title }: { entryId: string; title: string | null }) => updateEntrySeries(entryId, title),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};

/** Changes an entry's status. */
export const useUpdateEntryStatus = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ entry, status }: { entry: Entry; status: Status }) => {
			const { id, source, ...rest } = entry;
			return updateEntry(id, { ...rest, status, timestamps: { ...entry.timestamps, updated: Date.now() } });
		},
		onMutate: async ({ entry, status }) => {
			await queryClient.cancelQueries({ queryKey: ["library"] });
			const previous = queryClient.getQueryData<Library>(["library"]);

			if (previous?.entries[entry.id]) {
				queryClient.setQueryData<Library>(["library"], {
					...previous,
					entries: { ...previous.entries, [entry.id]: { ...previous.entries[entry.id], status } },
				});
			}

			return { previous };
		},
		onError: (_error, _vars, context) => {
			if (context?.previous) queryClient.setQueryData(["library"], context.previous);
		},
		onSettled: () => queryClient.invalidateQueries({ queryKey: ["library"] }),
	});
};
