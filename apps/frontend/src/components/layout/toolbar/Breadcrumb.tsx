import { Link, useLocation, useParams } from "react-router";
import styled from "styled-components";
import { ChevronRight } from "lucide-react";
import { useLibrary } from "../../../hooks/useLibrary";
import { resolveEntry } from "../../../types/entry";
import { sectionEntryIds } from "../../../types/section";

const Nav = styled.nav`
	display: flex;
	align-items: center;
	gap: 6px;
	min-width: 0;
	font-size: 15px;
`;

const Crumb = styled.span`
	display: flex;
	align-items: center;
	gap: 6px;
	min-width: 0;
`;

const CrumbLink = styled(Link)`
	color: var(--text-dim);
	text-decoration: none;
	white-space: nowrap;
	transition: color 0.1s;

	&:hover {
		color: var(--text);
	}
`;

const CrumbCurrent = styled.span`
	color: var(--text);
	font-weight: 600;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
`;

const Separator = styled(ChevronRight)`
	color: var(--text-dimmer);
	flex-shrink: 0;
`;

export const Breadcrumb = () => {
	const { bookId, sectionId, seriesId } = useParams();
	const { pathname } = useLocation();
	const { data: library } = useLibrary();

	const entryItem = bookId ? library?.entries[bookId] : undefined;

	const sectionItem = sectionId
		? library?.sections[sectionId]
		: bookId
			? Object.values(library?.sections ?? {}).find((s) => sectionEntryIds(s).includes(bookId))
			: undefined;

	const seriesItem = seriesId ? library?.series[seriesId] : undefined;

	const crumbs = [{ label: "Overview", path: "/" }];

	if (entryItem) {
		crumbs.push({ label: sectionItem?.label ?? "N/A", path: `/sections/${sectionItem?.id ?? "N/A"}` });
		crumbs.push({ label: resolveEntry(entryItem).displayTitle, path: `/books/${entryItem.id}` });
	} else if (sectionItem) {
		crumbs.push({ label: sectionItem.label, path: `/sections/${sectionItem.id}` });
	} else if (seriesItem) {
		crumbs.push({ label: "Series", path: "/series" });
		crumbs.push({ label: seriesItem.title, path: `/series/${seriesItem.id}` });
	} else if (pathname === "/books") {
		crumbs.push({ label: "Library", path: "/books" });
	} else if (pathname === "/sections") {
		crumbs.push({ label: "Sections", path: "/sections" });
	} else if (pathname === "/series") {
		crumbs.push({ label: "Series", path: "/series" });
	}

	return (
		<Nav>
			{crumbs.map((crumb, i) => (
				<Crumb key={crumb.path}>
					{i > 0 && <Separator size={14} />}
					{i === crumbs.length - 1 ? <CrumbCurrent>{crumb.label}</CrumbCurrent> : <CrumbLink to={crumb.path}>{crumb.label}</CrumbLink>}
				</Crumb>
			))}
		</Nav>
	);
};
