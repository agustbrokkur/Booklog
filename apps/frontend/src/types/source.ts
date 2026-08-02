import type { EntrySource } from "./entry";

/** A single search result from either provider (Open Library or Google Books, see `provider` on `EntrySource`) — `printType` is a Google-only field (null from Open Library); `authors` is shown in the picker but not persisted onto the entry (author is promoted onto the entry itself, not the source cache). */
export type SourceCandidate = EntrySource & { printType: string | null; authors: string[] };
