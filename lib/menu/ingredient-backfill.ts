// Operator tooling only. Runtime routes, sessions, startup and scheduler never import this module.
import { createHash } from 'node:crypto';
import type { FamilyDatabase } from '../db/connection';
import { validateDatabaseUrl } from '../db/connection';
import { validateGoogleAccessList } from '../google-access';
import { sourcePool, deadline } from '../recipes/concurrency';
import { createSafeHtmlLoader } from '../recipes/photo-transport';
import { parseImportedRecipe } from './recipe-metadata';
import { parseMenuId, parseMenuSourceUrl } from './validation';

export interface BackfillArguments { familyId: string; limit: number; apply: boolean; after?: string; expectedDatabase?: string }
export interface BackfillOptions extends BackfillArguments { databaseFingerprint: string; signal?: AbortSignal; deadlineAt?: number }
type Outcome = 'available' | 'unavailable' | 'failed' | 'skipped';
export interface BackfillReport { familyId: string; databaseFingerprint: string; dryRun: boolean; candidates: string[]; outcomes: { id: string; outcome: Outcome }[]; attempted: number; available: number; unavailable: number; failed: number; skipped: number; nextAfter: string | null }
export class IngredientBackfillAborted extends Error {
  constructor(readonly report: BackfillReport, reason: unknown) { super('Ingredient backfill stopped', { cause: reason }); }
}
const invalid = () => new Error('Invalid ingredient backfill invocation');
export function parseBackfillArguments(args: string[]): BackfillArguments {
  const values = new Map<string, string>();let apply = false;
  for (let index = 0; index < args.length; index++) {
    const key = args[index];
    if (key === '--apply') { if (apply) throw invalid();apply = true;continue; }
    if (!['--family','--limit','--after','--expect-database'].includes(key) || values.has(key) || !args[index + 1] || args[index + 1].startsWith('--')) throw invalid();
    values.set(key, args[++index]);
  }
  const familyId = parseMenuId(values.get('--family')), limitText = values.get('--limit') ?? '25', after = values.get('--after'), expectedDatabase = values.get('--expect-database');
  if (!familyId || !/^[1-9]\d{0,2}$/.test(limitText) || Number(limitText) > 100 || after !== undefined && !parseMenuId(after) || expectedDatabase !== undefined && !/^[a-f0-9]{64}$/.test(expectedDatabase) || apply !== (expectedDatabase !== undefined)) throw invalid();
  return { familyId, limit: Number(limitText), apply, ...(after ? { after } : {}), ...(expectedDatabase ? { expectedDatabase } : {}) };
}
export function databaseFingerprint(value: string): string {
  const url = validateDatabaseUrl(value);
  const host = url.hostname.endsWith('.neon.tech') ? url.hostname.replace(/-pooler(?=\.)/, '') : url.hostname;
  return createHash('sha256').update(JSON.stringify({ host, port: url.port || '5432', database: url.pathname })).digest('hex');
}
async function eligible(db: FamilyDatabase, family: string, allowed: string[]) {
  return Boolean(await db.one(`SELECT f.id FROM families f WHERE f.id=$1 AND f.identity_kind='google' AND EXISTS (SELECT 1 FROM app_users u WHERE u.family_id=f.id AND u.identity_kind='google' AND (u.invitation_granted_at IS NOT NULL OR lower(btrim(u.verified_email))=ANY($2::text[])))`, [family, allowed]));
}
const ready = "NOT EXISTS (SELECT 1 FROM menu_recipe_curations c WHERE c.entry_id=m.id AND c.state<>'ready')";
export async function backfillIngredients(db: FamilyDatabase, allowedValue: unknown, options: BackfillOptions, { loadHtml = createSafeHtmlLoader() }: { loadHtml?: ReturnType<typeof createSafeHtmlLoader> } = {}): Promise<BackfillReport> {
  const allowed = validateGoogleAccessList(allowedValue);
  if (!parseMenuId(options.familyId) || !Number.isInteger(options.limit) || options.limit < 1 || options.limit > 100 || options.after !== undefined && !parseMenuId(options.after) || !/^[a-f0-9]{64}$/.test(options.databaseFingerprint) || options.apply && options.expectedDatabase !== options.databaseFingerprint) throw invalid();
  const report: BackfillReport = { familyId: options.familyId, databaseFingerprint: options.databaseFingerprint, dryRun: !options.apply, candidates: [], outcomes: [], attempted: 0, available: 0, unavailable: 0, failed: 0, skipped: 0, nextAfter: options.after ?? null };
  const at = Math.min(options.deadlineAt ?? Date.now() + 60000, Date.now() + 60000);
  const parent = options.signal ?? new AbortController().signal, execution = deadline(parent, at);
  const check = () => execution.signal.throwIfAborted();
  try {
    check();
    const rows = await db.verificationReadOnly(at, async tx => {
      if (!await eligible(tx, options.familyId, allowed)) throw new Error('Ingredient backfill unavailable');
      return tx.all<{ id: string; sourceUrl: string }>(`SELECT m.id,m.source_url AS "sourceUrl" FROM menu_recipes m WHERE m.family_id=$1 AND m.ingredient_list IS NULL AND ($2::text IS NULL OR m.id>$2) AND ${ready} ORDER BY m.id LIMIT $3`, [options.familyId, options.after ?? null, options.limit]);
    });
    check();if (rows.some(row => !parseMenuId(row.id) || parseMenuSourceUrl(row.sourceUrl) !== row.sourceUrl)) throw new Error('Ingredient backfill unavailable');
    report.candidates = rows.map(row => row.id);
    if (!options.apply) { report.nextAfter = rows.at(-1)?.id ?? report.nextAfter;return report; }
    for (const row of rows) {
      check();let outcome: Outcome = 'skipped';
      const current = await db.verificationReadOnly(at, async tx => await eligible(tx, options.familyId, allowed) && Boolean(await tx.one(`SELECT m.id FROM menu_recipes m WHERE m.id=$1 AND m.family_id=$2 AND m.source_url=$3 AND m.ingredient_list IS NULL AND ${ready}`, [row.id, options.familyId, row.sourceUrl])));
      check();
      if (current && parseMenuSourceUrl(row.sourceUrl) === row.sourceUrl) {
        const page = deadline(execution.signal, Math.min(at, Date.now() + 3000));
        let work: Promise<string | null> | undefined;
        try {
          let html: string | null;
          try { html = await sourcePool.run(page.signal, () => { work = loadHtml(row.sourceUrl, { signal: page.signal, deadlineAt: Math.min(at, Date.now() + 3000) });return work; }); }
          finally { if (work) await work.catch(() => null); }
          check();
          const list = html === null ? null : parseImportedRecipe(html, row.sourceUrl)?.ingredientList;
          outcome = html === null ? 'failed' : list ? 'available' : 'unavailable';
          if (list) {
            const updated = await db.verificationTransaction(at, async tx => {
              check();if (!await eligible(tx, options.familyId, allowed)) return false;
              const result = await tx.one(`UPDATE menu_recipes m SET ingredient_list=$4 WHERE m.id=$1 AND m.family_id=$2 AND m.source_url=$3 AND m.ingredient_list IS NULL AND ${ready} RETURNING m.id`, [row.id, options.familyId, row.sourceUrl, JSON.stringify(list)]);
              check();return Boolean(result);
            });
            if (!updated) outcome = 'skipped';
          }
        } catch (error) { check();outcome = 'failed';void error; }
        finally { page.dispose(); }
      }
      report.outcomes.push({ id: row.id, outcome });report[outcome]++;report.attempted++;report.nextAfter = row.id;check();
    }
    return report;
  } catch (error) {
    if (execution.signal.aborted || Date.now() >= at) throw new IngredientBackfillAborted(report, parent.aborted ? parent.reason : error);
    throw error;
  } finally { execution.dispose(); }
}
