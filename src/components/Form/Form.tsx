import { useRef, useState } from 'react';
import type { FC, FormEvent } from 'react';
import { CSSTransition } from 'react-transition-group';
import { Button, Form } from 'react-bootstrap';
import { VolumeMute, VolumeUp } from 'react-bootstrap-icons';
import { playAddChime } from '../../helpers/sound';
import { Gifter } from '../GifterListItem/types';
import Snowman from '../Snowman/Snowman';
import styles from './Form.module.scss';

interface Props {
	/**
	 * People already on the list
	 */
	gifters: Gifter[];
	/**
	 * Adds one person, or a couple who will not draw each other
	 */
	onAddPeople: (people: Gifter[]) => void;
	/**
	 * Draws names when the group is valid
	 */
	onDrawNames: () => void;
	/**
	 * Whether the draw can run
	 */
	canDraw: boolean;
	/**
	 * Why the draw is unavailable, once someone has been added
	 */
	drawHint: string | null;
	/**
	 * Whether the draw should play music
	 */
	soundOn: boolean;
	/**
	 * Opts in or out of the draw music
	 */
	onToggleSound: () => void;
}

/**
 * Renders the form where users add people, link couples, and draw names
 */
const FormComponent: FC<Props> = ({ gifters, onAddPeople, onDrawNames, canDraw, drawHint, soundOn, onToggleSound }) => {
	const [asCouple, setAsCouple] = useState(false);
	const [name, setName] = useState('');
	const [partner, setPartner] = useState('');
	const [error, setError] = useState<string | null>(null);
	const partnerRef = useRef<HTMLDivElement>(null);

	function handleSubmit(event: FormEvent<HTMLFormElement>): void {
		event.preventDefault();

		const primary = name.trim();
		const secondary = partner.trim();
		const names = asCouple ? [primary, secondary] : [primary];
		const nextError = validateNames(names, gifters);

		setError(nextError);
		if (nextError) {
			return;
		}

		if (soundOn) {
			playAddChime(asCouple ? 2 : 1);
		}
		onAddPeople(
			asCouple
				? [
						{ name: primary, bannedReceivers: [secondary] },
						{ name: secondary, bannedReceivers: [primary] }
					]
				: [{ name: primary, bannedReceivers: [] }]
		);
		setName('');
		setPartner('');
	}

	return (
		<Form className='d-flex flex-column' onSubmit={handleSubmit}>
			<p className='mb-3'>Add at least 3 people. Link a couple if they shouldn't draw each other, then hit Draw.</p>
			<Form.FloatingLabel controlId='name' label='Enter Name'>
				<Form.Control
					value={name}
					onChange={(event) => setName(event.target.value)}
					type='text'
					placeholder='Enter Name'
				/>
			</Form.FloatingLabel>
			<CSSTransition
				in={asCouple}
				nodeRef={partnerRef}
				timeout={400}
				classNames={{
					enter: styles.partnerEnter,
					enterActive: styles.partnerEnterActive,
					exit: styles.partnerExit,
					exitActive: styles.partnerExitActive
				}}
				mountOnEnter
				unmountOnExit
				onExited={() => setPartner('')}
			>
				<div ref={partnerRef} className={styles.partner} data-partner>
					<div className={styles.partnerInner}>
						<Form.FloatingLabel className='mt-3' controlId='partner' label="Partner's name">
							<Form.Control
								value={partner}
								onChange={(event) => setPartner(event.target.value)}
								type='text'
								placeholder="Partner's name"
							/>
						</Form.FloatingLabel>
						<div className='text-muted small mt-2'>They won't be able to draw each other.</div>
					</div>
				</div>
			</CSSTransition>
			<Form.Check
				className={`mt-3 ${styles.coupleSwitch}`}
				type='switch'
				id='add-couple'
				role='switch'
				label='Add a couple'
				checked={asCouple}
				onChange={(event) => {
					setAsCouple(event.target.checked);
					setError(null);
				}}
			/>
			{error && <div className='text-danger mt-3'>{error}</div>}
			<div className='d-flex align-items-center mt-3'>
				<Button className='me-auto' variant='secondary' type='submit'>
					{asCouple ? 'Add couple' : 'Add name'}
				</Button>
				<Button
					className={`me-2 ${soundOn ? '' : styles.soundNudge}`}
					variant={soundOn ? 'secondary' : 'outline-secondary'}
					type='button'
					aria-pressed={soundOn}
					aria-label={soundOn ? 'Sound on' : 'Sound off'}
					onClick={onToggleSound}
				>
					{soundOn ? <VolumeUp aria-hidden size={18} /> : <VolumeMute aria-hidden size={18} />}
				</Button>
				<Button variant='secondary' type='button' disabled={!canDraw} onClick={onDrawNames}>
					Draw!
				</Button>
			</div>
			<p className='text-muted small mt-3 mb-0'>
				Music:{' '}
				<a href='https://freemusicarchive.org/music/veslair-music/sleigh-bells-snowflakes/snowman-shuffle/'>
					Snowman Shuffle
				</a>{' '}
				by Veslair music,{' '}
				<a href='https://creativecommons.org/licenses/by/4.0/'>CC BY 4.0</a>
			</p>
			{drawHint && <div className='text-danger small mt-3'>{drawHint}</div>}
			<Snowman />
		</Form>
	);
};

function validateNames(names: string[], gifters: Gifter[]): string | null {
	if (names.some((entry) => entry.length < 3)) {
		return 'Names must be at least 3 characters';
	}
	if (new Set(names).size !== names.length) {
		return 'Enter two different names';
	}
	if (names.some((entry) => gifters.some((gifter) => gifter.name === entry))) {
		return 'That name is already on the list';
	}
	return null;
}

export default FormComponent;
