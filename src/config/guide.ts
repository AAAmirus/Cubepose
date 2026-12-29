import { GuideStep } from "../types";

export const GUIDE_STORAGE_KEY = 'cubepose_guide_seen';

export const DESKTOP_GUIDE_STEPS: GuideStep[] = [
  {
    id: 'goal',
    title: 'Goal',
    controlLabel: 'CONTAINER',
    description: 'Fill all empty cells inside the container using the available cube pieces.',
    note: 'Gray cells are blocked and cannot be filled.',
    gifSrc: '/guide/guide1.gif',
    gifAlt: 'Filling the container with cubes',
  },
  {
    id: 'drag',
    title: 'Move Cubes',
    controlLabel: 'LMB',
    description: 'Hold the left mouse button on a piece and drag it into the container.',
    note: 'Release to place the piece into the empty cells.',
    gifSrc: '/guide/guide2.gif',
    gifAlt: 'Dragging a cube with left mouse button',
  },
  {
    id: 'rotate',
    title: 'Rotate Cubes',
    controlLabel: 'RMB + Drag',
    description: 'Hold the right mouse button on a piece and drag along an axis to rotate it.',
    note: 'Rotate across axes to fit around blocked gray cells.',
    gifSrc: '/guide/guide3.gif',
    gifAlt: 'Rotating a cube with right mouse button',
  },
];

export const MOBILE_GUIDE_STEPS: GuideStep[] = [
  {
    id: 'goal',
    title: 'Goal',
    controlLabel: 'CONTAINER • CAMERA',
    description: 'Fill all empty cells inside the container using the pieces at the bottom.',
    note: 'Gray cells are blocked. Drag empty space to orbit the camera, or pinch with two fingers to zoom.',
    gifSrc: '/guide/guide1.gif',
    gifAlt: 'Filling the container with cubes',
  },
  {
    id: 'drag',
    title: 'Move Cubes',
    controlLabel: 'MOVE MODE + DRAG',
    description: 'In Move mode, touch and drag a piece from the bottom tray into the container.',
    note: 'Lift your finger to place the piece into empty cells.',
    gifSrc: '/guide/guide2.gif',
    gifAlt: 'Dragging a cube on touch screen',
  },
  {
    id: 'rotate',
    title: 'Rotate Cubes',
    controlLabel: 'ROTATE MODE + SWIPE',
    description: 'Switch to Rotate mode at the top-left, then swipe across a piece along an axis to turn it.',
    note: 'Switch back to Move mode to drag and place the rotated piece.',
    gifSrc: '/guide/guide3.gif',
    gifAlt: 'Rotating a cube on touch screen',
  },
];

export const GUIDE_STEPS = DESKTOP_GUIDE_STEPS;