import assert from "node:assert/strict";
import test from "node:test";
import {
  CACTUS_BOXES, GROUND_Y, JUMP_DURATION_MS, MIN_OBSTACLE_GAP,
  RUNNING_BOXES, OBSTACLE_CATALOG, OBSTACLE_VARIANTS, GRAVITY, releaseRunner, SPEED, TREX_HEIGHT, TREX_WIDTH, TREX_X, WORLD_HEIGHT,
  WORLD_WIDTH, createRunner, hasCollision, jumpRunner, pauseRunner,
  resumeRunner, tickRunner, type RunnerState,
} from "../lib/t-rex-runner";

const MAX_SPEED = 330;

function advance(state: RunnerState, milliseconds: number): RunnerState {
  let remaining = milliseconds;
  while (remaining > 0) {
    const step = Math.min(remaining, 1000 / 60);
    state = tickRunner(state, step);
    remaining -= step;
  }
  return state;
}

test("runner begins automatically in a fixed jump-only world with three obstacle-free seconds", () => {
  const state = createRunner(9);
  assert.equal(state.mode, "running");
  assert.equal(state.y, GROUND_Y);
  assert.equal(state.distance, 0);
  assert.equal(state.velocity, 0);
  assert.deepEqual([WORLD_WIDTH, WORLD_HEIGHT, TREX_X, TREX_WIDTH, TREX_HEIGHT], [600, 150, 50, 44, 47]);
  assert.ok(SPEED > 0 && SPEED <= 240);
  const before = advance(state, 2999);
  assert.deepEqual(before.obstacles, []);
  assert.equal(advance(before, 20).obstacles.length, 1);
  assert.deepEqual(state.obstacles, []);
});

test("a fresh grounded jump follows one fixed arc, ignores held/airborne attempts and lands", () => {
  const state = createRunner(1);
  assert.equal(jumpRunner(state, true), state);
  const jumping = jumpRunner(state);
  assert.ok(jumping.velocity < 0);
  assert.equal(jumpRunner(jumping), jumping);
  const airborne = advance(jumping, 100);
  assert.ok(airborne.y < GROUND_Y);
  assert.equal(jumpRunner(airborne), airborne);
  const landed = advance(airborne, 550);
  assert.equal(landed.y, GROUND_Y);
  assert.equal(landed.velocity, 0);
  assert.equal(landed.mode, "running");
  assert.equal(state.y, GROUND_Y);
});

test("pause freezes physics, distance and spawning; only explicit resume continues", () => {
  const moving = advance(jumpRunner(createRunner(6)), 120);
  const paused = pauseRunner(moving, "focus");
  assert.equal(paused.mode, "paused");
  assert.equal(paused.pauseReason, "focus");
  assert.equal(tickRunner(paused, 50), paused);
  assert.equal(jumpRunner(paused), paused);
  assert.equal(paused.y, moving.y);
  assert.deepEqual(paused.obstacles, moving.obstacles);
  assert.equal(paused.distance, moving.distance);
  const running = resumeRunner(paused);
  assert.equal(running.mode, "running");
  assert.equal(running.pauseReason, null);
  assert.equal(running.y, paused.y);
  assert.ok(tickRunner(running, 16).distance > paused.distance);
  const initialPaused = createRunner(6, "reduced-motion");
  assert.equal(initialPaused.mode, "paused");
  assert.equal(initialPaused.pauseReason, "reduced-motion");
});

test("frame deltas are bounded and invalid time cannot advance simulation", () => {
  const start = jumpRunner(createRunner(4));
  assert.deepEqual(tickRunner(start, 100000), tickRunner(start, 50));
  assert.deepEqual(tickRunner(start, 50), advance(start, 50));
  for (const delta of [0, -1, Infinity, -Infinity, NaN]) assert.equal(tickRunner(start, delta), start);
  assert.ok(Math.abs(tickRunner(start, 50).distance - (SPEED * 0.05 + 0.00625)) < 1e-9);
});

test("original running and single-small-cactus hitboxes collide without treating empty sprite pixels as solid", () => {
  assert.equal(RUNNING_BOXES.length, 6);
  assert.equal(CACTUS_BOXES.length, 3);
  assert.equal(hasCollision(GROUND_Y, TREX_X + 20), true);
  assert.equal(hasCollision(GROUND_Y - 65, TREX_X + 20), false);
  assert.equal(hasCollision(GROUND_Y, WORLD_WIDTH), false);
  const approaching = { ...createRunner(1), obstacles: [{ id: 1, x: TREX_X + TREX_WIDTH + 1, variant: "small" as const }] };
  const crashed = advance(approaching, 200);
  assert.equal(crashed.mode, "crashed", "substeps detect a cactus crossing the running hitboxes");
  assert.equal(tickRunner(crashed, 50), crashed);
  assert.equal(pauseRunner(crashed, "hidden"), crashed);
  assert.equal(resumeRunner(crashed), crashed);
});

