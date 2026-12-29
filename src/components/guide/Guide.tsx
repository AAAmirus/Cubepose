import { useEffect, useRef, useState } from 'react';
import './Guide.css';
import {
  DESKTOP_GUIDE_STEPS,
  GUIDE_STORAGE_KEY,
  MOBILE_GUIDE_STEPS,
} from '../../config/guide';

function detectMobileGuide() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    window.innerWidth <= 900
  );
}

export function Guide() {
  const [isOpen, setIsOpen] = useState(
    () => localStorage.getItem(GUIDE_STORAGE_KEY) !== 'true'
  );
  const [isMobile, setIsMobile] = useState(detectMobileGuide);
  const [index, setIndex] = useState(0);
  const swipeStartX = useRef<number | null>(null);

  const steps = isMobile ? MOBILE_GUIDE_STEPS : DESKTOP_GUIDE_STEPS;
  const safeIndex = Math.min(index, steps.length - 1);
  const step = steps[safeIndex];
  const isLast = safeIndex === steps.length - 1;

  useEffect(() => {
    const onResize = () => setIsMobile(detectMobileGuide());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const close = () => {
    setIsOpen(false);
    localStorage.setItem(GUIDE_STORAGE_KEY, 'true');
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') {
        setIndex((i) => Math.min(i + 1, steps.length - 1));
      }
      if (e.key === 'ArrowLeft') {
        setIndex((i) => Math.max(i - 1, 0));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, steps.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    swipeStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (swipeStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (endX === undefined) return;

    const diff = endX - swipeStartX.current;
    swipeStartX.current = null;

    if (Math.abs(diff) < 45) return;
    if (diff < 0 && !isLast) {
      setIndex((i) => Math.min(i + 1, steps.length - 1));
    } else if (diff > 0 && safeIndex > 0) {
      setIndex((i) => Math.max(i - 1, 0));
    }
  };

  return (
    <>
      <button
        type="button"
        className="guide-trigger"
        title="Guide"
        aria-label="Open guide"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => {
          setIndex(0);
          setIsOpen(true);
        }}
      >
        ?
      </button>

      {isOpen && (
        <div
          className="guide-backdrop"
          onClick={close}
          onPointerDown={(e) => e.stopPropagation()}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div
            className="guide-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="guide-title"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="guide-header">
              <div className="guide-header-left">
                <span className="guide-step-counter">
                  Step {safeIndex + 1} / {steps.length}
                </span>
                <h2 id="guide-title" className="guide-title">
                  {step.title}
                </h2>
              </div>
              <button
                type="button"
                className="guide-close-btn"
                onClick={close}
                aria-label="Close guide"
              >
                ✕
              </button>
            </div>

            <div key={`${isMobile ? 'm' : 'd'}-${step.id}`} className="guide-body">
              <div className="guide-media">
                <img src={step.gifSrc} alt={step.gifAlt} className="guide-gif" />
              </div>

              <div className="guide-content">
                <div className="guide-control-row">
                  <span className="guide-keycap">{step.controlLabel}</span>
                </div>
                <p className="guide-description">{step.description}</p>
                {step.note && (
                  <div className="guide-note">
                    <span>{step.note}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="guide-footer">
              <div className="guide-dots" role="tablist" aria-label="Guide steps">
                {steps.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={i === safeIndex}
                    aria-label={s.title}
                    className={`guide-dot ${i === safeIndex ? 'guide-dot--active' : ''}`}
                    onClick={() => setIndex(i)}
                  />
                ))}
              </div>

              <div className="guide-actions">
                {safeIndex > 0 && (
                  <button
                    type="button"
                    className="guide-btn guide-btn--secondary"
                    onClick={() => setIndex((i) => Math.max(i - 1, 0))}
                  >
                    Back
                  </button>
                )}
                <button
                  type="button"
                  className="guide-btn guide-btn--primary"
                  onClick={() => (isLast ? close() : setIndex((i) => i + 1))}
                >
                  {isLast ? 'Play' : 'Next'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}