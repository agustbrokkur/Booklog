// EntryDetailPage.tsx
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";
import { useLibrary } from "../../hooks/useLibrary";
import type { Entry } from "../../types/entry";
import type { Section } from "../../types/section";
import { EntryDetailBody } from "./EntryDetailBody";
import { EntryGridItem } from "./EntryGridItem";
import { BackLink, Container, SeriesGrid, SeriesHeading, SeriesSection, Wrap } from "./EntryDetailPage.styles";

interface EntryDetailPageProps {
	entry: Entry;
	sections: Section[];
}

export const EntryDetailPage = ({ entry, sections }: EntryDetailPageProps) => {
	const { data: library } = useLibrary();
	const navigate = useNavigate();

	const series = library ? Object.values(library.series).find((s) => s.entryIds.includes(entry.id)) : undefined;
	const relatedEntries = series
		? series.entryIds
				.filter((id) => id !== entry.id)
				.map((id) => library?.entries[id])
				.filter((e): e is Entry => e != null)
		: [];

	return (
		<Wrap>
			<Container>
				<BackLink to="/books">
					<ArrowLeft size={14} /> Back to Library
				</BackLink>

				<EntryDetailBody entry={entry} sections={sections} onDeleted={() => navigate("/books")} large />

				{series && relatedEntries.length > 0 && (
					<SeriesSection>
						<SeriesHeading>More from {series.title}</SeriesHeading>
						<SeriesGrid>
							{relatedEntries.map((related) => (
								<EntryGridItem key={related.id} entry={related} sections={sections} />
							))}
						</SeriesGrid>
					</SeriesSection>
				)}
			</Container>
		</Wrap>
	);
};
