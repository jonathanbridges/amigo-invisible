import { loadSlim } from '@tsparticles/slim';
import type { Engine } from '@tsparticles/engine';

/**
 * One init function for every snow canvas. The particles library rejects a second copy.
 */
export async function initParticles(engine: Engine): Promise<void> {
	await loadSlim(engine);
}
