import { memo } from 'react';
import Particles, { ParticlesProvider } from '@tsparticles/react';
import type { ISourceOptions } from '@tsparticles/engine';
import { initParticles } from './initParticles';

const options: ISourceOptions = {
	background: {
		color: {
			value: 'transparent'
		},
		position: '50% 50%',
		repeat: 'no-repeat',
		size: 'cover'
	},
	fullScreen: {
		zIndex: 1
	},
	interactivity: {
		events: {
			onHover: {
				enable: true,
				mode: 'bubble'
			}
		},
		modes: {
			bubble: {
				distance: 400,
				duration: 0.3,
				opacity: 1,
				size: 4
			},
			grab: {
				distance: 400,
				links: {
					opacity: 0.5
				}
			}
		}
	},
	particles: {
		color: {
			value: '#ffffff'
		},
		links: {
			color: {
				value: '#ffffff'
			},
			distance: 500,
			opacity: 0.4,
			width: 2
		},
		move: {
			direction: 'bottom',
			enable: true,
			outModes: 'out'
		},
		number: {
			density: {
				enable: true
			},
			value: 400
		},
		opacity: {
			value: {
				min: 0.1,
				max: 0.5
			},
			animation: {
				speed: 1,
				minimumValue: 0.1
			}
		},
		size: {
			value: {
				min: 1,
				max: 8
			},
			animation: {
				speed: 40,
				minimumValue: 0.1
			}
		}
	}
};

/**
 * Renders the particles.js snow effect
 */
const ParticlesComponent = () => (
	<ParticlesProvider init={initParticles}>
		<Particles id='tsparticles' options={options} />
	</ParticlesProvider>
);

export default memo(ParticlesComponent);
