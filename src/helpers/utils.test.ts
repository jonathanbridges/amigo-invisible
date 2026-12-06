import drawNames, { canAssignGifters, linkExclusions, removeLinkedGifter } from './utils';
import { Gifter } from '../components/GifterListItem/types';

const people = (...names: string[]): Gifter[] => names.map((name) => ({ name, bannedReceivers: [] }));

test('linking two people blocks the draw in both directions', () => {
	const linked = linkExclusions(people('Ada', 'Bea', 'Cam'), 'Ada', ['Bea']);

	expect(linked.find((person) => person.name === 'Ada')?.bannedReceivers).toEqual(['Bea']);
	expect(linked.find((person) => person.name === 'Bea')?.bannedReceivers).toEqual(['Ada']);
	expect(canAssignGifters(linked)).toBe(false);
});

test('removing someone also clears their link', () => {
	const linked = linkExclusions(people('Ada', 'Bea', 'Cam'), 'Ada', ['Bea']);
	const remaining = removeLinkedGifter(linked, 'Ada');

	expect(remaining.map((person) => person.name)).toEqual(['Bea', 'Cam']);
	expect(remaining.find((person) => person.name === 'Bea')?.bannedReceivers).toEqual([]);
});

test('two couples can be drawn without pairing partners', () => {
	const linked = linkExclusions(linkExclusions(people('Ada', 'Bea', 'Cam', 'Dee'), 'Ada', ['Bea']), 'Cam', ['Dee']);

	expect(canAssignGifters(linked)).toBe(true);

	drawNames(linked, (result) => {
		expect(result.get('Ada')).not.toBe('Bea');
		expect(result.get('Bea')).not.toBe('Ada');
		expect(result.get('Cam')).not.toBe('Dee');
		expect(result.get('Dee')).not.toBe('Cam');
		expect(result.size).toBe(4);
	});
});
