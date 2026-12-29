import { Html } from '@react-three/drei';
import { createPortal } from 'react-dom';

interface VictoryOverlayProps {
  isMobile: boolean;
  onNext: () => void;
}

export function VictoryOverlay({ isMobile, onNext }: VictoryOverlayProps) {
  if (typeof document === 'undefined') return null;

  return (
    <Html style={{ display: 'none' }}>
      {createPortal(
        <>
          <style>{`
            @keyframes cpVictoryTopIn {
              0% {
                opacity: 0;
                transform: translateY(-16px) scale(0.96);
              }
              100% {
                opacity: 1;
                transform: translateY(0) scale(1);
              }
            }

            @keyframes cpVictoryBottomIn {
              0% {
                opacity: 0;
                transform: translateY(18px);
              }
              100% {
                opacity: 1;
                transform: translateY(0);
              }
            }

            .cp-victory-root {
              position: fixed;
              inset: 0;
              width: 100%;
              height: 100dvh;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: space-between;
              padding: max(68px, calc(env(safe-area-inset-top) + 54px)) 20px max(32px, calc(env(safe-area-inset-bottom) + 20px));
              box-sizing: border-box;
              pointer-events: none;
              user-select: none;
              -webkit-user-select: none;
              font-family: 'Pixelify Sans', sans-serif;
              z-index: 1000;
            }

            .cp-victory-header {
              display: flex;
              flex-direction: column;
              align-items: center;
              text-align: center;
              gap: 10px;
              max-width: 100%;
              animation: cpVictoryTopIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
            }

            .cp-victory-badge {
              display: inline-flex;
              align-items: center;
              gap: 6px;
              padding: 5px 12px;
              border-radius: 9px;
              background: rgba(23, 56, 38, 0.14);
              border: 1px solid rgba(23, 56, 38, 0.18);
              color: #173826;
              font-size: 0.8rem;
              font-weight: 700;
              letter-spacing: 0.1em;
              text-transform: uppercase;
            }

            .cp-victory-title {
              margin: 0;
              color: #173826;
              font-size: clamp(2rem, 9vw, 3.6rem);
              font-weight: 700;
              line-height: 1.05;
              letter-spacing: -0.01em;
            }

            .cp-victory-subtitle {
              margin: 0;
              color: rgba(23, 56, 38, 0.78);
              font-size: clamp(1rem, 4.2vw, 1.35rem);
              font-weight: 500;
            }

            .cp-victory-footer {
              display: flex;
              flex-direction: column;
              align-items: center;
              gap: 10px;
              width: 100%;
              animation: cpVictoryBottomIn 0.55s 0.15s cubic-bezier(0.22, 1, 0.36, 1) both;
            }

            .cp-victory-btn {
              pointer-events: auto;
              display: inline-flex;
              align-items: center;
              justify-content: center;
              gap: 10px;
              width: min(88vw, 300px);
              height: 52px;
              padding: 0 24px;
              border: 1px solid rgba(244, 248, 238, 0.22);
              border-bottom: 3px solid #0e2418;
              border-radius: 13px;
              background: #1d422e;
              color: #f4f8ee;
              font-family: inherit;
              font-size: clamp(1.1rem, 4.5vw, 1.3rem);
              font-weight: 700;
              letter-spacing: 0.02em;
              cursor: pointer;
              touch-action: manipulation;
              -webkit-tap-highlight-color: transparent;
              transition: background-color 0.15s ease, transform 0.1s ease;
            }

            .cp-victory-btn:hover {
              background: #245239;
            }

            .cp-victory-btn:active {
              transform: translateY(2px);
              border-bottom-width: 1px;
            }

            .cp-victory-hint {
              color: rgba(23, 56, 38, 0.65);
              font-size: 0.85rem;
              letter-spacing: 0.03em;
            }
          `}</style>

          <div
            className="cp-victory-root"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="cp-victory-header">
              <div className="cp-victory-badge">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.86L12 17.77 5.82 21 7 14.14 2 9.27l7.1-1.01L12 2z" />
                </svg>
                Level Complete
              </div>

              <h1 className="cp-victory-title">Congratulations!</h1>
              <p className="cp-victory-subtitle">Cube assembled</p>
            </div>

            <div className="cp-victory-footer">
              <button
                type="button"
                className="cp-victory-btn"
                onClick={onNext}
              >
                <span>Next Level</span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                  <path d="M13 6l6 6-6 6" />
                </svg>
              </button>

              {!isMobile && (
                <span className="cp-victory-hint">or press Space / Enter</span>
              )}
            </div>
          </div>
        </>,
        document.body
      )}
    </Html>
  );
}