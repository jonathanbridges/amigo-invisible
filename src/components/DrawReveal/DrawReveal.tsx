import { useEffect, useRef, useState } from 'react';
import type { FC } from 'react';
import logo from '../../logo.png';
import styles from './DrawReveal.module.scss';

const SANTA_DELAY = 560;
const POP_MS = 420;
const SPIN_MS = 3400;
const DROP_MS = 480;

interface Plan {
	/**
	 * When Santa arrives
	 */
	santaDelay: number;
	/**
	 * How long a name takes to pop, spin, and drop
	 */
	popMs: number;
	spinMs: number;
	dropMs: number;
	/**
	 * When each name pops in, in list order
	 */
	popDelays: number[];
	/**
	 * When the orbit starts, after every name is visible
	 */
	spinStart: number;
	/**
	 * When each name flies into the hat, in a shuffled order
	 */
	dropDelays: number[];
	/**
	 * When the hat starts shaking
	 */
	shakeStart: number;
	/**
	 * When the results should replace the ceremony
	 */
	revealAt: number;
}

interface Props {
	/**
	 * Names being drawn
	 */
	names: string[];
	/**
	 * Whether the ceremony is fading out over the results
	 */
	leaving: boolean;
	/**
	 * A short replay for Shuffle. The first draw keeps the full ceremony.
	 */
	quick?: boolean;
	/**
	 * Called when the ceremony finishes
	 */
	onDone: () => void;
}

/**
 * Clears into Santa, orbits the names, then drops them into the hat
 */
const DrawReveal: FC<Props> = ({ names, leaving, quick = false, onDone }) => {
	const onDoneRef = useRef(onDone);
	onDoneRef.current = onDone;
	const [plan] = useState(() => buildPlan(names.length, quick));

	useEffect(() => {
		const timer = window.setTimeout(() => onDoneRef.current(), plan.revealAt);
		return () => window.clearTimeout(timer);
	}, [plan.revealAt]);

	return (
		<div
			className={`${styles.overlay} ${quick ? styles.quick : ''} ${leaving ? styles.leaving : ''}`}
			role='status'
			aria-live='polite'
			style={{
				['--santa' as string]: `${plan.santaDelay}ms`,
				['--pop' as string]: `${plan.popMs}ms`,
				['--spin' as string]: `${plan.spinMs}ms`,
				['--spin-delay' as string]: `${plan.spinStart}ms`,
				['--drop' as string]: `${plan.dropMs}ms`,
				['--shake-start' as string]: `${plan.shakeStart}ms`
			}}
		>
			<span className='visually-hidden'>Drawing names</span>
			<div className={styles.stage}>
				<div className={styles.wobble}>
					<div className={styles.ring}>
						{names.map((name, index) => (
							<span
								key={name}
								className={styles.chip}
								aria-hidden
								style={{
									['--x' as string]: `${Math.cos(angleFor(index, names.length)) * radiusFor(index)}px`,
									['--y' as string]: `${Math.sin(angleFor(index, names.length)) * radiusFor(index)}px`,
									['--pop-delay' as string]: `${plan.popDelays[index]}ms`,
									['--drop-delay' as string]: `${plan.dropDelays[index]}ms`
								}}
							>
								{name}
							</span>
						))}
					</div>
				</div>
				<img src={logo} alt='' className={styles.hat} />
			</div>
		</div>
	);
};

function angleFor(index: number, count: number): number {
	return (index / count) * Math.PI * 2 - Math.PI / 2;
}

function radiusFor(index: number): number {
	return 132 + (index % 3) * 22;
}

function buildPlan(count: number, quick: boolean): Plan {
	const popMs = quick ? 180 : POP_MS;
	const spinMs = quick ? 700 : SPIN_MS;
	const dropMs = quick ? 190 : DROP_MS;
	const popStagger = quick ? Math.min(46, 200 / Math.max(count, 1)) : Math.min(180, 900 / Math.max(count, 1));
	const popStart = quick ? 250 : 980;
	const popDelays = Array.from({ length: count }, (_, index) => popStart + index * popStagger);
	const spinStart = popStart + Math.max(count - 1, 0) * popStagger + popMs + (quick ? 40 : 160);
	const order = shuffled(count);
	const dropDelays = new Array<number>(count);
	let cursor = spinStart + spinMs + (quick ? 30 : 80);
	order.forEach((nameIndex, turn) => {
		if (turn > 0) {
			cursor += quick ? 70 : 420 + Math.floor(Math.random() * 180);
		}
		dropDelays[nameIndex] = cursor;
	});
	const lastDrop = count === 0 ? cursor : Math.max(...dropDelays);
	const firstDrop = count === 0 ? cursor : Math.min(...dropDelays);
	return {
		santaDelay: quick ? 40 : SANTA_DELAY,
		popMs,
		spinMs,
		dropMs,
		popDelays,
		spinStart,
		dropDelays,
		shakeStart: firstDrop + (quick ? 40 : 120),
		revealAt: lastDrop + dropMs + (quick ? 70 : 280)
	};
}

function shuffled(count: number): number[] {
	const order = Array.from({ length: count }, (_, index) => index);
	for (let index = order.length - 1; index > 0; index -= 1) {
		const swap = Math.floor(Math.random() * (index + 1));
		const current = order[index];
		order[index] = order[swap];
		order[swap] = current;
	}
	return order;
}

export default DrawReveal;
