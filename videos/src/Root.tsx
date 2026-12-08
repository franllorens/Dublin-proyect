import { Composition } from "remotion";
import { FPS, H, W } from "./brand";
import { SAAS_DURATION, SaasDemo } from "./saas/SaasDemo";
import { Story, storyDuration } from "./story/Story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="SaasDemo-EN" component={SaasDemo} durationInFrames={SAAS_DURATION} fps={FPS} width={W} height={H} defaultProps={{ lang: "en" as const }} />
      <Composition id="SaasDemo-ES" component={SaasDemo} durationInFrames={SAAS_DURATION} fps={FPS} width={W} height={H} defaultProps={{ lang: "es" as const }} />
      <Composition id="Story-EN" component={Story} durationInFrames={storyDuration("en")} fps={FPS} width={W} height={H} defaultProps={{ lang: "en" as const }} />
      <Composition id="Story-ES" component={Story} durationInFrames={storyDuration("es")} fps={FPS} width={W} height={H} defaultProps={{ lang: "es" as const }} />
    </>
  );
};
