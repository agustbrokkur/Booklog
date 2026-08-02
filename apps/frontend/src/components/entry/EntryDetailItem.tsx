import { Star } from "lucide-react";
import type { Entry } from "../../types/entry";
import { resolveEntry } from "../../types/entry";
import type { Section } from "../../types/section";
import { MEDIA_ICONS } from "../../types/mediaType";
import type { Status } from "../../types/status";
import { STATUS_LABELS } from "../../types/status";
import { EntryCover } from "../layout/entry/EntryCover";
import { PageProgress } from "../layout/entry/PageProgress";
import { PageStepper } from "../layout/entry/PageStepper";
import { MoveMenu } from "../layout/entry/MoveMenu";
import { MediaTypeMenu } from "../layout/entry/MediaTypeMenu";
import { StatusMenu } from "../layout/entry/StatusMenu";
import { OpenButton } from "../layout/entry/OpenButton";
import { EntryTitle } from "../layout/entry/EntryTitle";
import { EntryText } from "../layout/entry/EntryText";
import { EntryPill } from "../layout/entry/EntryPill";
import { Actions, Card, Field, FieldLabel, Info, Row } from "./EntryDetailItem.styles";
import React from "react";
import { useAdjustEntryProgress, useMoveEntryToSection, useUpdateEntryMediaType, useUpdateEntryStatus } from "../../hooks/useLibrary";
import { useOpenMenuTracker } from "../../hooks/useOpenMenuTracker";
import { useEntryPanel } from "../../context/EntryPanelContext";
import { roundRating } from "../../utils/formatRating";

const STATUS_COLORS: Record<Status, [string, string, string]> = {
	unsorted: ["#8a7d6b", "rgba(90,80,64,0.35)", "#5a5040"],
	backlog: ["#a8925c", "rgba(120,100,60,0.35)", "#7a6640"],
	reading: ["#c17a3e", "rgba(120,70,30,0.35)", "#8a5426"],
	on_hold: ["#7d6a8c", "rgba(80,65,95,0.35)", "#5c4a68"],
	read: ["#4f7d5c", "rgba(40,70,45,0.35)", "#345940"],
	dropped: ["#a13f3f", "rgba(100,40,40,0.35)", "#7a2e2e"],
};

interface EntryDetailItemProps {
	entry: Entry;
	order?: number;
	sections: Section[];
}

export const EntryDetailItem = React.memo(({ entry, order, sections }: EntryDetailItemProps) => {
	const Icon = MEDIA_ICONS[entry.mediaType];
	const { displayTitle, displayCover, displayTotalPages: total } = resolveEntry(entry);
	const [statusColor, statusBg, statusBorder] = STATUS_COLORS[entry.status];
	const { mutate: adjustProgress } = useAdjustEntryProgress();
	const { mutate: moveEntry } = useMoveEntryToSection();
	const { mutate: updateMediaType } = useUpdateEntryMediaType();
	const { mutate: updateStatus } = useUpdateEntryStatus();
	const { anyOpen: menuOpen, setMenuOpen } = useOpenMenuTracker();
	const { openPanel } = useEntryPanel();

	const altTitle = entry.source?.title && entry.source.title !== displayTitle ? entry.source.title : undefined;

	return (
		<Card>
			<EntryCover src={displayCover ?? undefined} title={displayTitle} onClick={() => openPanel(entry.id)} favorite={entry.favorite} />

			<Info>
				<div>
					<EntryPill color={statusColor} bg={statusBg} border={statusBorder}>
						{STATUS_LABELS[entry.status].toUpperCase()}
					</EntryPill>
				</div>

				<EntryTitle onClick={() => openPanel(entry.id)} title={`${displayTitle} (${entry.mediaType.toUpperCase()})`} subtitle={altTitle} />

				<Row>
					<EntryText $muted>Added: {new Date(entry.timestamps.added).toLocaleDateString()}</EntryText>
					{entry.source?.publishedDate != null && <EntryText $muted>Published: {new Date(entry.source.publishedDate).toLocaleDateString()}</EntryText>}
					<div>{total != null && <PageProgress current={entry.progress ?? 0} total={total} color={statusColor} />}</div>
				</Row>

				<Row>
					{order != null && <EntryPill>#{order}</EntryPill>}
					{entry.score != null && (
						<EntryPill color="var(--color-accent)" bg="var(--color-accent-dim)" border="var(--color-accent)">
							<Star size={11} fill="var(--color-accent)" />
							{entry.score}
						</EntryPill>
					)}
					{entry.source?.communityRating != null && (
						<EntryPill color="var(--color-gold)" bg="var(--color-gold-dim)" border="#a3841f">
							<Star size={11} fill="var(--color-gold)" />
							{roundRating(entry.source.communityRating)}
						</EntryPill>
					)}
					<EntryPill>
						<Icon size={12} />
						{entry.mediaType.toUpperCase()}
					</EntryPill>
					{total != null && <EntryPill>{total} pages</EntryPill>}
					{entry.author[0] && <EntryPill>{entry.author[0]}</EntryPill>}
					{entry.source?.subjects.map((s) => (
						<EntryPill key={s} color="#c9b8d1" bg="var(--color-purple-dim)" border="#5c4a68">
							{s}
						</EntryPill>
					))}
				</Row>

				{entry.source?.synopsis && (
					<Field>
						<FieldLabel>Synopsis</FieldLabel>
						<EntryText $clamp={2}>{entry.source.synopsis}</EntryText>
					</Field>
				)}
				{entry.note && (
					<Field>
						<FieldLabel>Your Note</FieldLabel>
						<EntryText $italic>{entry.note}</EntryText>
					</Field>
				)}

				<Actions $forceOpen={menuOpen}>
					<PageStepper current={entry.progress ?? 0} total={total ?? undefined} onChange={(delta) => adjustProgress({ entry, delta })} />
					<MediaTypeMenu mediaType={entry.mediaType} onChange={(mediaType) => updateMediaType({ entry, mediaType })} onOpenChange={(open) => setMenuOpen("mediaType", open)} />
					<StatusMenu status={entry.status} onChange={(status) => updateStatus({ entry, status })} onOpenChange={(open) => setMenuOpen("status", open)} />
					<MoveMenu
						sections={sections}
						entryId={entry.id}
						onMove={(sectionId) => moveEntry({ entryId: entry.id, targetSectionId: sectionId, sections })}
						onOpenChange={(open) => setMenuOpen("move", open)}
					/>
					<OpenButton to={`/books/${entry.id}`} />
				</Actions>
			</Info>
		</Card>
	);
});
