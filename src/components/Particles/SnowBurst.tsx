import { memo } from 'react';
import Particles, { ParticlesProvider } from '@tsparticles/react';
import type { ISourceOptions } from '@tsparticles/engine';
import { initParticles } from './initParticles';
import styles from './SnowBurst.module.scss';

const options: ISourceOptions = {
	fullScreen: {
		enable: false
	},
	particles: {
		color: {
			value: '#ffffff'
		},
		links: {
			enable: false
		},
		move: {
			direction: 'bottom',
			enable: true,
			speed: 18,
			outModes: 'out'
		},
		number: {
			value: 48
		},
		opacity: {
			value: {
				min: 0.75,
				max: 1
			}
		},
		size: {
			value: {
				min: 12,
				max: 30
			}
		}
	}
};

/**
 * A short, heavy snowfall used when the draw results appear
 */
const SnowBurst = () => (
	<div className={styles.burst} aria-hidden>
		<ParticlesProvider init={initParticles}>
			<Particles id='snow-burst' className={styles.canvas} options={options} />
		</ParticlesProvider>
	</div>
);

export default memo(SnowBurst);
