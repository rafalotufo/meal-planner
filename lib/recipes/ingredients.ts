import { Parser } from 'htmlparser2';
import { isRecord } from './validation';

export type IngredientList = { lines: string[]; yield: string | null };
export const ingredientListBytes = 8192;
function validText(value: unknown, maximum: number): value is string {
  return typeof value === 'string' && !/[\uD800-\uDFFF]/u.test(value) && value.trim().length > 0 && value.length <= maximum && !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value);
}
/** Exact browser-safe validation; a rejected list is never silently shortened. */
export function parseIngredientList(value: unknown): IngredientList | null {
  if (!isRecord(value) || Object.keys(value).length !== 2 || !Object.hasOwn(value, 'lines') || !Object.hasOwn(value, 'yield') || !Array.isArray(value.lines) || value.lines.length < 1 || value.lines.length > 100 || !value.lines.every(line => validText(line, 500)) || value.yield !== null && !validText(value.yield, 160)) return null;
  const list = { lines: [...value.lines] as string[], yield: value.yield as string | null };
  return new TextEncoder().encode(JSON.stringify(list)).byteLength <= ingredientListBytes ? list : null;
}
function plain(value: unknown, maximum: number): string | null {
  // Bound raw markup separately; never truncate either source or resulting text.
  if (typeof value !== 'string' || value.length > 16384 || !!/[\uD800-\uDFFF]/u.test(value) || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value)) return null;
  let text = '', suppressed = 0;
  const parser = new Parser({
    onopentag(name) { if (name === 'script' || name === 'style') suppressed++; else if (!suppressed) text += ' '; },
    ontext(part) { if (!suppressed) text += part; },
    onclosetag(name) { if (name === 'script' || name === 'style') suppressed = Math.max(0, suppressed - 1); else if (!suppressed) text += ' '; },
  }, { decodeEntities: true });
  try { parser.end(value); } catch { return null; }
  text = text.replace(/\s+/gu, ' ').trim();
  return validText(text, maximum) ? text : null;
}
/** Call only with the same single source-associated Recipe node selected for the card. */
export function extractIngredientList(node: Record<string, unknown>): IngredientList | null {
  if (!Array.isArray(node.recipeIngredient) || node.recipeIngredient.length < 1 || node.recipeIngredient.length > 100) return null;
  const lines = node.recipeIngredient.map(value => plain(value, 500));
  if (lines.some(value => value === null)) return null;
  const rawYield = Array.isArray(node.recipeYield) && node.recipeYield.length === 1 ? node.recipeYield[0] : node.recipeYield;
  return parseIngredientList({ lines, yield: plain(rawYield, 160) });
}
