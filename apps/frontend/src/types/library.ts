import type { Entry } from "./entry";
import type { Section } from "./section";
import type { Series } from "./series";
import type { Relation } from "./relation";

export type Library = {
	entries: Record<string, Entry>;
	sections: Record<string, Section>;
	series: Record<string, Series>;
	relations: Relation[];
};
