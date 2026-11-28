import type { FamilyDatabase } from '../db/connection';
import type { MenuRecipeRow } from '../db/schema';
import { FamilyError, requireGoogleIdentity, requireMember, type Principal } from '../identity-access';
import { menuEntryFromRow } from './validation';
import { parseDiscoveryIds, type DiscoverySeed } from '../recipes/discovery-contract';

export async function resolveDiscoverySeeds(db: FamilyDatabase, identity: Principal, allowed: unknown, value: unknown): Promise<DiscoverySeed[]> {
  requireGoogleIdentity(identity);
  const ids = parseDiscoveryIds(value);
  if (!ids) throw new FamilyError(400,'Invalid recipe selection');
  const user = await requireMember(db,identity,allowed);
  const rows = await db.all<MenuRecipeRow>(`SELECT m.id,m.family_id AS "familyId",m.source_url AS "sourceUrl",m.image_url AS "imageUrl",m.title,m.summary,m.category,m.ingredient_list AS "ingredientList",m.time_kind AS "timeKind",m.time_text AS "timeText",m.saved_at AS "savedAt",c.state AS "curationState",c.expires_at AS "curationExpiresAt" FROM menu_recipes m LEFT JOIN menu_recipe_curations c ON c.entry_id=m.id WHERE m.family_id=$1 AND m.id=ANY($2::text[]) LIMIT 6`,[user.familyId,ids]);
  const entries = rows.map(menuEntryFromRow);
  if (entries.length !== ids.length || entries.some(entry=>entry.curation.state!=='ready')) throw new FamilyError(400,'Selected recipes are unavailable. Change your selection and try again.');
  return ids.map(id=>{const entry=entries.find(entry=>entry.id===id)!;return {id,recipe:entry.recipe};});
}
