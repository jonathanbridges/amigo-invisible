import type { FC } from 'react';
import Select, { MultiValue, StylesConfig } from 'react-select';
import { Gifter } from '../GifterListItem/types';

interface Props {
	/**
	 * The current gifter
	 */
	currentGifter: Gifter;
	/**
	 * The list of possible recipients
	 */
	gifters: Gifter[];
	/**
	 * Links or unlinks people who should not exchange gifts
	 */
	onExclude: (name: string, excluded: string[]) => void;
}

interface SelectOption {
	value: string;
	label: string;
}

/**
 * Renders the people this gifter should not exchange gifts with
 */
const MultiSelect: FC<Props> = ({ currentGifter, gifters, onExclude }) => {
	const options: SelectOption[] = gifters
		.filter((gifter) => gifter.name !== currentGifter.name)
		.map((gifter) => ({
			value: gifter.name,
			label: gifter.name
		}));

	const value = options.filter((option) => currentGifter.bannedReceivers.includes(option.value));
	const selectStyles = linkStyles(currentGifter.name);

	function handleChange(selected: MultiValue<SelectOption>): void {
		onExclude(
			currentGifter.name,
			selected.map((option) => option.value)
		);
	}

	if (options.length === 0) {
		return null;
	}

	return (
		<Select
			inputId={`exclude-${currentGifter.name}`}
			aria-label={`Won't exchange with for ${currentGifter.name}`}
			placeholder="Won't exchange with..."
			onChange={handleChange}
			value={value}
			isClearable={false}
			isMulti
			name='recipients'
			options={options}
			styles={selectStyles}
			className='basic-multi-select'
			classNamePrefix='select'
		/>
	);
};
const PASTELS = [
	{ background: '#fde2e4', color: '#9b3a44' },
	{ background: '#e3f4e4', color: '#24633a' },
	{ background: '#dbeafe', color: '#1e4b8a' },
	{ background: '#fff1c9', color: '#7a5b12' },
	{ background: '#efe4fb', color: '#5b3d86' },
	{ background: '#ffe4d6', color: '#8a4b2a' },
	{ background: '#d5f5f2', color: '#1d6b66' },
	{ background: '#fce1f1', color: '#8a3a6a' }
];

function pairPastel(owner: string, other: string): { background: string; color: string } {
	const key = [owner, other].sort((left, right) => left.localeCompare(right)).join('|');
	let hash = 0;
	for (const character of key) {
		hash = (hash * 33 + character.charCodeAt(0)) >>> 0;
	}
	return PASTELS[hash % PASTELS.length];
}

function linkStyles(owner: string): StylesConfig<SelectOption, true> {
	return {
		multiValue: (base, { data }) => {
			const pastel = pairPastel(owner, data.value);
			return {
				...base,
				backgroundColor: pastel.background,
				borderRadius: 999,
				overflow: 'hidden'
			};
		},
		multiValueLabel: (base, { data }) => {
			const pastel = pairPastel(owner, data.value);
			return {
				...base,
				color: pastel.color,
				fontWeight: 600,
				paddingLeft: 10
			};
		},
		multiValueRemove: (base, { data }) => {
			const pastel = pairPastel(owner, data.value);
			return {
				...base,
				color: pastel.color,
				borderRadius: 999,
				':hover': {
					backgroundColor: pastel.color,
					color: '#fff'
				}
			};
		}
	};
}

export default MultiSelect;
