import { useCallback, useEffect, useRef } from 'react';
import { Vector3 } from 'three';
import { mobileControls } from '../utils/mobileControls';
import type {
  DownInfo,
  DragHandler,
  DragPredicate,
  PointerCallback,
  PointerHandler,
  ReadonlyVector3Tuple,
} from '../types';

interface UseDragArgs {
  callback: PointerCallback;
  onMove?: DragHandler;
  onDown?: DragHandler;
  onDownPredicate?: DragPredicate;
  onUp?: DragHandler;
}

export function useDrag({
  callback,
  onMove,
  onDown,
  onDownPredicate,
  onUp,
}: UseDragArgs) {
  const dragState = useDragState();
  const targetVec = useRef(new Vector3());
  const downInfoRef = useRef<DownInfo>(null!);

  const activePointerId = useRef<number | null>(null);
  const lastClientPos = useRef<{ x: number; y: number } | null>(null);
  const dragButtonsRef = useRef<{ moveButton: number; upButton: number }>({
    moveButton: 1,
    upButton: 0,
  });
  const isResolvingDown = useRef(false);
  const pendingUp = useRef(false);

  const onMoveRef = useRef<DragHandler | null>(null);
  const onDownRef = useRef<DragHandler | null>(null);
  const onDownPredicateRef = useRef<DragPredicate | null>(null);
  const onUpRef = useRef<DragHandler | null>(null);

  useEffect(() => { if (onMove) onMoveRef.current = onMove; }, [onMove]);
  useEffect(() => { if (onDown) onDownRef.current = onDown; }, [onDown]);
  useEffect(() => { if (onDownPredicate) onDownPredicateRef.current = onDownPredicate; }, [onDownPredicate]);
  useEffect(() => { if (onUp) onUpRef.current = onUp; }, [onUp]);

  const resolveButtons = (event: PointerEvent) => {
    const isTouchOrPen = event.pointerType === 'touch' || event.pointerType === 'pen';
    const isRotateMode = mobileControls.getMode() === 'rotate';

    if (isTouchOrPen) {
      return isRotateMode
        ? { moveButton: 2, upButton: 2 }
        : { moveButton: 1, upButton: 0 };
    }

    if (event.button === 2 || event.buttons === 2) {
      return { moveButton: 2, upButton: 2 };
    }
    if (isRotateMode) {
      return { moveButton: 2, upButton: 2 };
    }
    return { moveButton: event.buttons || 1, upButton: event.button };
  };

  const handleMove = useCallback<PointerHandler>((event, hits, extra) => {
    if (!dragState.isActive()) return;
    if (activePointerId.current !== null && event.pointerId !== activePointerId.current) return;

    const prev = lastClientPos.current;
    const deltaX = prev ? event.clientX - prev.x : 0;
    const deltaY = prev ? event.clientY - prev.y : 0;
    lastClientPos.current = { x: event.clientX, y: event.clientY };

    onMoveRef.current?.(dragState, targetVec.current, {
      ...extra,
      hits,
      button: dragButtonsRef.current.moveButton,
      deltaX,
      deltaY,
      downInfo: downInfoRef.current,
    });
  }, [dragState]);

  const handleDown = useCallback<PointerHandler>(async (event, hits, extra) => {
    if (activePointerId.current !== null) return;

    const buttons = resolveButtons(event);
    isResolvingDown.current = true;
    pendingUp.current = false;

    const downInfo = await onDownPredicateRef.current?.(dragState, targetVec.current, {
      ...extra,
      hits,
      button: buttons.moveButton,
    });

    isResolvingDown.current = false;

    if (!downInfo) {
      pendingUp.current = false;
      return;
    }

    downInfoRef.current = downInfo;
    dragButtonsRef.current = buttons;
    activePointerId.current = event.pointerId;
    lastClientPos.current = { x: event.clientX, y: event.clientY };

    onDownRef.current?.(dragState, targetVec.current, {
      ...extra,
      hits,
      button: buttons.upButton,
      deltaX: 0,
      deltaY: 0,
      downInfo: downInfoRef.current,
    });

    if (pendingUp.current) {
      pendingUp.current = false;
      dragState.stop();
      activePointerId.current = null;
      lastClientPos.current = null;

      onUpRef.current?.(dragState, targetVec.current, {
        ...extra,
        hits,
        button: -1,
        deltaX: 0,
        deltaY: 0,
        downInfo: downInfoRef.current,
      });
    }
  }, [dragState]);

  const handleUp = useCallback<PointerHandler>((event, hits, extra) => {
    if (isResolvingDown.current) {
      pendingUp.current = true;
      return;
    }
    if (!dragState.isActive()) return;
    if (
      event.type !== 'pointercancel' &&
      activePointerId.current !== null &&
      event.pointerId !== activePointerId.current
    ) {
      return;
    }

    const isCanceled = event.type === 'pointercancel';
    const upButton = isCanceled ? -1 : dragButtonsRef.current.upButton;

    dragState.stop();
    activePointerId.current = null;
    lastClientPos.current = null;

    onUpRef.current?.(dragState, targetVec.current, {
      ...extra,
      hits,
      button: upButton,
      deltaX: 0,
      deltaY: 0,
      downInfo: downInfoRef.current,
    });
  }, [dragState]);

  useEffect(() => {
    callback.addOnMove(handleMove);
    callback.addOnDown(handleDown);
    callback.addOnUp(handleUp);
    return () => {
      callback.removeOnMove(handleMove);
      callback.removeOnDown(handleDown);
      callback.removeOnUp(handleUp);
    };
  }, [callback, handleMove, handleDown, handleUp]);

  return { dragState };
}

export function useDragState() {
  const state = useRef({
    offset: null as ReadonlyVector3Tuple | null,
    distance: 0,
  });

  const start = useCallback((offset: ReadonlyVector3Tuple, distance: number) => {
    state.current.offset = offset;
    state.current.distance = distance;
  }, []);

  const stop = useCallback(() => {
    state.current.offset = null;
    state.current.distance = 0;
  }, []);

  const isActive = useCallback(() => {
    return state.current.offset !== null;
  }, []);

  return {
    state,
    start,
    stop,
    isActive,
  };
}