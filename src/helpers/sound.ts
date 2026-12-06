import trackUrl from '../assets/snowman-shuffle.mp3';

const SOUND_KEY = 'amigo-invisible-sound';
const EIGHTH = 0.17;

let track: HTMLAudioElement | null = null;
let context: AudioContext | null = null;
let master: GainNode | null = null;
let run = 0;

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
	audio.currentTime = 0;
	void audio.play().catch(() => {
		// Playback can fail when the browser has no user gesture yet.
	});
}

/**
 * Pauses Snowman Shuffle and plays the short draw jingle
 */
export function playDrawSting(): void {
	if (track && !track.paused) {
		track.pause();
	}
	startJingle();
}

/**
 * Stops the draw jingle and continues Snowman Shuffle where it left off
 */
export function resumeMusic(): void {
	stopJingle();
	const audio = getTrack();
	if (!audio) {
		return;
	}
	void audio.play().catch(() => {
		// Playback can fail when the browser has no user gesture yet.
	});
}

/**
 * Stops the song and the draw jingle
 */
export function stopMusic(): void {
	stopJingle();
	if (!track) {
		return;
	}
	track.pause();
	track.currentTime = 0;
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
		track = new Audio(trackUrl);
		track.loop = true;
	}
	return track;
}

/**
 * A short triangle chime when a person or a couple is added
 */
export function playAddChime(notes = 1): void {
	const audio = getContext();
	if (!audio) {
		return;
	}
	void audio.resume();

	const now = audio.currentTime + 0.02;
	const output = audio.createGain();
	output.gain.setValueAtTime(0.2, now);
	output.connect(audio.destination);
	chime.slice(0, notes).forEach((frequency, index) => {
		scheduleNote(audio, output, frequency, now + index * 0.11, 0.34);
	});
	window.setTimeout(() => output.disconnect(), 900);
}

function startJingle(): void {
	const audio = getContext();
	if (!audio) {
		return;
	}

	stopJingle();
	void audio.resume();

	const now = audio.currentTime + 0.05;
	master = audio.createGain();
	master.gain.setValueAtTime(0.18, now);
	master.connect(audio.destination);

	const token = run;
	const bells = noiseBuffer(audio);
	let cursor = now;
	tune.forEach(([frequency, eighths]) => {
		const duration = eighths * EIGHTH;
		if (frequency > 0) {
			scheduleNote(audio, master as GainNode, frequency, cursor, duration);
			scheduleBell(audio, master as GainNode, bells, cursor);
		}
		cursor += duration;
	});

	window.setTimeout(() => {
		if (token === run) {
			master?.disconnect();
			master = null;
		}
	}, (cursor - now) * 1000 + 200);
}

function stopJingle(): void {
	run += 1;
	if (!context || !master) {
		master = null;
		return;
	}
	const now = context.currentTime;
	const gain = master;
	gain.gain.cancelScheduledValues(now);
	gain.gain.setValueAtTime(gain.gain.value, now);
	gain.gain.linearRampToValueAtTime(0, now + 0.2);
	window.setTimeout(() => gain.disconnect(), 250);
	master = null;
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

function scheduleBell(ctx: AudioContext, output: GainNode, buffer: AudioBuffer, time: number): void {
	const source = ctx.createBufferSource();
	const filter = ctx.createBiquadFilter();
	const gain = ctx.createGain();
	source.buffer = buffer;
	filter.type = 'highpass';
	filter.frequency.setValueAtTime(1800, time);
	gain.gain.setValueAtTime(0.22, time);
	gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.07);
	source.connect(filter);
	filter.connect(gain);
	gain.connect(output);
	source.start(time);
	source.stop(time + 0.08);
}

function noiseBuffer(ctx: AudioContext): AudioBuffer {
	const length = Math.floor(ctx.sampleRate * 0.08);
	const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
	const data = buffer.getChannelData(0);
	for (let index = 0; index < length; index += 1) {
		data[index] = (Math.random() * 2 - 1) * (1 - index / length);
	}
	return buffer;
}

const chime = [880, 1318.51];

const tune: Array<[number, number]> = [
	[329.63, 1],
	[329.63, 1],
	[329.63, 2],
	[329.63, 1],
	[329.63, 1],
	[329.63, 2],
	[329.63, 1],
	[392, 1],
	[261.63, 1],
	[293.66, 1],
	[329.63, 4],
	[349.23, 1],
	[349.23, 1],
	[349.23, 1],
	[349.23, 1],
	[349.23, 1],
	[329.63, 1],
	[329.63, 1],
	[329.63, 1],
	[329.63, 1],
	[293.66, 1],
	[293.66, 1],
	[329.63, 1],
	[293.66, 2],
	[392, 2],
	[329.63, 1],
	[329.63, 1],
	[329.63, 2],
	[329.63, 1],
	[329.63, 1],
	[329.63, 2],
	[329.63, 1],
	[392, 1],
	[261.63, 1],
	[293.66, 1],
	[261.63, 4]
];

declare global {
	interface Window {
		webkitAudioContext?: typeof AudioContext;
	}
}
