import {Composition} from 'remotion';
import {SAAS_DURATION, SaasDemo} from './SaasDemo';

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
		</>
	);
};
