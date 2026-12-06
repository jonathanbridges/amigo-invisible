import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Button, ListGroup } from 'react-bootstrap';
import { ArrowRight, Dice5Fill } from 'react-bootstrap-icons';
import SnowBurst from '../Particles/SnowBurst';
import styles from './Modal.module.scss';

interface Props {
	/**
	 * Whether or not to show the results
	 */
	show: boolean;
	/**
	 * Changes whenever the draw is shuffled so the list can replay its entrance
	 */
	shuffleKey: number;
	/**
	 * Callback function used to close the results
	 */
	onHide: () => void;
	/**
	 * The result of the name draw
	 */
	result: Map<string, string>;
	/**
	 * Draws again and replays the ceremony
	 */
	onShuffle: () => void;
	/**
	 * Callback function used to reset/clear the name list
	 */
	onReset: () => void;
}

/**
 * Shows the draw results on the cleared page
 */
const ModalComponent: FC<Props> = ({ show, shuffleKey, onHide, result, onShuffle, onReset }) => {
	const [confirmingReset, setConfirmingReset] = useState(false);
	const [snowing, setSnowing] = useState(false);

	useEffect(() => {
		if (!show) {
			setConfirmingReset(false);
			setSnowing(false);
			return;
		}
		if (prefersReducedMotion()) {
			return;
		}
		setSnowing(true);
		const timer = window.setTimeout(() => setSnowing(false), 1100);
		return () => window.clearTimeout(timer);
	}, [show]);

	useEffect(() => {
		if (!show) {
			return;
		}
		function onKey(event: KeyboardEvent): void {
			if (event.key === 'Escape') {
				setConfirmingReset(false);
				onHide();
			}
		}
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [show, onHide]);

	function hide(): void {
		setConfirmingReset(false);
		onHide();
	}

	if (!show) {
		return null;
	}

	return (
		<div className={styles.screen} role='dialog' aria-modal='true' aria-labelledby='draw-results-title' onClick={hide}>
			{snowing && <SnowBurst />}
			<div className={styles.card} onClick={(event) => event.stopPropagation()}>
				<div className={styles.header}>
					<h2 id='draw-results-title' className={styles.title}>
						Snow get giftin'
					</h2>
					<button type='button' className='btn-close' aria-label='Close' onClick={hide} />
				</div>
				<ListGroup variant='flush' as='ul' key={shuffleKey} className={styles.pairings}>
					{Array.from(result).map(([gifter, recipient]) => {
						return (
							<ListGroup.Item className={styles.pairing} as='li' key={gifter}>
								<span className={styles.giver}>{gifter}</span>
								<ArrowRight className={styles.arrow} aria-hidden />
								<span className={styles.recipient}>{recipient}</span>
							</ListGroup.Item>
						);
					})}
				</ListGroup>
				<div className={styles.footer}>
					{confirmingReset ? (
						<div className={styles.confirm}>
							<span>Clear everyone from the list?</span>
							<div className='d-flex gap-2'>
								<Button variant='outline-secondary' onClick={() => setConfirmingReset(false)}>
									Keep names
								</Button>
								<Button variant='danger' onClick={onReset}>
									Clear list
								</Button>
							</div>
						</div>
					) : (
						<>
							<Button className='me-auto' variant='outline-danger' onClick={() => setConfirmingReset(true)}>
								Reset
							</Button>
							<Button variant='secondary' onClick={onShuffle}>
								<Dice5Fill className='me-2' aria-hidden size={18} />
								Shuffle
							</Button>
							<Button variant='outline-secondary' onClick={() => window.print()}>
								Print
							</Button>
						</>
					)}
				</div>
			</div>
		</div>
	);
};

function prefersReducedMotion(): boolean {
	return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default ModalComponent;
