import { Canvas } from '@react-three/fiber';
import { Background } from './components/Background';
import { GameScene } from './components/GameScene';
import { Guide } from './components/guide/Guide';

export default function App() {
  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <Canvas gl={{ stencil: true }}>
        <color attach="background" args={['#000000']} />

        <Background />
        <GameScene />
      </Canvas>

      <Guide />
    </div>
  );
}