test("one fresh press after collision resets distance/obstacles and immediately jumps", () => {
  const crashed = { ...createRunner(3), mode: "crashed" as const, distance: 500, elapsedMs: 3000, obstacles: [{ id: 1, x: 60, variant: "small" as const }] };
  assert.equal(jumpRunner(crashed, true), crashed);
  const restarted = jumpRunner(crashed);
  assert.equal(restarted.mode, "running");
  assert.equal(restarted.distance, 0);
  assert.equal(restarted.elapsedMs, 0);
  assert.deepEqual(restarted.obstacles, []);
  assert.ok(restarted.velocity < 0);
  assert.equal(crashed.distance, 500);
});

test("seeded varied gaps allow full jumps and grounded recovery", () => {
  assert.ok(MIN_OBSTACLE_GAP + 17 > MAX_SPEED * (JUMP_DURATION_MS + 100) / 1000);
  const seen: number[] = [];
  for (let seed = 1; seed <= 24; seed++) {
    let state = createRunner(seed);
    let lastId = 0;
    let lastSpawn = 0;
    let lastWidth = 0;
    let count = 0;
    for (let frame = 0; frame < 3600; frame++) {
      const next = state.obstacles.find(obstacle => obstacle.x + OBSTACLE_CATALOG[obstacle.variant].width > TREX_X);
      if (next && next.x - (TREX_X + TREX_WIDTH) < 25) state = jumpRunner(state);
      state = tickRunner(state, 1000 / 60);
      assert.equal(state.mode, "running", `seed ${seed}, frame ${frame}: generated pattern remains jumpable`);
      const newest = state.obstacles.at(-1);
      if (newest && newest.id !== lastId) {
        const spawnDistance = state.distance - (WORLD_WIDTH - newest.x);
        if (lastId) assert.ok(spawnDistance - lastSpawn - lastWidth >= MIN_OBSTACLE_GAP - 0.00001);
        lastSpawn = spawnDistance;
        lastWidth = OBSTACLE_CATALOG[newest.variant].width;
        lastId = newest.id;
        count++;
      }
    }
    assert.ok(count >= 20);
    seen.push(lastSpawn);
    assert.deepEqual(advance(createRunner(seed), 3500), advance(createRunner(seed), 3500));
  }
  assert.ok(new Set(seen).size > 1, "different seeds vary the safe obstacle gaps");
});

test("immutable transitions do not mutate frozen input snapshots or obstacle arrays", () => {
  const state = Object.freeze({ ...createRunner(2), obstacles: Object.freeze([{ id: 1, x: 500, variant: "small" as const }]) });
  const moved = tickRunner(state, 50);
  assert.equal(state.obstacles[0].x, 500);
  assert.notEqual(moved, state);
  assert.ok(moved.obstacles[0].x < 500);
  assert.equal(pauseRunner({ ...state, mode: "idle" }, "manual").mode, "idle");
});

test("every allowed integer cactus gap admits a complete jump and recovery before the next", () => {
  for (let gap = MIN_OBSTACLE_GAP; gap <= MIN_OBSTACLE_GAP + 120; gap++) {
    let state: RunnerState = { ...createRunner(1), elapsedMs: 18000, nextObstacleDistance: Infinity,
      obstacles: [{ id: 1, x: 200, variant: "small" as const }, { id: 2, x: 200 + 17 + gap, variant: "small" as const }] };
    for (let frame = 0; frame < 360; frame++) {
      const next = state.obstacles.find(obstacle => obstacle.x + OBSTACLE_CATALOG[obstacle.variant].width > TREX_X);
      if (next && next.x - (TREX_X + TREX_WIDTH) < 25) state = jumpRunner(state);
      state = tickRunner(state, 1000 / 60);
      assert.equal(state.mode, "running", `gap ${gap} remains jumpable`);
    }
    assert.deepEqual(state.obstacles, [], `both cacti passed for gap ${gap}`);
  }
});


test("speed rises gradually with active time, caps, freezes on pause and resets on restart", () => {
  const start = { ...createRunner(8), nextObstacleDistance: Infinity };
  const first = advance(start, 1000);
  const second = advance(first, 1000);
  assert.ok(Math.abs(first.distance - 242.5) < 1e-7);
  assert.ok(Math.abs(second.distance - first.distance - 247.5) < 1e-7);
  const capped = advance(start, 18000);
  assert.ok(Math.abs(capped.distance - 5130) < 1e-6);
  const later = advance(capped, 1000);
  assert.ok(Math.abs(later.distance - capped.distance - MAX_SPEED) < 1e-6);
  const paused = pauseRunner(capped, "manual");
  assert.equal(advance(paused, 2000), paused);
  assert.ok(Math.abs(advance(resumeRunner(paused), 1000).distance - later.distance) < 1e-6);
  const restarted = jumpRunner({ ...capped, mode: "crashed" });
  assert.ok(Math.abs(advance(restarted, 1000).distance - 242.5) < 1e-7);
});

