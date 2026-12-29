export type InteractionMode = 'move' | 'rotate';

type ModeListener = (mode: InteractionMode) => void;

class MobileControlsBus {
  private mode: InteractionMode = 'move';
  private modeListeners = new Set<ModeListener>();

  getMode(): InteractionMode {
    return this.mode;
  }

  setMode(mode: InteractionMode) {
    if (this.mode === mode) return;
    this.mode = mode;
    this.modeListeners.forEach((cb) => cb(mode));
  }

  subscribeMode(cb: ModeListener): () => void {
    this.modeListeners.add(cb);
    return () => {
      this.modeListeners.delete(cb);
    };
  }
}

export const mobileControls = new MobileControlsBus();