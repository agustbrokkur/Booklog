// EntryDetailBody.tsx
import { useState } from "react";
import { FolderOpen, Pencil, Plus, RefreshCw, Star, Trash2, X } from "lucide-react";
import { useAdjustEntryProgress, useLibrary, useMoveEntryToSection, useUpdateEntryMediaType, useUpdateEntryStatus } from "../../hooks/useLibrary";
import { useApplyEntrySource } from "../../hooks/useSources";
import { useEntryEditor } from "../../hooks/useEntryEditor";
import { resolveEntry, type Entry } from "../../types/entry";
import type { Section } from "../../types/section";
import { STATUS_COLORS, STATUS_LABELS } from "../../types/status";
import { MEDIA_ICONS, MEDIA_TYPE_LABELS } from "../../types/mediaType";
import { PageStepper } from "../layout/entry/PageStepper";
import { MediaTypeMenu } from "../layout/entry/MediaTypeMenu";
import { StatusMenu } from "../layout/entry/StatusMenu";
import { MoveMenu } from "../layout/entry/MoveMenu";
import { SourceMatchPicker } from "../source/SourceMatchPicker";
import { ImageLightbox } from "../ui/ImageLightbox";
import { roundRating } from "../../utils/formatRating";
import {
	ActionButton,
	ActionsRow,
	AddedDate,
	AltTitle,
	CancelButton,
	Cover,
	CoverWrap,
	DateHint,
	EditActions,
	EditLabel,
	EditPanel,
	EditRow,
	EditToggleButton,
	PageRow,
	PageSep,
	FieldLabel,
	SeriesLine,
	Input,
	MetaCol,
	NoteDisplay,
	NoteEdit,
	NoteEmpty,
	NotesBlock,
	NoteTextarea,
	ProgressBar,
	ProgressFill,
	ProgressLabel,
	ProgressWrap,
	ReleaseDate,
	SaveButton,
	SectionBadge,
	StatBox,
	StatGrid,
	StatLabel,
	StatValue,
	SynopsisBlock,
	SynopsisText,
	Tag,
	TagChip,
	TagChips,
	TagInputRow,
	TagRow,
	Title,
	Top,
} from "./EntryDetailBody.styles";

const formatAddedDate = (ms: number) => new Date(ms).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
const formatDMY = (ms: number) => new Date(ms).toLocaleDateString();
const formatLongDate = (ms: number) => new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

interface EntryDetailBodyProps {
	entry: Entry;
	sections: Section[];
	onDeleted: () => void;
	/** Bigger cover/title/stat-grid for the full detail page; the side panel stays compact. */
	large?: boolean;
}

