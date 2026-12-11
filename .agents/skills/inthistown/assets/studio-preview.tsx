import {Composition, registerRoot} from 'remotion';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {StationShot} from './station-shot';

function StudioCast() {
  return <StationShot>
    <group name="worker" userData={{shotActor: true}}>
      <RobloxSeedCharacter outfit="Worker_HiVis" hair="Bacon_Brown" face="bigSmile"
        scale={0.72} position={[-2.15, 0, 0]} rotation={[0, 0.16, 0]} pose="talk" />
    </group>
    <group name="clerk" userData={{shotActor: true}}>
      <RobloxSeedCharacter outfit="Office_RedTie" hair="Black_Messy_Anime" face="smug"
        scale={0.72} position={[2.15, 0, 0]} rotation={[0, -0.16, 0]} pose="idle" />
    </group>
  </StationShot>;
}
registerRoot(() => <Composition id="StudioCast" component={StudioCast}
  width={1080} height={1920} fps={30} durationInFrames={60} />);