test("a step crossing the speed cap keeps obstacles and distance synchronized", () => {
  const before = { ...createRunner(1), elapsedMs: 17990, distance: 5126.70025,
    nextObstacleDistance: Infinity, obstacles: [{ id: 1, x: 500, variant: "small" as const }] };
  const after = tickRunner(before, 30);
  const traveled = 9.89975;
  assert.ok(Math.abs(after.distance - before.distance - traveled) < 1e-7);
  assert.ok(Math.abs(after.obstacles[0].x - (500 - traveled)) < 1e-7);
  assert.deepEqual(after.obstacles, tickRunner(tickRunner(before, 15), 15).obstacles);
});

test("challenge reaches its cap at eighteen active seconds", () => {
  const state = advance({ ...createRunner(1), nextObstacleDistance: Infinity }, 18000);
  assert.ok(Math.abs(state.distance - 5130) < 1e-6, `18-second distance ${state.distance}`);
  assert.ok(Math.abs(advance(state, 1000).distance - state.distance - 330) < 1e-6);
});


test("tap, intermediate release and hold have useful distinct arcs with partition-stable cutoff", () => {
  const start = jumpRunner(createRunner(1));
  const tap = releaseRunner(start);
  const middle = releaseRunner(advance(start, 150));
  function apex(state: RunnerState) {
    let top = state.y;
    for (let i = 0; i < 60; i++) { state = tickRunner(state, 10); top = Math.min(top, state.y); }
    assert.equal(state.y, GROUND_Y);
    return GROUND_Y - top;
  }
  assert.ok(apex(tap) > 48 && apex(tap) < 49);
  assert.ok(apex(tap) < apex(middle) && apex(middle) < apex(start));
  assert.ok(apex(start) > 83);
  let coarse = tap;
  for (let i = 0; i < 4; i++) coarse = tickRunner(coarse, 50);
  const fine = advance(tap, 200);
  assert.ok(Math.abs(coarse.y - fine.y) < 1e-7);
  assert.ok(Math.abs(coarse.velocity - fine.velocity) < 1e-7);
  const paused = pauseRunner(start, "manual");
  assert.equal(releaseRunner(paused).velocity, paused.velocity, "paused release never advances physics");
  assert.ok(releaseRunner(paused).jumpReleased);
});

test("crash restarts rotate first variants, reset progression and remain reproducible", () => {
  let state = createRunner(3);
  const openings = [];
  for (let round = 0; round < 9; round++) {
    const spawned = advance(state, 3100);
    openings.push(spawned.obstacles[0].variant);
    assert.deepEqual(spawned, advance(state, 3100));
    state = jumpRunner({ ...spawned, mode: "crashed" });
    assert.equal(state.round, round + 1);
    assert.equal(state.elapsedMs, 0);
    assert.equal(state.distance, 0);
    assert.equal(state.initialSeed, 3);
  }
  assert.equal(new Set(openings).size, 4);
  for (let i = 1; i < openings.length; i++) assert.notEqual(openings[i], openings[i - 1]);
  for (const seed of [NaN, Infinity, 0, -1, 0xffffffff]) {
    assert.deepEqual(createRunner(seed), createRunner(seed));
    assert.ok(createRunner(seed).seed > 0);
  }
});

test("full-jump continuous clearance certificate covers every box, all speeds and discrete trigger leads", () => {
  let minimum = Infinity;
  for (const variant of OBSTACLE_VARIANTS) {
    const obstacle = OBSTACLE_CATALOG[variant];
    for (const dinosaur of RUNNING_BOXES) for (const cactus of obstacle.boxes) {
      // Earliest possible overlap uses the minimum lead and maximum speed;
      // latest uses maximum lead and minimum speed. Concavity makes endpoint
      // displacement a lower bound across every speed/ramp in that envelope.
      const earliest = Math.max(0, (TREX_WIDTH + 19.5 + cactus.x - dinosaur.x - dinosaur.width) / 330);
      const latest = (TREX_WIDTH + 25 + cactus.x + cactus.width - dinosaur.x) / 240;
      for (const time of [earliest, latest]) {
        const rise = 600 * time - GRAVITY * time * time / 2;
        const clearance = obstacle.y + cactus.y - (GROUND_Y - rise + dinosaur.y + dinosaur.height);
        minimum = Math.min(minimum, clearance);
        assert.ok(clearance > 0, `${variant}: continuous collision envelope clearance ${clearance}`);
      }
    }
  }
  assert.ok(minimum > 17);
  assert.ok((17 + MIN_OBSTACLE_GAP) / 330 * 1000 - JUMP_DURATION_MS - 1000 / 60 > 115);
});

