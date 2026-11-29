"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { MenuPage } from '../../lib/menu/types';
import { parseDiscoveryResponse, readDiscoveryResponse, type DiscoveryResponse } from '../../lib/recipes/discovery-contract';
import type { SearchEntry } from '../../lib/recipes/notebook';
import SearchNotebook from '../search-notebook';

type Mode = 'menu' | 'select' | 'loading' | 'results' | 'error';
type Selection = { pageKey: string; ids: string[]; notice: string };
type Props = {
  page: MenuPage;
  canDiscover: boolean;
  normalHeader: ReactNode;
  children: (selection: { selecting: boolean; selectedIds: string[]; toggle: (id: string) => void }) => ReactNode;
};
const button = 'min-h-11 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800';
const primary = 'min-h-11 rounded-lg bg-emerald-900 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800 disabled:opacity-60';

export default function RecipeDiscovery({ page, canDiscover, normalHeader, children }: Props) {
  const router = useRouter();
  const ready = page.entries.filter(entry => entry.curation.state === 'ready');
  const pageKey = JSON.stringify(ready.map(entry => entry.id));
  const [mode, setMode] = useState<Mode>('menu');
  const [selection, setSelection] = useState<Selection>({ pageKey, ids: [], notice: '' });
  const [result, setResult] = useState<DiscoveryResponse | null>(null);
  const [entry, setEntry] = useState<SearchEntry | null>(null);
  const [open, setOpen] = useState(true);
  const [error, setError] = useState<'signin' | 'family' | 'unavailable' | 'busy' | 'failed'>('failed');
  const pending = useRef<AbortController | null>(null);
  const generation = useRef(0);
  const focusAfterCommit = useRef<string | null>(null);
  const requestRegion = useRef<HTMLDivElement>(null);
  const availableIds = useRef<string[]>([]);
  // Reconcile only this component's state when a refreshed menu removes a seed.
  // Deriving it during render avoids displaying stale checked choices for a frame.
  if (selection.pageKey !== pageKey) {
    const ids = selection.ids.filter(id => ready.some(item => item.id === id));
    setSelection({ pageKey, ids, notice: ids.length < selection.ids.length ? 'Some selected recipes are no longer available. Please check your selection.' : selection.notice });
  }
  useEffect(() => () => { generation.current++; pending.current?.abort(); }, []);
  useEffect(() => { availableIds.current = ready.map(item => item.id); }, [pageKey, ready]);
  useLayoutEffect(() => {
    const selector = focusAfterCommit.current;
    focusAfterCommit.current = null;
    if (selector === 'selection') {
      (document.querySelector<HTMLElement>('[data-discovery-checkbox]:checked') ?? document.querySelector<HTMLElement>('[data-discovery-checkbox]:not(:disabled)') ?? document.getElementById('discovery-selection-heading'))?.focus({ preventScroll: true });
    } else if (selector === 'menu') {
      (document.querySelector<HTMLElement>('[data-start-discovery]') ?? document.getElementById('menu-heading'))?.focus({ preventScroll: true });
    } else if (selector) document.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  }, [mode, result]);
  function stop() { generation.current++; pending.current?.abort(); pending.current = null; }
  function choose() {
    stop(); setResult(null); setEntry(null); setMode('select');
    focusAfterCommit.current = 'selection';
  }
  function leave(refresh: boolean) {
    stop(); setSelection({ pageKey, ids: [], notice: '' }); setResult(null); setEntry(null); setMode('menu');
    focusAfterCommit.current = 'menu';
    if (refresh) router.refresh();
  }
  function toggle(id: string) {
    if (!ready.some(item => item.id === id)) return;
    setSelection(previous => ({ pageKey, notice: '', ids: previous.ids.includes(id) ? previous.ids.filter(value => value !== id) : previous.ids.length < 6 ? [...previous.ids, id] : previous.ids }));
  }
  async function find() {
    const ids = selection.ids.filter(id => ready.some(item => item.id === id));
    if (!ids.length || ids.length > 6 || pending.current) return;
    const id = ++generation.current;
    const controller = new AbortController(); pending.current = controller;
    const timeout = setTimeout(() => controller.abort(), 60000);
    setResult(null); setEntry(null); setMode('loading');
    focusAfterCommit.current = '#discovery-finding-heading';
    try {
      const response = await fetch('/api/menu?discover=recipes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ recipeIds: ids }), signal: controller.signal });
      const value = await readDiscoveryResponse(response, controller.signal);
      if (generation.current !== id || controller.signal.aborted) return;
      if (ids.some(seed => !availableIds.current.includes(seed))) { setError('failed'); setMode('error'); return; }
      if (!response.ok) {
        setError(response.status === 401 ? 'signin' : response.status === 403 ? 'family' : response.status === 503 ? 'unavailable' : response.status === 429 ? 'busy' : 'failed');
        setMode('error'); return;
      }
      const parsed = parseDiscoveryResponse(value, ids);
      if (!parsed) throw new Error('Invalid recommendations');
      const focusBelongsHere = Boolean(requestRegion.current?.contains(document.activeElement));
      setResult(parsed); setEntry({ id, query: 'Inspired by your selected recipes', recipes: parsed.recommendations.map(item => item.recipe), filter: 'all', sort: 'match' }); setOpen(true); setMode('results');
      if (focusBelongsHere) focusAfterCommit.current = '#notebook-title';
    } catch {
      if (generation.current === id) { setError('failed'); setMode('error'); }
    } finally {
      clearTimeout(timeout);
      if (generation.current === id) pending.current = null;
    }
  }
  const selecting = mode === 'select';
  const selected = selection.ids.flatMap(id => { const saved = ready.find(item => item.id === id); return saved ? [saved] : []; });
  return <>
    {mode === 'menu' ? <>{normalHeader}{canDiscover && ready.length ? <div className="mt-6 flex flex-wrap justify-end"><button data-start-discovery type="button" className={primary} onClick={choose}>Find recipes I’ll enjoy</button></div> : null}</> : null}
    {selecting ? <>
      <section data-discovery-instructions aria-labelledby="discovery-selection-heading" className="mt-7 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
        <h2 id="discovery-selection-heading" tabIndex={-1} className="text-lg font-semibold text-emerald-950">Which recipes have you enjoyed?</h2>
        <p className="mt-2 text-sm leading-relaxed text-emerald-950">Choose one to six recipes you’ve enjoyed. They don’t need to be similar. Selections stay on this page.</p>
      </section>
      <div data-discovery-actions className="my-5 flex flex-wrap items-center justify-between gap-3">
        <p role="status" aria-live="polite" aria-atomic="true" className="text-sm text-stone-700">{selected.length} {selected.length === 1 ? 'recipe' : 'recipes'} selected</p>
        <div className="flex flex-wrap gap-3"><button data-cancel-discovery type="button" className={button} onClick={() => leave(false)}>Cancel</button><button data-find-discovery type="button" className={primary} disabled={!selected.length} onClick={() => { void find(); }}>Find recipes</button></div>
      </div>
      {selection.notice ? <p role="status" className="mb-4 text-sm text-stone-600">{selection.notice}</p> : null}
    </> : null}
    {mode === 'menu' || selecting ? children({ selecting, selectedIds: selected.map(item => item.id), toggle }) : <div className="mt-7">
      <div className="flex flex-wrap gap-3"><button data-change-discovery type="button" className={button} onClick={choose}>Change selection</button><button data-back-menu type="button" className={button} onClick={() => leave(true)}>Back to menu</button></div>
      <p className="mt-4 text-sm leading-relaxed break-words text-stone-600">Inspired by: {(result?.seeds.map(seed => seed.title) ?? selected.map(item => item.recipe.title)).join(' · ')}</p>
      {mode === 'loading' ? <div ref={requestRegion} data-discovery-loading role="status" aria-live="polite" className="mt-6 rounded-xl border border-stone-200 bg-white p-6"><h2 id="discovery-finding-heading" tabIndex={-1} className="font-serif text-2xl text-stone-900">Finding recipes you might enjoy…</h2><p className="mt-3 text-sm text-stone-600">Exploring your favourites and checking recipe sources.</p></div> : null}
      {mode === 'error' ? <div role="alert" className="mt-6 rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-900">
        {error === 'signin' ? <>Your session ended. <a href="/sign-in" className="underline">Sign in again</a>.</> : error === 'family' ? <>Family access changed. <a href="/onboarding" className="underline">Check family access</a>.</> : <><p>{error === 'unavailable' ? 'Recipe discovery is not available yet. Please try again later.' : error === 'busy' ? 'Recipe discovery is busy. Please try again shortly.' : 'We couldn’t find recipes this time. Your selection is still here.'}</p><button data-retry-discovery type="button" className={`${button} mt-4`} onClick={() => { void find(); }}>Try again</button></>}
      </div> : null}
      {mode === 'results' && result && entry ? <SearchNotebook entries={[entry]} selectedId={open ? entry.id : null} onSelect={() => setOpen(value => !value)} onFilter={(_id, filter) => setEntry(previous => previous ? { ...previous, filter } : previous)} onSort={(_id, sort) => setEntry(previous => previous ? { ...previous, sort } : previous)} heading="Recipes you might enjoy" description="Taste matches inferred from your selected recipes." emptyDescription="Try changing your selection to explore another direction." annotations={Object.fromEntries(result.recommendations.map(item => [item.recipe.sourceUrl, { seedTitle: result.seeds.find(seed => seed.id === item.seedId)!.title, reason: item.reason }]))} /> : null}
    </div>}
    {selecting ? <p className="mt-6 text-sm text-stone-600">Selections stay on this page. <button data-back-menu type="button" onClick={() => leave(true)} className="min-h-11 font-semibold text-emerald-900 underline">Back to menu</button> to browse other recipes.</p> : null}
  </>;
}
