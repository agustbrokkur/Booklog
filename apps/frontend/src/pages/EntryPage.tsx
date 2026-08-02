import { useParams } from "react-router";
import { EntryDetailPage } from "../components/entry/EntryDetailPage";
import { NotFound } from "../components/entry/EntryDetailPage.styles";
import { useLibrary } from "../hooks/useLibrary";
import { resolveEntry } from "../types/entry";
import { sortedSections } from "../types/section";

export const EntryView = () => {
	const { bookId } = useParams();
	const { data: library, isLoading, isError } = useLibrary();

	if (isLoading) return <NotFound>Loading your library...</NotFound>;
	if (isError) return <NotFound>Something went wrong loading your library</NotFound>;

	const byId = bookId ? library?.entries[bookId] : undefined;
	const byTitle = bookId && !byId ? Object.values(library?.entries ?? {}).find((x) => resolveEntry(x).displayTitle === bookId) : undefined;
	const bookData = byId ?? byTitle ?? null;

	if (!bookData) return <NotFound>Entry not found</NotFound>;

	return <EntryDetailPage entry={bookData} sections={library ? sortedSections(library.sections) : []} />;
};
