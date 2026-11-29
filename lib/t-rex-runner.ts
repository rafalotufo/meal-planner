// Copyright (c) 2014 The Chromium Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.
// extract from chromium source code by @liuwayong
// Typed adaptation of wayou/t-rex-runner@5455bfa408ec6b707c7300ff194b7390733a766d.
// Full notices: public/games/t-rex/THIRD-PARTY-NOTICES.txt.
// Source ranges and deliberate changes: intent/t-rex-runner/provenance.md.

export const WORLD_WIDTH = 600;
export const WORLD_HEIGHT = 150;
export const TREX_X = 50;
export const TREX_WIDTH = 44;
export const TREX_HEIGHT = 47;
export const GROUND_Y = WORLD_HEIGHT - TREX_HEIGHT - 10;
export const SPEED = 240;
export const MAX_SPEED = 330;
const ACCELERATION = 5;

// Integrate the ramp exactly, including steps crossing the speed cap.
function runningDistance(elapsedMs: number): number {
  const seconds = elapsedMs / 1000;
  const accelerating = Math.min(seconds, (MAX_SPEED - SPEED) / ACCELERATION);
  return SPEED * accelerating + ACCELERATION * accelerating * accelerating / 2
    + MAX_SPEED * (seconds - accelerating);
}
export const CACTUS_WIDTH = 17;
export const CACTUS_HEIGHT = 35;
export const CACTUS_Y = 105;
const JUMP_VELOCITY = -600;
export const GRAVITY = 2160;
export const JUMP_DURATION_MS = -2 * JUMP_VELOCITY / GRAVITY * 1000;
export const MIN_OBSTACLE_GAP = 210;
const MIN_JUMP_HOLD_MS = 80;
const RELEASE_VELOCITY = -180;
const MAX_STEP_MS = 1000 / 60;

export type RunnerMode = "idle" | "running" | "paused" | "crashed";
export type CollisionBox = Readonly<{ x: number; y: number; width: number; height: number }>;
export const OBSTACLE_VARIANTS = ["small", "large", "double-small", "triple-small"] as const;
export type ObstacleVariant = typeof OBSTACLE_VARIANTS[number];
export type RunnerObstacle = Readonly<{ id: number; x: number; variant: ObstacleVariant }>;
export type RunnerState = {
  mode: RunnerMode;
  pauseReason: string | null;
  y: number;
  velocity: number;
  jumpAgeMs: number;
  jumpReleased: boolean;
  round: number;
  distance: number;
  elapsedMs: number;
  obstacles: readonly RunnerObstacle[];
  seed: number;
  initialSeed: number;
  nextObstacleDistance: number;
  nextObstacleId: number;
};

// Preserve the original RUNNING and single CACTUS_SMALL hitboxes, not opaque sprite bounds.
export const RUNNING_BOXES: readonly CollisionBox[] = [
  { x: 22, y: 0, width: 17, height: 16 },
  { x: 1, y: 18, width: 30, height: 9 },
  { x: 10, y: 35, width: 14, height: 8 },
  { x: 1, y: 24, width: 29, height: 5 },
  { x: 5, y: 30, width: 21, height: 4 },
  { x: 9, y: 34, width: 15, height: 4 },
];
export const CACTUS_BOXES: readonly CollisionBox[] = [
  { x: 0, y: 7, width: 5, height: 27 },
  { x: 4, y: 0, width: 6, height: 34 },
  { x: 10, y: 4, width: 7, height: 14 },
];

const LARGE_BOXES: readonly CollisionBox[] = [
  { x: 0, y: 12, width: 7, height: 38 },
  { x: 8, y: 0, width: 7, height: 49 },
  { x: 13, y: 10, width: 10, height: 38 },
];
function smallCluster(count: number): readonly CollisionBox[] {
  return Array.from({ length: count }, (_, i) => CACTUS_BOXES.map(box => ({ ...box, x: box.x + i * CACTUS_WIDTH }))).flat();
}
export const OBSTACLE_CATALOG = {
  small: { width: 17, height: 35, y: 105, members: 1, boxes: CACTUS_BOXES },
  large: { width: 25, height: 50, y: 90, members: 1, boxes: LARGE_BOXES },
  "double-small": { width: 34, height: 35, y: 105, members: 2, boxes: smallCluster(2) },
  "triple-small": { width: 51, height: 35, y: 105, members: 3, boxes: smallCluster(3) },
} as const;

function overlaps(a: CollisionBox, b: CollisionBox): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x
    && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function hasCollision(y: number, cactusX: number, variant: ObstacleVariant = "small"): boolean {
  const type = OBSTACLE_CATALOG[variant];
  const dinosaur = { x: TREX_X + 1, y: y + 1, width: TREX_WIDTH - 2, height: TREX_HEIGHT - 2 };
  const cactus = { x: cactusX + 1, y: type.y + 1, width: type.width - 2, height: type.height - 2 };
  if (!overlaps(dinosaur, cactus)) return false;
  return RUNNING_BOXES.some(a => type.boxes.some(b => overlaps(
    { ...a, x: a.x + dinosaur.x, y: a.y + dinosaur.y },
    { ...b, x: b.x + cactus.x, y: b.y + cactus.y },
  )));
}

