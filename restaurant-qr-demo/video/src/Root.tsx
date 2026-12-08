import {Composition} from 'remotion';
import {SAAS_DURATION, SaasDemo} from './SaasDemo';
import {PERSONAJES_DURATION, Personajes} from './Personajes';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="SaasDemo"
				component={SaasDemo}
				durationInFrames={SAAS_DURATION}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="Personajes"
				component={Personajes}
				durationInFrames={PERSONAJES_DURATION}
				fps={30}
				width={1080}
				height={1920}
			/>
		</>
	);
};
