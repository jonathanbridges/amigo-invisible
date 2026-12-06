import { readParty, writeParty } from './storage';
import { Gifter } from '../components/GifterListItem/types';

const people = (...names: string[]): Gifter[] => names.map((name) => ({ name, bannedReceivers: [] }));

beforeEach(() => {
	localStorage.clear();
});

test('saves the list and brings the links back on both people', () => {
	const gifters = people('Ada', 'Bea', 'Cam');
	gifters[0].bannedReceivers = ['Bea'];
	writeParty(gifters, new Map());

	const saved = readParty();
	expect(saved.gifters.find((person) => person.name === 'Ada')?.bannedReceivers).toEqual(['Bea']);
	expect(saved.gifters.find((person) => person.name === 'Bea')?.bannedReceivers).toEqual(['Ada']);
	expect(saved.result.size).toBe(0);
});

test('keeps a draw that still matches the list', () => {
	const gifters = people('Ada', 'Bea', 'Cam', 'Dee');
	gifters[0].bannedReceivers = ['Bea'];
	gifters[1].bannedReceivers = ['Ada'];
	const result = new Map([
		['Ada', 'Cam'],
		['Cam', 'Bea'],
		['Bea', 'Dee'],
		['Dee', 'Ada']
	]);
	writeParty(gifters, result);

	expect(Array.from(readParty().result.entries())).toEqual([
		['Ada', 'Cam'],
		['Cam', 'Bea'],
		['Bea', 'Dee'],
		['Dee', 'Ada']
	]);
});

test('drops a draw that pairs a couple', () => {
	localStorage.setItem(
		'amigo-invisible-party',
		JSON.stringify({
			gifters: [
				{ name: 'Ada', bannedReceivers: ['Bea'] },
				{ name: 'Bea', bannedReceivers: ['Ada'] },
				{ name: 'Cam', bannedReceivers: [] }
			],
			result: [
				['Ada', 'Bea'],
				['Bea', 'Cam'],
				['Cam', 'Ada']
			]
		})
	);

	const saved = readParty();
	expect(saved.gifters).toHaveLength(3);
	expect(saved.result.size).toBe(0);
});

test('ignores a broken save', () => {
	localStorage.setItem('amigo-invisible-party', '{');
	expect(readParty()).toEqual({ gifters: [], result: new Map() });
});