test("every catalog pair clears at every integer speed and band endpoint with actual physics", () => {
  for (let speed = 240; speed <= 330; speed++) {
    for (const first of OBSTACLE_VARIANTS) for (const second of OBSTACLE_VARIANTS) {
      for (const gap of [210, 260, 320, 400]) {
        // Current speed derives from active time; later acceleration stays in the
        // certificate's continuous envelope, including crossing the cap.
        let state: RunnerState = { ...createRunner(1), elapsedMs: (speed - 240) / 5 * 1000,
          nextObstacleDistance: Infinity, obstacles: [
            { id: 1, x: 200, variant: first },
            { id: 2, x: 200 + OBSTACLE_CATALOG[first].width + gap, variant: second },
          ] };
        for (let frame = 0; frame < 300; frame++) {
          const next = state.obstacles.find(obstacle => obstacle.x + OBSTACLE_CATALOG[obstacle.variant].width > TREX_X);
          if (next && next.x - (TREX_X + TREX_WIDTH) < 25) state = jumpRunner(state);
          state = tickRunner(state, 1000 / 60);
          assert.equal(state.mode, "running", `${speed}/${first}/${second}/${gap}/${frame}`);
        }
        assert.deepEqual(state.obstacles, []);
      }
    }
  }
});

test("quick taps clear small cacti but the wide cluster requires a held jump", () => {
  for (const speed of [240, 330]) for (const variant of ["small", "triple-small"] as const) {
    let state: RunnerState = { ...createRunner(1), elapsedMs: (speed - 240) / 5 * 1000,
      nextObstacleDistance: Infinity, obstacles: [{ id: 1, x: 114, variant }] };
    state = releaseRunner(jumpRunner(state));
    state = advance(state, 1000);
    assert.equal(state.mode, variant === "small" ? "running" : "crashed");
  }
});

test("generated catalog, both gap bands and varied frame sizes retain a fair deterministic stream", () => {
  const variants = new Set<string>();
  const gaps = new Set<number>();
  for (let seed = 1; seed <= 8; seed++) {
    let state = createRunner(seed);
    let previous = { id: 0, distance: 0, width: 0 };
    for (let frame = 0; frame < 5000; frame++) {
      const next = state.obstacles.find(obstacle => obstacle.x + OBSTACLE_CATALOG[obstacle.variant].width > TREX_X);
      if (next && next.x - (TREX_X + TREX_WIDTH) < 25) state = jumpRunner(state);
      state = tickRunner(state, [8, 16, 10, 1000 / 60][frame % 4]);
      assert.equal(state.mode, "running");
      const newest = state.obstacles.at(-1);
      if (newest && newest.id !== previous.id) {
        variants.add(newest.variant);
        const distance = state.distance - (WORLD_WIDTH - newest.x);
        if (previous.id) {
          const gap = Math.round(distance - previous.distance - previous.width);
          assert.ok((gap >= 210 && gap <= 260) || (gap >= 320 && gap <= 400));
          gaps.add(gap);
        }
        previous = { id: newest.id, distance, width: OBSTACLE_CATALOG[newest.variant].width };
      }
    }
  }
  assert.equal(variants.size, 4);
  assert.ok([...gaps].some(gap => gap <= 260));
  assert.ok([...gaps].some(gap => gap >= 320));
  assert.ok(gaps.size > 30);
});

test("catalog preserves original large geometry and translated small cluster hitboxes", () => {
  assert.deepEqual(OBSTACLE_VARIANTS.map(type => {
    const { width, height, y, members } = OBSTACLE_CATALOG[type];
    return [width, height, y, members];
  }), [[17,35,105,1],[25,50,90,1],[34,35,105,2],[51,35,105,3]]);
  assert.deepEqual(OBSTACLE_CATALOG.large.boxes, [
    { x:0,y:12,width:7,height:38 },{ x:8,y:0,width:7,height:49 },{ x:13,y:10,width:10,height:38 },
  ]);
  for (const type of ["double-small", "triple-small"] as const) {
    const catalog = OBSTACLE_CATALOG[type];
    for (let member = 0; member < catalog.members; member++) {
      assert.deepEqual(catalog.boxes.slice(member*3,member*3+3),CACTUS_BOXES.map(box=>({...box,x:box.x+member*17})));
    }
    assert.ok(hasCollision(GROUND_Y, TREX_X - catalog.width + 10, type), "trailing cluster member collides");
  }
});
