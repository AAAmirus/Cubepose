import { useCallback, useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { Group, Intersection, Vector2 } from 'three';
import { PointerCallback, PointerHandler } from '../types';

interface UsePointerIntersectionsOptions {
  onMove?: PointerHandler[];
  onDown?: PointerHandler[];
  onUp?: PointerHandler[];
  recursive?: boolean;
}

export function usePointerIntersections(
  groupRef: React.RefObject<Group>,
  { onMove, onDown, onUp, recursive = false }: UsePointerIntersectionsOptions = {}
): PointerCallback {
  const { camera, raycaster, gl, pointer } = useThree();

  const onMoveRef = useRef<PointerHandler[]>([]);
  const onDownRef = useRef<PointerHandler[]>([]);
  const onUpRef = useRef<PointerHandler[]>([]);

  useEffect(() => { if (onMove) onMoveRef.current = onMove; }, [onMove]);
  useEffect(() => { if (onDown) onDownRef.current = onDown; }, [onDown]);
  useEffect(() => { if (onUp) onUpRef.current = onUp; }, [onUp]);

  const intersectsRef = useRef<Intersection[]>([]);
  const ndcRef = useRef(new Vector2());

  const updatePointerFromEvent = useCallback((event: PointerEvent) => {
    const rect = gl.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return pointer;

    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    ndcRef.current.set(x, y);
    pointer.set(x, y);
    return pointer;
  }, [gl, pointer]);

  const computeIntersects = useCallback((event?: PointerEvent) => {
    if (!groupRef.current) return [] as Intersection[];

    if (event) {
      const currentPointer = updatePointerFromEvent(event);
      raycaster.setFromCamera(currentPointer, camera);
    }
    return raycaster.intersectObjects(groupRef.current.children, recursive);
  }, [raycaster, camera, groupRef, recursive, updatePointerFromEvent]);

  const handleMove = useCallback((event: PointerEvent) => {
    if (!event.isPrimary) return;
    const hits = computeIntersects(event);
    intersectsRef.current = hits;
    onMoveRef.current.forEach((handler) => {
      handler(event, hits, { camera, raycaster, pointer });
    });
  }, [computeIntersects, camera, raycaster, pointer]);

  const handleDown = useCallback((event: PointerEvent) => {
    if (!event.isPrimary) return;
    const hits = computeIntersects(event);
    intersectsRef.current = hits;
    onDownRef.current.forEach((handler) => {
      handler(event, hits, { camera, raycaster, pointer });
    });
  }, [computeIntersects, camera, raycaster, pointer]);

  const handleUp = useCallback((event: PointerEvent) => {
    if (!event.isPrimary && event.type !== 'pointercancel') return;
    const hits = computeIntersects(event);
    intersectsRef.current = hits;
    onUpRef.current.forEach((handler) => {
      handler(event, hits, { camera, raycaster, pointer });
    });
  }, [computeIntersects, camera, raycaster, pointer]);

  const addOnMove = useCallback((callback: PointerHandler) => {
    onMoveRef.current.push(callback);
  }, []);
  const removeOnMove = useCallback((callback: PointerHandler) => {
    onMoveRef.current = onMoveRef.current.filter((cb) => cb !== callback);
  }, []);
  const addOnDown = useCallback((callback: PointerHandler) => {
    onDownRef.current.push(callback);
  }, []);
  const removeOnDown = useCallback((callback: PointerHandler) => {
    onDownRef.current = onDownRef.current.filter((cb) => cb !== callback);
  }, []);
  const addOnUp = useCallback((callback: PointerHandler) => {
    onUpRef.current.push(callback);
  }, []);
  const removeOnUp = useCallback((callback: PointerHandler) => {
    onUpRef.current = onUpRef.current.filter((cb) => cb !== callback);
  }, []);

  useEffect(() => {
    const canvas = gl.domElement;
    const preventContextMenu = (e: MouseEvent) => e.preventDefault();

    canvas.addEventListener('pointerdown', handleDown);
    canvas.addEventListener('contextmenu', preventContextMenu);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);

    return () => {
      canvas.removeEventListener('pointerdown', handleDown);
      canvas.removeEventListener('contextmenu', preventContextMenu);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [gl, handleMove, handleDown, handleUp]);

  return {
    hits: intersectsRef,
    computeIntersects,
    addOnMove,
    addOnDown,
    addOnUp,
    removeOnMove,
    removeOnDown,
    removeOnUp,
  };
}