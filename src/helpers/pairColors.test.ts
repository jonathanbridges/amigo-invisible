import { linkExclusions } from './utils';
import { Gifter } from '../components/GifterListItem/types';
import { PAIR_COLORS, colorsForGifters, pairKey } from './pairColors';

const people = (...names: string[]): Gifter[] => names.map((name) => ({ name, bannedReceivers: [] }));

test('gives each couple a different color', () => {
	const gifters = linkExclusions(linkExclusions(people('Ada', 'Bea', 'Cam', 'Dee'), 'Ada', ['Bea']), 'Cam', ['Dee']);
	const colors = colorsForGifters(gifters);

	expect(colors.get(pairKey('Ada', 'Bea'))?.background).not.toBe(colors.get(pairKey('Cam', 'Dee'))?.background);
	expect(colors.get(pairKey('Bea', 'Ada'))).toEqual(colors.get(pairKey('Ada', 'Bea')));
});

test('keeps earlier colors when another couple is added', () => {
	const first = linkExclusions(people('Ada', 'Bea', 'Cam'), 'Ada', ['Bea']);
	const next = linkExclusions([...first, { name: 'Dee', bannedReceivers: [] }], 'Cam', ['Dee']);
	const before = colorsForGifters(first).get(pairKey('Ada', 'Bea'));
	const after = colorsForGifters(next).get(pairKey('Ada', 'Bea'));

	expect(after).toEqual(before);
});

test('reuses a color only after every pastel is taken', () => {
	const pairCount = PAIR_COLORS.length + 1;
	let gifters = people(...Array.from({ length: pairCount * 2 }, (_, index) => `Person ${index}`));
	for (let index = 0; index < pairCount; index += 1) {
		gifters = linkExclusions(gifters, gifters[index * 2].name, [gifters[index * 2 + 1].name]);
	}
	const backgrounds = [...colorsForGifters(gifters).values()].map((color) => color.background);

	expect(backgrounds).toHaveLength(pairCount);
	expect(new Set(backgrounds).size).toBe(PAIR_COLORS.length);
});