export const EntryDetailBody = ({ entry, sections, onDeleted, large }: EntryDetailBodyProps) => {
	const { data: library } = useLibrary();
	const { mutate: moveEntry } = useMoveEntryToSection();
	const { mutate: adjustProgress } = useAdjustEntryProgress();
	const { mutate: updateMediaType } = useUpdateEntryMediaType();
	const { mutate: updateStatus } = useUpdateEntryStatus();
	const { mutate: applySource } = useApplyEntrySource();
	const [pickingSource, setPickingSource] = useState(false);
	const [lightboxOpen, setLightboxOpen] = useState(false);

	const currentSeriesTitle = library ? (Object.values(library.series).find((s) => s.entryIds.includes(entry.id))?.title ?? null) : null;

	const editor = useEntryEditor(entry, currentSeriesTitle);

	const { displayTitle, displayCover, displayTotalPages: total } = resolveEntry(entry);
	const statusColor = STATUS_COLORS[entry.status];
	const Icon = MEDIA_ICONS[entry.mediaType];
	const year = entry.source?.publishedDate != null ? new Date(entry.source.publishedDate).getFullYear() : null;
	const current = entry.progress ?? 0;
	const percent = total ? Math.min(100, (current / total) * 100) : 0;
	const altTitle = entry.source?.title && entry.source.title !== displayTitle ? entry.source.title : null;

	return (
		<>
			<Top $large={large}>
				<CoverWrap>
					<Cover $clickable={!!displayCover} onClick={() => displayCover && setLightboxOpen(true)}>
						{displayCover && <img src={displayCover} alt={displayTitle} />}
					</Cover>
				</CoverWrap>

				<MetaCol $large={large}>
					<SectionBadge $color={statusColor} $large={large}>
						{STATUS_LABELS[entry.status]}
					</SectionBadge>

					<Title $large={large}>{displayTitle}</Title>

					{currentSeriesTitle && (
						<SeriesLine $large={large}>
							<FolderOpen size={13} /> {currentSeriesTitle}
						</SeriesLine>
					)}

					<AddedDate $large={large}>Added {formatAddedDate(entry.timestamps.added)}</AddedDate>

					{entry.source?.publishedDate != null && <ReleaseDate $large={large}>Published: {formatLongDate(entry.source.publishedDate)}</ReleaseDate>}

					{altTitle && <AltTitle $large={large}>{altTitle}</AltTitle>}

					{total != null && (
						<ProgressWrap>
							<ProgressBar $large={large}>
								<ProgressFill $percent={percent} $color={statusColor} />
							</ProgressBar>
							<ProgressLabel $large={large}>
								{current} / {total}
							</ProgressLabel>
						</ProgressWrap>
					)}

					{entry.tags && entry.tags.length > 0 && (
						<TagRow>
							{entry.tags.map((t) => (
								<Tag key={t} $color="var(--color-accent)" $bg="var(--color-accent-dim)" $large={large}>
									{t}
								</Tag>
							))}
						</TagRow>
					)}

					{entry.source?.subjects && entry.source.subjects.length > 0 && (
						<TagRow>
							{entry.source.subjects.map((s) => (
								<Tag key={s} $color="var(--color-purple)" $bg="var(--color-purple-dim)" $large={large}>
									{s}
								</Tag>
							))}
						</TagRow>
					)}

					<StatGrid $large={large}>
						<StatBox $large={large}>
							<StatLabel $large={large}>Your Score</StatLabel>
							<StatValue $color="var(--color-accent)" $muted={entry.score == null} $large={large}>
								{entry.score != null ? (
									<>
										<Star size={12} fill="var(--color-accent)" /> {entry.score}
									</>
								) : (
									"—"
								)}
							</StatValue>
						</StatBox>
						<StatBox $large={large}>
							<StatLabel $large={large}>Community Score</StatLabel>
							<StatValue $color="var(--color-gold)" $muted={entry.source?.communityRating == null} $large={large}>
								{entry.source?.communityRating != null ? (
									<>
										<Star size={12} fill="var(--color-gold)" /> {roundRating(entry.source.communityRating)}
									</>
								) : (
									"—"
								)}
							</StatValue>
						</StatBox>
						<StatBox $large={large}>
							<StatLabel $large={large}>Pages</StatLabel>
							<StatValue $large={large}>
								{current} / {total ?? "?"}
							</StatValue>
						</StatBox>
						<StatBox $large={large}>
							<StatLabel $large={large}>Status</StatLabel>
							<StatValue $large={large}>{STATUS_LABELS[entry.status]}</StatValue>
						</StatBox>
						<StatBox $large={large}>
							<StatLabel $large={large}>Year</StatLabel>
							<StatValue $muted={year == null} $large={large}>
								{year ?? "—"}
							</StatValue>
						</StatBox>
						<StatBox $large={large}>
							<StatLabel $large={large}>Type</StatLabel>
							<StatValue $large={large}>
								<Icon size={12} /> {MEDIA_TYPE_LABELS[entry.mediaType]}
							</StatValue>
						</StatBox>
						<StatBox $span2={!large} $large={large}>
							<StatLabel $large={large}>Author</StatLabel>
							<StatValue $muted={entry.author.length === 0} $large={large}>
								{entry.author.length > 0 ? entry.author.join(", ") : "—"}
							</StatValue>
						</StatBox>
					</StatGrid>
				</MetaCol>
			</Top>

			{entry.source?.synopsis && (
				<SynopsisBlock>
					<FieldLabel $large={large}>Synopsis</FieldLabel>
					<SynopsisText $large={large}>{entry.source.synopsis}</SynopsisText>
				</SynopsisBlock>
			)}

			<NotesBlock>
				<FieldLabel $large={large}>Your Notes</FieldLabel>
				{editor.notesEditing ? (
					<NoteEdit>
						<NoteTextarea
							$large={large}
							autoFocus
							rows={3}
							value={editor.notesValue}
							onChange={(e) => editor.setNotesValue(e.target.value)}
							placeholder="Add your notes..."
						/>
						<EditActions>
							<SaveButton $large={large} onClick={editor.saveNotes}>
								Save
							</SaveButton>
							<CancelButton $large={large} onClick={() => editor.setNotesEditing(false)}>
								Cancel
							</CancelButton>
						</EditActions>
					</NoteEdit>
				) : (
					<NoteDisplay $large={large} onClick={editor.startNotesEdit}>
						{entry.note ? <p>{entry.note}</p> : <NoteEmpty $large={large}>Click to add notes...</NoteEmpty>}
					</NoteDisplay>
				)}
			</NotesBlock>

			{!editor.editing ? (
				<EditToggleButton $large={large} onClick={editor.openEdit}>
					<Pencil size={13} /> Edit entry details
				</EditToggleButton>
			) : (
				<EditPanel $large={large}>
					<FieldLabel $large={large}>Edit Entry</FieldLabel>

					<EditRow>
						<EditLabel $large={large}>Title</EditLabel>
						<Input $large={large} type="text" value={editor.titleInput} onChange={(e) => editor.setTitleInput(e.target.value)} placeholder={displayTitle} />
					</EditRow>

					<EditRow>
						<EditLabel $large={large}>Author</EditLabel>
						<Input
							$large={large}
							type="text"
							value={editor.authorInput}
							onChange={(e) => editor.setAuthorInput(e.target.value)}
							placeholder="e.g. Brandon Sanderson, ..."
						/>
					</EditRow>

					<EditRow>
						<EditLabel $large={large}>Page Progress</EditLabel>
						<PageRow>
							<Input
								$large={large}
								type="number"
								min={0}
								value={editor.progressInput}
								onChange={(e) => editor.setProgressInput(e.target.value)}
								placeholder="Current"
							/>
							<PageSep>/</PageSep>
							<Input
								$large={large}
								type="number"
								min={0}
								value={editor.totalPagesInput}
								onChange={(e) => editor.setTotalPagesInput(e.target.value)}
								placeholder={entry.source?.pageCount != null ? String(entry.source.pageCount) : "Total"}
							/>
						</PageRow>
					</EditRow>

					<EditRow>
						<EditLabel $large={large}>Your Rating (1-10)</EditLabel>
						<Input
							$large={large}
							type="number"
							min={1}
							max={10}
							step={0.5}
							style={{ width: 100 }}
							value={editor.ratingInput}
							onChange={(e) => editor.setRatingInput(e.target.value)}
							placeholder="e.g. 8.5"
						/>
					</EditRow>

					<EditRow>
						<EditLabel $large={large}>Date Added</EditLabel>
						<Input $large={large} type="date" value={editor.dateAddedInput} onChange={(e) => editor.setDateAddedInput(e.target.value)} />
						<DateHint $large={large}>Currently: {formatDMY(entry.timestamps.added)}</DateHint>
					</EditRow>

					<EditRow>
						<EditLabel $large={large}>Custom Cover Image URL</EditLabel>
						<Input $large={large} type="text" value={editor.coverInput} onChange={(e) => editor.setCoverInput(e.target.value)} placeholder="https://..." />
					</EditRow>

					<EditRow>
						<EditLabel $large={large}>Series</EditLabel>
						<Input
							$large={large}
							type="text"
							value={editor.seriesInput}
							onChange={(e) => editor.setSeriesInput(e.target.value)}
							placeholder="e.g. The Wheel of Time, ..."
						/>
					</EditRow>

					<EditRow>
						<EditLabel $large={large}>Tags</EditLabel>
						<TagInputRow>
							<Input
								$large={large}
								type="text"
								value={editor.tagDraft}
								onChange={(e) => editor.setTagDraft(e.target.value)}
								onKeyDown={(e) => {
									if (e.key === "Enter") {
										e.preventDefault();
										editor.handleAddTag();
									}
								}}
								placeholder="Type a tag and press Enter..."
							/>
							<CancelButton $large={large} onClick={editor.handleAddTag}>
								<Plus size={13} /> Add
							</CancelButton>
						</TagInputRow>
						{editor.tagsState.length > 0 && (
							<TagChips>
								{editor.tagsState.map((t) => (
									<TagChip key={t} $large={large}>
										{t}
										<button onClick={() => editor.removeTag(t)}>
											<X size={11} />
										</button>
									</TagChip>
								))}
							</TagChips>
						)}
					</EditRow>

					<EditActions>
						<SaveButton $large={large} onClick={editor.handleSave}>
							Save changes
						</SaveButton>
						<CancelButton $large={large} onClick={() => editor.setEditing(false)}>
							Cancel
						</CancelButton>
					</EditActions>
				</EditPanel>
			)}

			<ActionsRow $large={large}>
				<PageStepper current={current} total={total ?? undefined} onChange={(delta) => adjustProgress({ entry, delta })} />
				<MediaTypeMenu mediaType={entry.mediaType} onChange={(mediaType) => updateMediaType({ entry, mediaType })} />
				<StatusMenu status={entry.status} onChange={(status) => updateStatus({ entry, status })} />
				<MoveMenu sections={sections} entryId={entry.id} onMove={(sectionId) => moveEntry({ entryId: entry.id, targetSectionId: sectionId, sections })} />
				<ActionButton $large={large} onClick={() => setPickingSource(true)}>
					<RefreshCw size={13} /> Refetch Source
				</ActionButton>
				<ActionButton $danger $large={large} onClick={() => editor.handleDeleteClick(onDeleted)}>
					<Trash2 size={13} /> Delete
				</ActionButton>
			</ActionsRow>

			{pickingSource && (
				<SourceMatchPicker
					entryTitle={displayTitle}
					onClose={() => setPickingSource(false)}
					onSelect={(source) =>
						new Promise<void>((resolve, reject) => {
							applySource(
								{ entryId: entry.id, source },
								{
									onSuccess: () => {
										setPickingSource(false);
										resolve();
									},
									onError: reject,
								},
							);
						})
					}
				/>
			)}

			{lightboxOpen && displayCover && <ImageLightbox src={displayCover} alt={displayTitle} onClose={() => setLightboxOpen(false)} />}

			{editor.confirmUI}
		</>
	);
};
