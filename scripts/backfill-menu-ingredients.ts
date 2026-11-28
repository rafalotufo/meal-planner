import allowed from '../lib/allowed-google-emails.json';
import { openDatabase, validateDatabaseUrl } from '../lib/db/connection';
import { backfillIngredients, databaseFingerprint, IngredientBackfillAborted, parseBackfillArguments } from '../lib/menu/ingredient-backfill';
import { validateGoogleAccessList } from '../lib/google-access';
async function main() {
  const args = parseBackfillArguments(process.argv.slice(2));
  validateGoogleAccessList(allowed);
  const url = validateDatabaseUrl(process.env.INGREDIENTS_OPERATOR_DATABASE_URL);
  const fingerprint = databaseFingerprint(url.href);
  if (args.apply && args.expectedDatabase !== fingerprint) throw new Error('Target mismatch');
  const controller = new AbortController();
  const stop = () => controller.abort(new Error('Operator stopped'));
  process.once('SIGINT', stop);process.once('SIGTERM', stop);
  const db = await openDatabase(url.href, { ownerTooling: true });
  try {
    console.log(JSON.stringify(await backfillIngredients(db, allowed, { ...args, databaseFingerprint: fingerprint, signal: controller.signal })));
  } catch (error) {
    if (error instanceof IngredientBackfillAborted) console.log(JSON.stringify({ ...error.report, stopped: true }));
    throw error;
  } finally { await db.close();process.removeListener('SIGINT', stop);process.removeListener('SIGTERM', stop); }
}
main().catch(() => { console.error('Ingredient backfill failed or stopped; no private details printed.');process.exitCode = 1; });
