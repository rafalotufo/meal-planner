import { parseMenuId, parseMenuRecipe } from '../menu/validation';
import { isRecord } from './validation';
import type { Recipe } from './types';

export type DiscoverySeed = { id: string; recipe: Recipe };
export type Recommendation = { recipe: Recipe; seedId: string; reason: string };
export type DiscoveryResponse = { seeds: { id: string; title: string }[]; recommendations: Recommendation[] };
export function exactKeys(value: Record<string, unknown>, keys: readonly string[]) {
  return Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
}
export function discoveryText(value: unknown, maximum: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maximum && value.isWellFormed() && !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value);
}
export function parseDiscoveryIds(value: unknown): string[] | null {
  return Array.isArray(value) && value.length >= 1 && value.length <= 6 && value.every(id => parseMenuId(id)) && new Set(value).size === value.length ? [...value] : null;
}
export function parseDiscoveryResponse(value: unknown, expectedIds: string[]): DiscoveryResponse | null {
  if (!parseDiscoveryIds(expectedIds) || !isRecord(value) || !exactKeys(value, ['seeds','recommendations']) || !Array.isArray(value.seeds) || value.seeds.length !== expectedIds.length || !Array.isArray(value.recommendations) || value.recommendations.length > 11) return null;
  const seeds: DiscoveryResponse['seeds'] = [];
  for (let index = 0; index < value.seeds.length; index++) {
    const seed: unknown = value.seeds[index];
    if (!isRecord(seed) || !exactKeys(seed,['id','title']) || seed.id !== expectedIds[index] || !discoveryText(seed.title,160)) return null;
    seeds.push({id:expectedIds[index],title:seed.title});
  }
  const recommendations: Recommendation[] = [], seen = new Set<string>();
  for (const item of value.recommendations) {
    if (!isRecord(item) || !exactKeys(item,['recipe','seedId','reason']) || typeof item.seedId !== 'string' || !expectedIds.includes(item.seedId) || !discoveryText(item.reason,300)) return null;
    const recipe = parseMenuRecipe(item.recipe);
    if (!recipe || seen.has(recipe.sourceUrl)) return null;
    seen.add(recipe.sourceUrl); recommendations.push({recipe,seedId:item.seedId,reason:item.reason});
  }
  return {seeds,recommendations};
}
/** Browser-safe bounded response reader; cancellation must not await a hostile hook. */
export async function readDiscoveryResponse(response: Response, signal: AbortSignal): Promise<unknown> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('Invalid response');
  const decoder = new TextDecoder('utf-8',{fatal:true});
  let text = '', size = 0, completed = false;
  let rejectAbort: (reason: unknown) => void = () => {};
  const aborted = new Promise<never>((_,reject)=>{rejectAbort=reject;});
  const abort = () => { void reader.cancel().catch(()=>{}); rejectAbort(signal.reason); };
  signal.addEventListener('abort',abort,{once:true});
  try {
    if (signal.aborted) throw signal.reason;
    for (;;) {
      const part = await Promise.race([reader.read(),aborted]);
      if (signal.aborted) throw signal.reason;
      if (part.done) {completed=true;break;}
      size += part.value.byteLength;
      if (size > 262144) throw new Error('Invalid response');
      text += decoder.decode(part.value,{stream:true});
    }
    return JSON.parse(text+decoder.decode());
  } finally {
    signal.removeEventListener('abort',abort);
    if (!completed) void reader.cancel().catch(()=>{});
    reader.releaseLock();
  }
}
