import { useEffect, useState } from 'react';
import './Guide.css';
import { GUIDE_STEPS, GUIDE_STORAGE_KEY } from '../../config/guide';

export function Guide() {
  const [isOpen, setIsOpen] = useState(() => localStorage.getItem(GUIDE_STORAGE_KEY) !== 'true');
  const [index, setIndex] = useState(0);

  const step = GUIDE_STEPS[index];
  const isLast = index === GUIDE_STEPS.length - 1;

  const close = () => {
    setIsOpen(false);
    localStorage.setItem(GUIDE_STORAGE_KEY, 'true');
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(i + 1, GUIDE_STEPS.length - 1));
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(i - 1, 0));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        className="guide-trigger"
        title="Guide"
        aria-label="Open guide"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => { setIndex(0); setIsOpen(true); }}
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
          >
            <div className="guide-header">
              <div className="guide-header-left">
                <span className="guide-step-counter">
                  Step {index + 1} / {GUIDE_STEPS.length}
                </span>
                <h2 id="guide-title" className="guide-title">{step.title}</h2>
              </div>
              <button type="button" className="guide-close-btn" onClick={close} aria-label="Close guide">
                ✕
              </button>
            </div>

            <div key={step.id} className="guide-body">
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
                {GUIDE_STEPS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={i === index}
                    aria-label={s.title}
                    className={`guide-dot ${i === index ? 'guide-dot--active' : ''}`}
                    onClick={() => setIndex(i)}
                  />
                ))}
              </div>

              <div className="guide-actions">
                {index > 0 && (
                  <button type="button" className="guide-btn guide-btn--secondary" onClick={() => setIndex((i) => i - 1)}>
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