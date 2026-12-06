import { forwardRef } from 'react';
import { CloseButton, ListGroup } from 'react-bootstrap';
import MultiSelect from '../MultiSelect/MultiSelect';
import { Gifter } from './types';
import styles from './GlitterListItem.module.scss';

interface Props {
	/**
	 * The gifter
	 */
	currentGifter: Gifter;
	/**
	 * Links or unlinks people who should not exchange gifts
	 */
	onExclude: (name: string, excluded: string[]) => void;
	/**
	 * Callback function used to remove a gifter from the list
	 */
	removeGifter: (gifter: Gifter) => void;
	/**
	 * The list of gifters
	 */
	gifters: Gifter[];
}

/**
 * Renders a gifter in the gifter list
 */
const GifterListItem = forwardRef<HTMLLIElement, Props>(
	({ currentGifter, onExclude, removeGifter, gifters }, ref) => {
		return (
			<ListGroup.Item ref={ref} as='li' className={`d-flex justify-content-between align-items-center ${styles.item}`}>
				<div className={`fw-bold ${styles.name}`}>{currentGifter.name}</div>
				<div className={styles.exclude}>
					<MultiSelect currentGifter={currentGifter} gifters={gifters} onExclude={onExclude} />
				</div>
				<CloseButton
					className={styles.remove}
					aria-label={`Remove ${currentGifter.name} from the list`}
					onClick={() => removeGifter(currentGifter)}
				/>
			</ListGroup.Item>
		);
	}
);
export default GifterListItem;
