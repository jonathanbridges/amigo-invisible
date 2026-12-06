import type { FC } from 'react';
import snowman from '../../assets/snowman.png';
import styles from './Snowman.module.scss';

/**
 * The gallery snowman paces under the form and looks up at it
 */
const Snowman: FC = () => {
	return (
		<div className={styles.wrap}>
			<div className={styles.stage} aria-hidden>
				<div className={styles.walker}>
					<img className={styles.sprite} src={snowman} alt='' />
				</div>
			</div>
		</div>
	);
};

export default Snowman;
