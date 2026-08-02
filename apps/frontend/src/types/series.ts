export type Series = {
	id: string;
	title: string;
	coverUrl: string | null;
	entryIds: string[];
};

export type UpdateSeries = Pick<Series, "title" | "coverUrl">;
