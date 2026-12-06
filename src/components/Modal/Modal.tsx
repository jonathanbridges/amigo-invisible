import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Button, ListGroup } from 'react-bootstrap';
import { ArrowRight, Clipboard, Dice5Fill } from 'react-bootstrap-icons';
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
	const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

	useEffect(() => {
		if (!show) {
			setConfirmingReset(false);
			setSnowing(false);
			setCopyState('idle');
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
		setCopyState('idle');
	}, [shuffleKey]);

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

	async function copyResults(): Promise<void> {
		const text = emailForResults(result);
		try {
			await navigator.clipboard.writeText(text);
			setCopyState('copied');
		} catch {
			try {
				copyWithTextarea(text);
				setCopyState('copied');
			} catch {
				setCopyState('failed');
			}
		}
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
							<Button
								variant='outline-secondary'
								onClick={() => void copyResults()}
								aria-label={copyLabel(copyState)}
							>
								<Clipboard className='me-2' aria-hidden size={18} />
								{copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Try again' : 'Copy'}
							</Button>
						</>
					)}
				</div>
			</div>
		</div>
	);
};

function copyLabel(state: 'idle' | 'copied' | 'failed'): string {
	if (state === 'copied') {
		return 'Results copied';
	}
	if (state === 'failed') {
		return "Couldn't copy the results";
	}
	return 'Copy results';
}

/**
 * Copies through a text field when the clipboard API is unavailable
 */
function copyWithTextarea(text: string): void {
	const area = document.createElement('textarea');
	area.value = text;
	area.setAttribute('readonly', '');
	area.style.position = 'fixed';
	area.style.left = '0';
	area.style.top = '0';
	area.style.opacity = '0';
	document.body.appendChild(area);
	area.focus();
	area.select();
	const copied = document.execCommand('copy');
	area.remove();
	if (!copied) {
		throw new Error('copy failed');
	}
}

/**
 * Plain text a person can paste into an email
 */
export function emailForResults(result: Map<string, string>): string {
	const lines = Array.from(result).map(([giver, recipient]) => `${giver} gives to ${recipient}`);
	return ['Secret Santa', '', ...lines].join('\n');
}

function prefersReducedMotion(): boolean {
	return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default ModalComponent;
