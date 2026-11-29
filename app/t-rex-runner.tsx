"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { mountRunnerCanvas, type RunnerCanvas, type RunnerView } from "../lib/t-rex-canvas";
import type { RunnerState } from "../lib/t-rex-runner";

type Props = { requestId: number; initial: RunnerState; canAutoStart: (requestId: number) => boolean; onHide: (snapshot: RunnerState) => void };
const control = "min-h-11 min-w-11 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800";

export default function TRexRunner({ requestId, initial, canAutoStart, onHide }: Props) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const controller = useRef<RunnerCanvas | null>(null);
  const initialEligibility = useRef<boolean | null>(null);
  const spaceKeyConsumed = useRef(false);
  const [view, setView] = useState<RunnerView>({ mode: initial.mode, score: Math.floor(initial.distance / 10), status: "Loading sprites…", loading: true, unavailable: false, y: initial.y });

  useLayoutEffect(() => {
    if (!canvas.current || !section.current) return;
    // Keep the one first-commit decision across Strict Mode effect replay.
    if (initialEligibility.current === null) initialEligibility.current = canAutoStart(requestId);
    const mounted = mountRunnerCanvas(canvas.current, section.current, initial, next => {
      setView(previous => previous.mode === next.mode && previous.score === next.score && previous.status === next.status && previous.y === next.y ? previous : next);
    }, initialEligibility.current);
    controller.current = mounted;
    return () => { mounted.dispose(); controller.current = null; };
  }, [initial, requestId, canAutoStart]);

  function onSpaceDown(event: KeyboardEvent<HTMLElement>) {
    if (event.target !== event.currentTarget) return;
    if (event.code === "Space") {
      event.preventDefault(); spaceKeyConsumed.current = true; controller.current?.press("space", event.repeat);
    } else if (event.code === "Enter" && event.repeat) event.preventDefault();
  }
  function onSpaceUp(event: KeyboardEvent<HTMLElement>) {
    if (event.target === event.currentTarget && event.code === "Space") {
      event.preventDefault(); controller.current?.release("space");
    }
  }

  return <section ref={section} aria-labelledby="t-rex-title"
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) {
      spaceKeyConsumed.current = false; controller.current?.pause("focus");
    } }}
    onKeyDownCapture={event => {
      if (event.code === "Space" && event.target !== canvas.current && (event.target as HTMLElement).id !== "t-rex-jump") {
        // A fresh native control press keeps its ordinary Space semantics.
        if (!event.repeat) spaceKeyConsumed.current = false;
        else if (spaceKeyConsumed.current) event.preventDefault();
      }
    }}
    onKeyUpCapture={event => {
      // A game press can end after focus moved to Pause/Hide. Do not let that
      // stale release activate the newly focused native button.
      if (event.code === "Space" && spaceKeyConsumed.current) {
        event.preventDefault(); spaceKeyConsumed.current = false; controller.current?.release("space");
      }
    }}
    className="mt-5 rounded-xl border border-stone-300 bg-white p-4 sm:p-6">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-xs font-medium tracking-widest text-emerald-800 uppercase">A little running break</p>
        <h2 id="t-rex-title" className="mt-1 font-serif text-2xl text-stone-900">T-Rex Runner</h2></div>
      <button id="t-rex-hide" type="button" className={control} onClick={() => {
        controller.current?.pause("hidden"); onHide(controller.current?.snapshot() ?? initial);
      }}>Hide game</button>
    </div>
    <p id="t-rex-instructions" className="mt-3 text-sm leading-relaxed text-stone-700">Tap Jump or Space for a short jump; hold for a higher jump. After a collision, jump to restart.</p>
    <div className="mt-4 flex items-center justify-center rounded-lg bg-stone-50">
      <canvas id="t-rex-surface" ref={canvas} tabIndex={0} width={600} height={120}
        aria-label="T-Rex jumping game" aria-describedby="t-rex-instructions t-rex-status"
        data-mode={view.mode} data-y={view.y} data-score={view.score}
        onKeyDown={onSpaceDown} onKeyUp={onSpaceUp}
        onBlur={() => controller.current?.release("space")}
        className="block aspect-5/1 w-full rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
        A dinosaur jumping game. Use the Jump, Pause, Resume and Hide controls below.
      </canvas>
    </div>
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <button id="t-rex-jump" type="button" disabled={view.loading || view.unavailable}
        onKeyDown={onSpaceDown} onKeyUp={onSpaceUp}
        onBlur={() => controller.current?.release("space")}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          event.preventDefault(); event.currentTarget.focus();
          if (controller.current?.press(`pointer:${event.pointerId}`)) event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={event => controller.current?.release(`pointer:${event.pointerId}`)}
        onPointerCancel={event => controller.current?.release(`pointer:${event.pointerId}`)}
        onLostPointerCapture={event => controller.current?.release(`pointer:${event.pointerId}`)}
        onClick={event => { if (event.detail === 0) controller.current?.tap(); }}
        className="min-h-11 min-w-11 touch-none rounded-lg bg-emerald-900 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:opacity-60">Jump</button>
      <button id="t-rex-pause" type="button" disabled={view.unavailable || (view.loading && view.mode === "paused") || view.mode === "crashed"}
        onClick={() => view.mode === "paused" ? controller.current?.resume() : controller.current?.pause("manual")}
        className={control}>{view.mode === "paused" ? "Resume" : "Pause"}</button>
      <p className="ml-auto text-sm text-stone-600">Distance: <span id="t-rex-score">{view.score}</span></p>
    </div>
    <p id="t-rex-status" role="status" aria-live="polite" aria-atomic="true" className="mt-3 min-h-5 text-sm text-stone-700">{view.status}</p>
    <a className="mt-2 inline-flex min-h-11 items-center text-xs text-stone-600 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
      href="/games/t-rex/THIRD-PARTY-NOTICES.txt" target="_blank" rel="noopener noreferrer">T-Rex Runner / Chromium — source and license notices</a>
  </section>;
}
