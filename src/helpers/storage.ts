import { Gifter } from '../components/GifterListItem/types';
import { linkExclusions } from './utils';

const PARTY_KEY = 'amigo-invisible-party';

export interface SavedParty {
	gifters: Gifter[];
	result: Map<string, string>;
}

/**
 * Reads the saved names, links, and latest draw
 */
export function readParty(): SavedParty {
	try {
		const raw = window.localStorage.getItem(PARTY_KEY);
		if (!raw) {
			return emptyParty();
		}
		return normalizeParty(JSON.parse(raw));
	} catch {
		return emptyParty();
	}
}

/**
 * Remembers the names, links, and latest draw for the next visit
 */
export function writeParty(gifters: Gifter[], result: Map<string, string>): void {
	try {
		window.localStorage.setItem(
			PARTY_KEY,
			JSON.stringify({
				gifters,
				result: Array.from(result.entries())
			})
		);
	} catch {
		// Storage can be blocked. The list still works for this visit.
	}
}

function emptyParty(): SavedParty {
	return { gifters: [], result: new Map() };
}

function normalizeParty(value: unknown): SavedParty {
	if (!value || typeof value !== 'object') {
		return emptyParty();
	}
	const gifters = normalizeGifters((value as { gifters?: unknown }).gifters);
	const result = normalizeResult((value as { result?: unknown }).result, gifters);
	return { gifters, result };
}

function normalizeGifters(value: unknown): Gifter[] {
	if (!Array.isArray(value)) {
		return [];
	}

	const drafts: { name: string; banned: string[] }[] = [];
	const seen = new Set<string>();
	value.forEach((item) => {
		if (!item || typeof item !== 'object') {
			return;
		}
		const name = (item as { name?: unknown }).name;
		if (typeof name !== 'string') {
			return;
		}
		const trimmed = name.trim();
		if (!trimmed || seen.has(trimmed)) {
			return;
		}
		seen.add(trimmed);
		const banned = (item as { bannedReceivers?: unknown }).bannedReceivers;
		drafts.push({
			name: trimmed,
			banned: Array.isArray(banned) ? banned.filter((entry): entry is string => typeof entry === 'string') : []
		});
	});

	const names = new Set(drafts.map((draft) => draft.name));
	const pairs = new Map<string, [string, string]>();
	drafts.forEach((draft) => {
		draft.banned.forEach((other) => {
			if (other === draft.name || !names.has(other)) {
				return;
			}
			const [left, right] = draft.name < other ? [draft.name, other] : [other, draft.name];
			pairs.set(`${left.length}:${left}${right.length}:${right}`, [left, right]);
		});
	});

	let gifters = drafts.map((draft) => ({ name: draft.name, bannedReceivers: [] as string[] }));
	pairs.forEach(([left, right]) => {
		const current = gifters.find((gifter) => gifter.name === left)?.bannedReceivers ?? [];
		gifters = linkExclusions(gifters, left, [...current, right]);
	});
	return gifters;
}

function normalizeResult(value: unknown, gifters: Gifter[]): Map<string, string> {
	if (!Array.isArray(value) || value.length !== gifters.length) {
		return new Map();
	}

	const names = new Set(gifters.map((gifter) => gifter.name));
	const result = new Map<string, string>();
	for (const entry of value) {
		if (!Array.isArray(entry) || entry.length !== 2) {
			return new Map();
		}
		const [giver, recipient] = entry;
		if (typeof giver !== 'string' || typeof recipient !== 'string') {
			return new Map();
		}
		if (!names.has(giver) || !names.has(recipient) || giver === recipient || result.has(giver)) {
			return new Map();
		}
		result.set(giver, recipient);
	}

	if (new Set(result.values()).size !== gifters.length) {
		return new Map();
	}
	const blocked = gifters.some((gifter) => {
		const recipient = result.get(gifter.name);
		return !recipient || gifter.bannedReceivers.includes(recipient);
	});
	return blocked ? new Map() : result;
}
