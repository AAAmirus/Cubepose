import { Html, OrbitControls, OrthographicCamera } from '@react-three/drei';
import { TOUCH } from 'three';
import { createPortal } from 'react-dom';
import { ReactNode, useEffect, useEffectEvent, useMemo, useState } from 'react';
import { useCameraFocus } from '../hooks/useCameraFocus';
import { useDebugCommands } from '../hooks/useDebugCommands';
import { useLevelSwitcher } from '../hooks/useLevelSwitcher';
import { Level } from './Level';
import { GameProvider } from '../context/GameContext';
import { backgroundEvents } from '../utils/backgroundEvents';
import { InteractionMode, mobileControls } from '../utils/mobileControls';
import { VictoryOverlay } from './VictoryOverlay';

function detectMobileViewport() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    window.innerWidth <= 900
  );
}

function ScreenOverlay({ children }: { children: ReactNode }) {
  if (typeof document === 'undefined') return null;
  return (
    <Html style={{ display: 'none' }}>
      {createPortal(children, document.body)}
    </Html>
  );
}

export function GameScene() {
  const { orbitControlsRef, focusOn } = useCameraFocus();
  const { currentLevel, handleSwitchLevel, switchToNextLevel } = useLevelSwitcher();
  const [isVictory, setVictory] = useState(false);
  const [isMobile, setIsMobile] = useState(detectMobileViewport);
  const [mode, setMode] = useState<InteractionMode>(() => mobileControls.getMode());

  const initialZoom = useMemo(() => {
    if (typeof window === 'undefined') return 50;
    if (window.innerWidth < 500) return 30;
    if (window.innerWidth < 900) return 38;
    return 50;
  }, []);

  useEffect(() => {
    handleSwitchLevel('level1');
  }, []);

  useEffect(() => {
    const onResize = () => setIsMobile(detectMobileViewport());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    return mobileControls.subscribeMode(setMode);
  }, []);

  useEffect(() => {
    if (isVictory) {
      setTimeout(() => {
        backgroundEvents.emit({
          type: 'switch',
          index: 1,
          duration: 1,
          ease: 'easeInOut',
        });
      }, 100);
    } else {
      setTimeout(() => {
        backgroundEvents.emit({
          type: 'switch',
          index: 0,
          duration: 1,
          ease: 'easeInOut',
        });
      }, 1000);
    }
  }, [isVictory]);

  useDebugCommands(
    useMemo(
      () => ({
        lvl: (index: string) => {
          setVictory(false);
          handleSwitchLevel(index);
          console.log(`Switch to ${index}`);
        },
        change: (index: boolean) => {
          setVictory(index);
        },
      }),
      [handleSwitchLevel]
    )
  );

  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if (isVictory && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      switchToNextLevel();
      setVictory(false);
    }
  });

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const segmentStyle = (isActive: boolean): React.CSSProperties => ({
    position: 'relative',
    zIndex: 1,
    height: '36px',
    padding: '0 12px',
    border: 'none',
    background: 'transparent',
    color: isActive ? '#523b2c' : 'rgba(255, 243, 224, 0.88)',
    fontFamily: 'Pixelify Sans, sans-serif',
    fontSize: '0.95rem',
    fontWeight: 700,
    letterSpacing: '0.02em',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    transition: 'color 0.2s ease',
    touchAction: 'manipulation',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
  });

  return (
    <GameProvider
      orbitControlsRef={orbitControlsRef}
      currentLevel={currentLevel}
      focusOn={focusOn}
      switchLevel={handleSwitchLevel}
      isVictory={isVictory}
      setVictory={setVictory}
    >
      <OrbitControls
        minZoom={isMobile ? 22 : 50}
        maxZoom={150}
        ref={orbitControlsRef}
        enabled={true}
        enablePan={false}
        minPolarAngle={0.5}
        maxPolarAngle={2.6}
        touches={{
          ONE: TOUCH.ROTATE,
          TWO: TOUCH.DOLLY_ROTATE,
        }}
      />
      <OrthographicCamera makeDefault position={[10, 10, 10]} zoom={initialZoom} />

      {currentLevel && <Level key={currentLevel.id} level={currentLevel} />}

      {isMobile && !isVictory && (
        <ScreenOverlay>
          <div
            onPointerDown={(e) => e.stopPropagation()}
            role="group"
            aria-label="Interaction mode"
            style={{
              position: 'fixed',
              top: 'max(18px, env(safe-area-inset-top))',
              left: '18px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              padding: '4px',
              borderRadius: '12px',
              background: 'rgba(54, 41, 32, 0.26)',
              border: '1px solid rgba(255, 243, 224, 0.2)',
              userSelect: 'none',
              zIndex: 40,
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '4px',
                left: '4px',
                width: 'calc(50% - 4px)',
                height: '36px',
                borderRadius: '9px',
                background: 'rgba(255, 243, 224, 0.88)',
                transform: mode === 'rotate' ? 'translateX(100%)' : 'translateX(0%)',
                transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
                pointerEvents: 'none',
              }}
            />

            <button
              type="button"
              aria-pressed={mode === 'move'}
              onClick={() => mobileControls.setMode('move')}
              style={segmentStyle(mode === 'move')}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 9l-3 3 3 3" />
                <path d="M9 5l3-3 3 3" />
                <path d="M15 19l-3 3-3-3" />
                <path d="M19 9l3 3-3 3" />
                <path d="M2 12h20" />
                <path d="M12 2v20" />
              </svg>
              Move
            </button>

            <button
              type="button"
              aria-pressed={mode === 'rotate'}
              onClick={() => mobileControls.setMode('rotate')}
              style={segmentStyle(mode === 'rotate')}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <path d="M21 3v6h-6" />
              </svg>
              Rotate
            </button>
          </div>
        </ScreenOverlay>
      )}

      {isVictory && (
        <VictoryOverlay
          isMobile={isMobile}
          onNext={() => {
            switchToNextLevel();
            setVictory(false);
          }}
        />
      )}
    </GameProvider>
  );
}