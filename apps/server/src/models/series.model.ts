import type { EntryId, SeriesId } from "./ids.ts";

export type Series = {
    id: SeriesId;
    title: string;
    coverUrl: string | null;
    /** Reading order — must be stored, not derivable. */
    entryIds: EntryId[];
};

export type UpdateSeries = Pick<Series, "title" | "coverUrl">;

export type SeriesEntries = { entryIds: EntryId[] };
