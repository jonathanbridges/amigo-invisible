import type { FC } from 'react';
import snowman from '../../assets/snowman.png';
import styles from './Snowman.module.scss';

/**
 * The gallery snowman paces under the form and looks up at it
 */
const Snowman: FC = () => {
	return (
		<div className={styles.wrap}>
			<p className={`text-muted small mb-2 ${styles.credit}`}>
				Snowman by <a href='https://www.sprite-ai.art/gallery/pixel-art-snowman-character-sprite-7b9d'>Sprite AI</a>
			</p>
			<div className={styles.stage} aria-hidden>
				<div className={styles.walker}>
					<img className={styles.sprite} src={snowman} alt='' />
				</div>
			</div>
		</div>
	);
};

export default Snowman;
