import styled from "styled-components";

const Main = styled.button`
	display: block;
	background: none;
	border: none;
	padding: 0;
	font: inherit;
	text-align: left;
	cursor: pointer;
	font-size: 18px;
	font-weight: 600;
	color: var(--text, #ece3d4);
	&:hover {
		color: var(--color-brand, #c9a227);
	}
`;

const Sub = styled.p`
	font-size: 12px;
	color: var(--text-dimmer, #6f6252);
	margin-top: 2px;
`;

export const EntryTitle = ({ onClick, title, subtitle }: { onClick: () => void; title: string; subtitle?: string }) => (
	<div>
		<Main onClick={onClick}>{title}</Main>
		{subtitle && <Sub>{subtitle}</Sub>}
	</div>
);
