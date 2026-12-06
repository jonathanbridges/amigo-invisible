import type { FC } from 'react';
import Select, { MultiValue, StylesConfig } from 'react-select';
import { PairColor, colorsForGifters, pairKey } from '../../helpers/pairColors';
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
	const selectStyles = linkStyles(currentGifter.name, colorsForGifters(gifters));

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
function linkStyles(owner: string, colors: Map<string, PairColor>): StylesConfig<SelectOption, true> {
	const pastelFor = (other: string) => colors.get(pairKey(owner, other)) ?? { background: '#fde2e4', color: '#9b3a44' };

	return {
		multiValue: (base, { data }) => {
			const pastel = pastelFor(data.value);
			return {
				...base,
				backgroundColor: pastel.background,
				borderRadius: 999,
				overflow: 'hidden'
			};
		},
		multiValueLabel: (base, { data }) => {
			const pastel = pastelFor(data.value);
			return {
				...base,
				color: pastel.color,
				fontWeight: 600,
				paddingLeft: 10
			};
		},
		multiValueRemove: (base, { data }) => {
			const pastel = pastelFor(data.value);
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
