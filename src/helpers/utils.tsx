import { Gifter } from '../components/GifterListItem/types';

/**
 * Keeps "won't exchange" links on both people.
 * Choosing Bea for Ada also chooses Ada for Bea, and removing one side removes the other.
 */
export function linkExclusions(gifters: Gifter[], name: string, excluded: string[]): Gifter[] {
	const excludedNames = new Set(excluded.filter((person) => person !== name));

	return gifters.map((gifter) => {
		if (gifter.name === name) {
			return { ...gifter, bannedReceivers: [...excludedNames] };
		}

		const bannedReceivers = gifter.bannedReceivers.filter((person) => person !== name);
		if (excludedNames.has(gifter.name)) {
			bannedReceivers.push(name);
		}

		return { ...gifter, bannedReceivers };
	});
}

/**
 * Removes a person and any links that pointed at them
 */
export function removeLinkedGifter(gifters: Gifter[], name: string): Gifter[] {
	return gifters
		.filter((gifter) => gifter.name !== name)
		.map((gifter) => ({
			...gifter,
			bannedReceivers: gifter.bannedReceivers.filter((person) => person !== name)
		}));
}

/**
 * Whether this group has a draw where nobody gifts themself or a linked person
 */
export function canAssignGifters(gifters: Gifter[]): boolean {
	return findAssignment(gifters) !== null;
}

/**
 * Picks a random valid draw and reports it
 */
export default function drawNames(gifters: Gifter[], updateResult: (result: Map<string, string>) => void): void {
	const result = findAssignment(gifters, true);
	if (result) {
		updateResult(result);
	}
}

function findAssignment(gifters: Gifter[], randomize = false): Map<string, string> | null {
	const count = gifters.length;
	if (count < 2) {
		return null;
	}

	const recipientsByGiver = gifters.map((gifter) => {
		const excluded = new Set(gifter.bannedReceivers);
		const recipients: number[] = [];
		gifters.forEach((recipient, index) => {
			if (recipient.name !== gifter.name && !excluded.has(recipient.name)) {
				recipients.push(index);
			}
		});
		if (randomize) {
			shuffle(recipients);
		}
		return recipients;
	});

	const giverOrder = gifters.map((_, index) => index);
	if (randomize) {
		shuffle(giverOrder);
	}

	const giverForRecipient = new Array<number>(count).fill(-1);

	const visit = (giver: number, seen: boolean[]): boolean => {
		for (const recipient of recipientsByGiver[giver]) {
			if (seen[recipient]) {
				continue;
			}
			seen[recipient] = true;
			const matchedGiver = giverForRecipient[recipient];
			if (matchedGiver === -1 || visit(matchedGiver, seen)) {
				giverForRecipient[recipient] = giver;
				return true;
			}
		}
		return false;
	};

	for (const giver of giverOrder) {
		if (!visit(giver, new Array<boolean>(count).fill(false))) {
			return null;
		}
	}

	const result = new Map<string, string>();
	giverForRecipient.forEach((giver, recipient) => {
		result.set(gifters[giver].name, gifters[recipient].name);
	});
	return result;
}

function shuffle(items: number[]): void {
	for (let index = items.length - 1; index > 0; index--) {
		const swapIndex = Math.floor(Math.random() * (index + 1));
		const current = items[index];
		items[index] = items[swapIndex];
		items[swapIndex] = current;
	}
}
