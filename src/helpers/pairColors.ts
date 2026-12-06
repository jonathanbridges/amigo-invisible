import { Gifter } from '../components/GifterListItem/types';

export interface PairColor {
	background: string;
	color: string;
}

export const PAIR_COLORS: PairColor[] = [
	{ background: '#fde2e4', color: '#9b3a44' },
	{ background: '#e3f4e4', color: '#24633a' },
	{ background: '#dbeafe', color: '#1e4b8a' },
	{ background: '#fff1c9', color: '#7a5b12' },
	{ background: '#efe4fb', color: '#5b3d86' },
	{ background: '#ffe4d6', color: '#8a4b2a' },
	{ background: '#d5f5f2', color: '#1d6b66' },
	{ background: '#fce1f1', color: '#8a3a6a' },
	{ background: '#e4e9ff', color: '#343d86' },
	{ background: '#f2f8d8', color: '#4c6516' },
	{ background: '#d9f3ff', color: '#0e5c82' },
	{ background: '#f8ecdf', color: '#6a4b2e' }
];

/**
 * Gives each linked pair its own pastel until the palette runs out
 */
export function colorsForGifters(gifters: Gifter[]): Map<string, PairColor> {
	const pairs: string[] = [];
	const seen = new Set<string>();
	gifters.forEach((gifter) => {
		gifter.bannedReceivers.forEach((other) => {
			const key = pairKey(gifter.name, other);
			if (!seen.has(key)) {
				seen.add(key);
				pairs.push(key);
			}
		});
	});

	const used = new Array<number>(PAIR_COLORS.length).fill(0);
	const colors = new Map<string, PairColor>();
	pairs.forEach((key) => {
		const index = nextColor(used, hashPair(key));
		used[index] += 1;
		colors.set(key, PAIR_COLORS[index]);
	});
	return colors;
}

export function pairKey(left: string, right: string): string {
	return [left, right].sort((a, b) => a.localeCompare(b)).join('|');
}

function nextColor(used: number[], preferred: number): number {
	let best = preferred % used.length;
	for (let step = 1; step < used.length; step += 1) {
		const index = (preferred + step) % used.length;
		if (used[index] < used[best]) {
			best = index;
		}
	}
	return best;
}

function hashPair(key: string): number {
	let hash = 0;
	for (const character of key) {
		hash = (hash * 33 + character.charCodeAt(0)) >>> 0;
	}
	return hash % PAIR_COLORS.length;
}
