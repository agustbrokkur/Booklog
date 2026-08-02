import type { EntryId, SeriesId, SectionId } from "./ids.ts";
import type { Entry } from "./entry.model.ts";
import type { Section } from "./section.model.ts";
import type { Series } from "./series.model.ts";
import type { Relation, RelationKind } from "./relation.model.ts";

export type GroupType = 'reading' | 'read' | 'backlog' | 'other';
export const GROUP_TYPES: GroupType[] = ['reading', 'read', 'backlog', 'other'] as const;

export type MediaType = 'novel' | 'novella' | 'novelette' | 'short_story' | 'anthology' | 'magazine' | 'other';
export const MEDIA_TYPES: MediaType[] = ['novel', 'novella', 'novelette', 'short_story', 'anthology', 'magazine', 'other'] as const;

// Single source of truth for reading state. GroupType stays purely presentational (sidebar grouping/colour only).
export type Status = "unsorted" | "backlog" | "reading" | "on_hold" | "read" | "dropped";
export const STATUSES: Status[] = ["unsorted", "backlog", "reading", "on_hold", "read", "dropped"] as const;

export type Library = {
    entries: Record<EntryId, Entry>;
    sections: Record<SectionId, Section>;
    series: Record<SeriesId, Series>;
    relations: Relation[];
};

export type Neighbour = { id: EntryId; kind: RelationKind; inverse: boolean };

export type LibraryIndex = {
    sectionsByEntry: Map<EntryId, SectionId[]>;
    seriesByEntry: Map<EntryId, SeriesId>;
    neighbours: Map<EntryId, Neighbour[]>;
};

/** Derived, never persisted. Containers own ordered membership; reverse lookups are derived — never store both directions. */
export function buildIndex(data: Library): LibraryIndex {
    const sectionsByEntry = new Map<EntryId, SectionId[]>();
    for (const section of Object.values(data.sections)) {
        if (section.kind !== "manual") continue;
        for (const entryId of section.entryIds) {
            const list = sectionsByEntry.get(entryId);
            if (list) list.push(section.id);
            else sectionsByEntry.set(entryId, [section.id]);
        }
    }

    const seriesByEntry = new Map<EntryId, SeriesId>();
    for (const series of Object.values(data.series)) {
        for (const entryId of series.entryIds) {
            seriesByEntry.set(entryId, series.id);
        }
    }

    const neighbours = new Map<EntryId, Neighbour[]>();
    const addNeighbour = (of: EntryId, neighbour: Neighbour) => {
        const list = neighbours.get(of);
        if (list) list.push(neighbour);
        else neighbours.set(of, [neighbour]);
    };
    for (const relation of data.relations) {
        addNeighbour(relation.from, { id: relation.to, kind: relation.kind, inverse: false });
        addNeighbour(relation.to, { id: relation.from, kind: relation.kind, inverse: true });
    }

    return { sectionsByEntry, seriesByEntry, neighbours };
}
