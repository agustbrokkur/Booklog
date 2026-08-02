import { useMemo } from "react";
import styled from "styled-components";
import { useLibrary } from "../../../hooks/useLibrary";
import { type GroupType, GROUP_TYPES, GROUP_TYPE_MAPPINGS, GROUP_COLOR_VARS } from "../../../types/groupType";
import { sectionEntryIds } from "../../../types/section";
import { Link } from "react-router";

interface GroupCount {
	name: GroupType;
	count: number;
}

const Wrap = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0px;
	padding: 20px 16px 16px;
	border-bottom: 1px solid var(--border);
	flex-shrink: 0;
`;

const Logo = styled(Link)`
	display: block
	cursor: pointer;
	color: var(--color-brand);
	font-size: 36px;
	font-weight: 700;
	letter-spacing: 3px;
	line-height: normal;
	transition: opacity 150ms;
	margin-bottom: 14px;
	text-decoration: none;

	&:hover {
		opacity: 0.75;
	}
`;

const CountColumn = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 6px;
`;

const CountPill = styled.div<{ $color: string }>`
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	min-width: 60px;
	max-width: 180px;
	width: 100%;
	padding: 4px 10px;
	border-radius: 999px;
	font-size: 16px;
	color: ${({ $color }) => $color};
	background: color-mix(in srgb, ${({ $color }) => $color} 10%, transparent);
	border: 1px solid color-mix(in srgb, ${({ $color }) => $color} 35%, transparent);
`;

const CountNumber = styled.span`
	font-weight: 600;
`;

export const SidebarHeader = () => {
	const { data: library, isLoading } = useLibrary();

	const counts = useMemo<GroupCount[]>(() => {
		if (!library) return [];

		return GROUP_TYPES.map((group) => ({
			name: group,
			count: Object.values(library.sections)
				.filter((section) => section.group === group)
				.reduce((total, section) => total + sectionEntryIds(section).length, 0),
		}));
	}, [library, isLoading]);

	return (
		<Wrap>
			<Logo to={"/"}>Booklog</Logo>

			<CountColumn>
				{counts.map((x) => (
					<CountPill key={x.name} $color={GROUP_COLOR_VARS[x.name]}>
						{GROUP_TYPE_MAPPINGS[x.name]}
						<CountNumber>{x.count}</CountNumber>
					</CountPill>
				))}
			</CountColumn>
		</Wrap>
	);
};
