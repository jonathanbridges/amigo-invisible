import '@testing-library/jest-dom/vitest';
import { beforeEach, vi } from 'vitest';

beforeEach(() => {
	localStorage.clear();
});

vi.mock('./components/Particles/Particles', () => ({
	default: () => null
}));

vi.mock('./components/Particles/SnowBurst', () => ({
	default: () => null
}));
