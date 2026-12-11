import {Composition, registerRoot} from 'remotion';
import {StationShot} from './station-shot';

function StageRoot() {
  return <Composition id="PlatformTwoShot" component={StationShot} width={1080}
    height={1920} fps={30} durationInFrames={60} />;
}
registerRoot(StageRoot);

