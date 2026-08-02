// utils/formatRating.ts

/** Caps a rating to at most 2 decimal places without padding trailing zeros (4 stays 4, 4.5 stays 4.5, 4.462191... becomes 4.46). */
export function roundRating(value: number): number {
	return Math.round(value * 100) / 100;
}
