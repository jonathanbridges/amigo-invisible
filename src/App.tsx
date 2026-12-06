import { useEffect, useRef, useState } from 'react';
import type { FC } from 'react';
import { Card, Col, Container, Row } from 'react-bootstrap';
import './styles/global.scss';
import GifterList from './components/GifterList/GifterList';
import { Gifter } from './components/GifterListItem/types';
import drawNames, { canAssignGifters, linkExclusions, removeLinkedGifter } from './helpers/utils';
import { playDrawSting, playMusic, readSoundPreference, resumeMusic, stopMusic, writeSoundPreference } from './helpers/sound';
import { readParty, writeParty } from './helpers/storage';
import ParticlesComponent from './components/Particles/Particles';
import FormComponent from './components/Form/Form';
import NavbarComponent from './components/Navbar/Navbar';
import logo from './logo.png';
import styles from './App.module.scss';
import ModalComponent from './components/Modal/Modal';
import DrawReveal from './components/DrawReveal/DrawReveal';

/**
 * Renders the secret santa application
 */
const App: FC = () => {
	const [savedParty] = useState(readParty);
	const [gifters, setGifters] = useState<Gifter[]>(savedParty.gifters);
	const [result, setResult] = useState<Map<string, string>>(savedParty.result);
	const [showModal, setShowModal] = useState(savedParty.result.size > 0);
	const [reveal, setReveal] = useState<'off' | 'play' | 'fade'>('off');
	const [quickReveal, setQuickReveal] = useState(false);
	const [shuffleKey, setShuffleKey] = useState(0);
	const [soundOn, setSoundOn] = useState(readSoundPreference);
	const fadeTimer = useRef<number | null>(null);

	useEffect(() => {
		writeParty(gifters, result);
	}, [gifters, result]);

	useEffect(() => {
		if (!soundOn) {
			return;
		}
		// The saved speaker setting is only read once, when the page loads.
		// Wait until images finish so the song does not crowd them out.
		if (document.readyState === 'complete') {
			playMusic();
			return;
		}
		window.addEventListener('load', playMusic, { once: true });
		return () => window.removeEventListener('load', playMusic);
	}, []);

	const canDraw = gifters.length >= 3 && canAssignGifters(gifters);
	const drawHint = getDrawHint(gifters);
	const cleared = reveal !== 'off' || showModal;

	function addPeople(people: Gifter[]): void {
		setGifters((current) => {
			let next = current;
			people.forEach((person) => {
				next = linkExclusions([...next, { name: person.name, bannedReceivers: [] }], person.name, person.bannedReceivers);
			});
			return next;
		});
		setResult(new Map());
	}

	function exclude(name: string, excluded: string[]): void {
		setGifters((current) => linkExclusions(current, name, excluded));
		setResult(new Map());
	}

	function removeGifter(gifter: Gifter): void {
		setGifters((current) => removeLinkedGifter(current, gifter.name));
		setResult(new Map());
	}

	function toggleSound(): void {
		setSoundOn((current) => {
			const next = !current;
			writeSoundPreference(next);
			if (next) {
				playMusic();
			} else {
				stopMusic();
			}
			return next;
		});
	}

	function beginDraw(): void {
		if (!canDraw) {
			return;
		}
		drawNames(gifters, setResult);
		if (soundOn && !prefersReducedMotion()) {
			playDrawSting();
		}
		if (prefersReducedMotion()) {
			setShowModal(true);
			return;
		}
		setQuickReveal(false);
		setReveal('play');
	}

	function finishReveal(): void {
		if (soundOn) {
			resumeMusic();
		}
		setShowModal(true);
		setReveal('fade');
		if (fadeTimer.current) {
			window.clearTimeout(fadeTimer.current);
		}
		fadeTimer.current = window.setTimeout(() => {
			fadeTimer.current = null;
			setReveal('off');
		}, 400);
	}

	function shuffleDraw(): void {
		if (fadeTimer.current) {
			window.clearTimeout(fadeTimer.current);
			fadeTimer.current = null;
		}
		drawNames(gifters, setResult);
		setShuffleKey((key) => key + 1);
		if (soundOn && !prefersReducedMotion()) {
			playDrawSting();
		}
		if (prefersReducedMotion()) {
			return;
		}
		setQuickReveal(true);
		setShowModal(false);
		setReveal('play');
	}

	return (
		<div className='App'>
			<ParticlesComponent />
			<div className={`${styles.page} ${cleared ? styles.away : ''}`} aria-hidden={cleared || undefined} inert={cleared || undefined}>
			<NavbarComponent logo={logo} />
			<Container className='bg-primary' as='main'>
				<Row>
					<Col md={4}>
						<Card>
							<Card.Body>
								<FormComponent
									gifters={gifters}
									onAddPeople={addPeople}
									onDrawNames={beginDraw}
									canDraw={canDraw}
									drawHint={drawHint}
									soundOn={soundOn}
									onToggleSound={toggleSound}
								/>
							</Card.Body>
						</Card>
					</Col>
					<Col>
						<GifterList gifters={gifters} onExclude={exclude} removeGifter={removeGifter} />
					</Col>
				</Row>
			</Container>
			</div>
			{reveal !== 'off' && (
				<DrawReveal
					key={shuffleKey}
					names={gifters.map((gifter) => gifter.name)}
					leaving={reveal === 'fade'}
					quick={quickReveal}
					onDone={finishReveal}
				/>
			)}
			<ModalComponent
				show={showModal}
				shuffleKey={shuffleKey}
				onHide={() => setShowModal(false)}
				onShuffle={shuffleDraw}
				onReset={() => {
					if (soundOn) {
						resumeMusic();
					}
					setShowModal(false);
					setGifters([]);
					setResult(new Map());
				}}
				result={result}
			/>
		</div>
	);
};

function prefersReducedMotion(): boolean {
	return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getDrawHint(gifters: Gifter[]): string | null {
	if (gifters.length === 0) {
		return null;
	}
	if (gifters.length < 3) {
		return 'Add at least 3 people to draw names.';
	}
	if (!canAssignGifters(gifters)) {
		return 'These links make a draw impossible. Add more people, or unlink a couple.';
	}
	return null;
}

export default App;