function randomSeed(seed: number): number {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  return (seed ^ (seed << 5)) >>> 0;
}

function createRound(initialSeed: number, round: number, pausedReason?: string): RunnerState {
  const seed = Math.imul(initialSeed ^ Math.imul(round + 1, 0x9e3779b9), 0x85ebca6b) >>> 0 || 1;
  return {
    mode: pausedReason ? "paused" : "running", pauseReason: pausedReason ?? null,
    y: GROUND_Y, velocity: 0, jumpAgeMs: 0, jumpReleased: false, round,
    distance: 0, elapsedMs: 0, obstacles: [], seed, initialSeed,
    nextObstacleDistance: runningDistance(3000), nextObstacleId: 1,
  };
}
export function createRunner(seed: number, pausedReason?: string): RunnerState {
  return createRound((Number.isFinite(seed) ? seed >>> 0 : 0) || 1, 0, pausedReason);
}

export function jumpRunner(state: RunnerState, repeated = false): RunnerState {
  if (repeated) return state;
  const next = state.mode === "crashed" ? createRound(state.initialSeed, state.round + 1) : state;
  if (next.mode !== "running" || next.y !== GROUND_Y || next.velocity !== 0) return next;
  return { ...next, velocity: JUMP_VELOCITY, jumpAgeMs: 0, jumpReleased: false };
}

export function releaseRunner(state: RunnerState): RunnerState {
  // Record release without changing paused position, velocity or active time.
  return state.jumpReleased || (state.y === GROUND_Y && state.velocity === 0)
    ? state : { ...state, jumpReleased: true };
}

export function pauseRunner(state: RunnerState, reason: string): RunnerState {
  if (state.mode !== "running" && state.mode !== "paused") return state;
  const released = releaseRunner(state);
  return released.mode === "paused" && released.pauseReason === reason ? released : { ...released, mode: "paused", pauseReason: reason };
}

export function resumeRunner(state: RunnerState): RunnerState {
  return state.mode === "paused" ? { ...state, mode: "running", pauseReason: null } : state;
}

function step(state: RunnerState, milliseconds: number): RunnerState {
  const seconds = milliseconds / 1000;
  const elapsedMs = state.elapsedMs + milliseconds;
  const distance = runningDistance(elapsedMs);
  const movement = distance - runningDistance(state.elapsedMs);
  const jumping = state.y < GROUND_Y || state.velocity < 0;
  const initialVelocity = state.jumpReleased && state.jumpAgeMs >= MIN_JUMP_HOLD_MS
    ? Math.max(state.velocity, RELEASE_VELOCITY) : state.velocity;
  const y = jumping ? Math.min(GROUND_Y, state.y + initialVelocity * seconds + GRAVITY * seconds * seconds / 2) : GROUND_Y;
  const velocity = y === GROUND_Y ? 0 : initialVelocity + GRAVITY * seconds;
  const jumpAgeMs = jumping ? state.jumpAgeMs + milliseconds : state.jumpAgeMs;
  const obstacles = state.obstacles.map(obstacle => ({ ...obstacle, x: obstacle.x - movement }))
    .filter(obstacle => obstacle.x + OBSTACLE_CATALOG[obstacle.variant].width > 0);
  let { seed, nextObstacleDistance, nextObstacleId } = state;
  if (distance >= nextObstacleDistance) {
    seed = randomSeed(seed);
    const variant = OBSTACLE_VARIANTS[nextObstacleId === 1
      ? (state.initialSeed + state.round) % OBSTACLE_VARIANTS.length : seed % OBSTACLE_VARIANTS.length];
    obstacles.push({ id: nextObstacleId++, variant, x: WORLD_WIDTH - (distance - nextObstacleDistance) });
    seed = randomSeed(seed);
    const breathing = seed % 4 === 0;
    seed = randomSeed(seed);
    const gap = breathing ? 320 + seed % 81 : MIN_OBSTACLE_GAP + seed % 51;
    nextObstacleDistance += OBSTACLE_CATALOG[variant].width + gap;
  }
  const mode = obstacles.some(obstacle => hasCollision(y, obstacle.x, obstacle.variant)) ? "crashed" : "running";
  return { ...state, y, velocity, jumpAgeMs, distance, elapsedMs,
    obstacles, seed, nextObstacleDistance, nextObstacleId, mode };
}

export function tickRunner(state: RunnerState, deltaMs: number): RunnerState {
  if (state.mode !== "running" || !Number.isFinite(deltaMs) || deltaMs <= 0) return state;
  let remaining = Math.min(deltaMs, 50);
  let next = state;
  while (remaining > 0 && next.mode === "running") {
    // Split precisely at the minimum hold boundary, independent of frame size.
    const untilRelease = next.jumpReleased && next.jumpAgeMs < MIN_JUMP_HOLD_MS
      && (next.y < GROUND_Y || next.velocity < 0) ? MIN_JUMP_HOLD_MS - next.jumpAgeMs : Infinity;
    const milliseconds = Math.min(remaining, MAX_STEP_MS, untilRelease);
    next = step(next, milliseconds);
    remaining -= milliseconds;
  }
  return next;
}
