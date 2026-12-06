import bellsUrl from '../assets/festive-bells.mp3';
import chimneyUrl from '../assets/chimney-laugh.mp3';
import hohoUrl from '../assets/ho-ho-ho.mp3';
import trackUrl from '../assets/snowman-shuffle.mp3';

const SOUND_KEY = 'amigo-invisible-sound';

let track: HTMLAudioElement | null = null;
let context: AudioContext | null = null;
let effect: HTMLAudioElement | null = null;
let resumeSongAfterEffect = false;
let waitingForGesture = false;
let listeningForGesture = false;
let addTurn = 0;

/**
 * Whether the visitor has opted in to the draw music
 */
export function readSoundPreference(): boolean {
	try {
		return window.localStorage.getItem(SOUND_KEY) === 'on';
	} catch {
		return false;
	}
}

/**
 * Remembers the sound opt-in for the next visit
 */
export function writeSoundPreference(on: boolean): void {
	try {
		window.localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
	} catch {
		// Storage can be blocked. The toggle still works for this visit.
	}
}

/**
 * Starts Snowman Shuffle from the beginning and lets it loop
 */
export function playMusic(): void {
	const audio = getTrack();
	if (!audio) {
		return;
	}
	waitingForGesture = false;
	clearGestureListener();
	audio.currentTime = 0;
	void audio.play().catch(() => {
		waitingForGesture = true;
		listenForGesture();
	});
}

/**
 * Pauses Snowman Shuffle for Santa's ho ho ho, then lets the song continue
 */
export function playDrawSting(): void {
	if (track && !track.paused) {
		track.pause();
	}
	playEffect(hohoUrl, { resumeSong: true });
}

/**
 * Continues Snowman Shuffle where it left off
 */
export function resumeMusic(): void {
	const audio = getTrack();
	if (!audio) {
		return;
	}
	void audio.play().catch(() => {
		waitingForGesture = true;
		listenForGesture();
	});
}

/**
 * Stops the song and any sound effect
 */
export function stopMusic(): void {
	waitingForGesture = false;
	clearGestureListener();
	duckRun += 1;
	stopEffect();
	if (!track) {
		return;
	}
	track.pause();
	track.volume = 1;
	track.currentTime = 0;
}

function listenForGesture(): void {
	if (listeningForGesture) {
		return;
	}
	listeningForGesture = true;
	window.addEventListener('pointerdown', resumeAfterGesture);
	window.addEventListener('keydown', resumeAfterGesture);
}

function clearGestureListener(): void {
	if (!listeningForGesture) {
		return;
	}
	listeningForGesture = false;
	window.removeEventListener('pointerdown', resumeAfterGesture);
	window.removeEventListener('keydown', resumeAfterGesture);
}

function resumeAfterGesture(event: Event): void {
	const target = event.target;
	if (target instanceof Element && target.closest('[aria-label="Sound on"], [aria-label="Sound off"]')) {
		return;
	}
	clearGestureListener();
	if (!waitingForGesture || !readSoundPreference()) {
		waitingForGesture = false;
		return;
	}
	waitingForGesture = false;
	const audio = getTrack();
	if (!audio) {
		return;
	}
	void audio.play().catch(() => {
		waitingForGesture = true;
		listenForGesture();
	});
}

function getContext(): AudioContext | null {
	const AudioContextImpl = window.AudioContext ?? window.webkitAudioContext;
	if (!AudioContextImpl) {
		return null;
	}
	context = context ?? new AudioContextImpl();
	return context;
}

function getTrack(): HTMLAudioElement | null {
	if (typeof Audio === 'undefined') {
		return null;
	}
	if (!track) {
		track = new Audio();
		track.loop = true;
		track.preload = 'none';
		// Keep the song behind images and scripts while it downloads.
		track.setAttribute('fetchpriority', 'low');
		track.src = trackUrl;
	}
	return track;
}

/**
 * A triangle chime, bells, or Santa's laugh when someone is added
 */
export function playAddChime(notes = 1): void {
	const turn = addTurn % 3;
	addTurn += 1;
	if (turn === 1) {
		playEffect(bellsUrl, { duckMs: 3800 });
		return;
	}
	if (turn === 2) {
		playEffect(chimneyUrl, { duckMs: 2800 });
		return;
	}

	stopEffect();
	const audio = getContext();
	if (!audio) {
		return;
	}
	void audio.resume();

	const now = audio.currentTime + 0.02;
	const output = audio.createGain();
	output.gain.setValueAtTime(0.72, now);
	output.connect(audio.destination);
	duckMusic();
	chime.slice(0, notes).forEach((frequency, index) => {
		scheduleNote(audio, output, frequency, now + index * 0.11, 0.48);
	});
	window.setTimeout(() => output.disconnect(), 1100);
}

function playEffect(url: string, options: { resumeSong?: boolean; duckMs?: number } = {}): void {
	if (effect) {
		effect.pause();
		effect = null;
	}
	resumeSongAfterEffect = false;
	if (typeof Audio === 'undefined') {
		return;
	}

	const clip = new Audio(url);
	effect = clip;
	if (options.duckMs) {
		duckMusic(options.duckMs);
	}
	if (options.resumeSong) {
		resumeSongAfterEffect = true;
	}
	clip.addEventListener('ended', () => finishEffect(clip));
	void clip.play().catch(() => finishEffect(clip));
}

function finishEffect(clip: HTMLAudioElement): void {
	if (effect !== clip) {
		return;
	}
	effect = null;
	if (!resumeSongAfterEffect || !readSoundPreference()) {
		resumeSongAfterEffect = false;
		return;
	}
	resumeSongAfterEffect = false;
	const audio = getTrack();
	if (!audio) {
		return;
	}
	void audio.play().catch(() => {
		waitingForGesture = true;
		listenForGesture();
	});
}

function stopEffect(): void {
	resumeSongAfterEffect = false;
	if (!effect) {
		return;
	}
	effect.pause();
	effect = null;
}

let duckRun = 0;

function duckMusic(holdMs = 720): void {
	if (!track || track.paused) {
		return;
	}
	const audio = track;
	const token = ++duckRun;
	rampVolume(audio, audio.volume, 0.12, 70, token);
	window.setTimeout(() => {
		if (token !== duckRun || !track) {
			return;
		}
		rampVolume(track, track.volume, 1, 360, token);
	}, holdMs);
}

function rampVolume(audio: HTMLAudioElement, from: number, to: number, ms: number, token: number): void {
	const start = performance.now();
	const step = (now: number) => {
		if (token !== duckRun) {
			return;
		}
		const progress = Math.min(1, (now - start) / ms);
		audio.volume = from + (to - from) * progress;
		if (progress < 1) {
			requestAnimationFrame(step);
		}
	};
	requestAnimationFrame(step);
}

function scheduleNote(ctx: AudioContext, output: GainNode, frequency: number, time: number, duration: number): void {
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = 'triangle';
	osc.frequency.setValueAtTime(frequency, time);
	gain.gain.setValueAtTime(0.0001, time);
	gain.gain.exponentialRampToValueAtTime(0.85, time + 0.02);
	gain.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(duration, 0.08));
	osc.connect(gain);
	gain.connect(output);
	osc.start(time);
	osc.stop(time + duration + 0.05);
}

const chime = [880, 1318.51];

declare global {
	interface Window {
		webkitAudioContext?: typeof AudioContext;
	}
}
