import type { FamilyDatabase } from '../db/connection';
import type { MenuRecipeRow } from '../db/schema';
import { FamilyError, requireGoogleIdentity, requireMember, type Principal } from '../identity-access';
import { menuEntryFromRow } from './validation';
import { parseDiscoveryIds, parseDiscoveryResponse, type DiscoverySeed } from '../recipes/discovery-contract';
import type { DiscoveryProvider } from '../recipes/discovery';
import { RequestBudget } from '../recipes/request-budget';
import { SearchError } from '../recipes/errors';
import { abortable, deadline } from '../recipes/concurrency';
import { readMenuBody } from './body';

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

const failures={SEARCH_UNAVAILABLE:[503,'Recipe discovery is not available yet. Please try again later.'],SEARCH_BUSY:[429,'Recipe discovery is busy. Please try again shortly.'],SEARCH_TIMEOUT:[504,'We couldn’t finish finding recipes. Please try again.'],SEARCH_FAILED:[502,'We couldn’t finish finding recipes. Please try again.']} as const;
export function createDiscoveryHandler({getDatabase,origin,allowed,getProvider,budget=new RequestBudget(),now=Date.now,timeoutMs=60000}:{getDatabase:()=>Promise<FamilyDatabase>;origin:()=>string;allowed:unknown;getProvider:()=>DiscoveryProvider;budget?:RequestBudget;now?:()=>number;timeoutMs?:number}) {
  return async (request:Request,identity:Principal):Promise<Response>=>{
    // Called inside the exact Menu authority guard; synthetic scope stays unchanged.
    requireGoogleIdentity(identity);
    const deadlineAt=now()+timeoutMs,job=deadline(request.signal,deadlineAt,now);
    let release:(()=>void)|undefined;
    try{
      if(job.signal.aborted)throw job.signal.reason;
      release=budget.acquire();
      const work=async()=>{
        const body=await readMenuBody(request,origin(),'discover',job.signal);
        if(job.signal.aborted)throw job.signal.reason;
        const db=await getDatabase();
        if(job.signal.aborted)throw job.signal.reason;
        const seeds=await resolveDiscoverySeeds(db,identity,allowed,body.recipeIds);
        if(job.signal.aborted)throw job.signal.reason;
        await requireMember(db,identity,allowed);
        if(job.signal.aborted)throw job.signal.reason;
        const provider=getProvider();budget.accept();
        const recommendations=await provider.discover(seeds,{signal:job.signal,deadlineAt});
        if(job.signal.aborted)throw job.signal.reason;
        const selected=new Set(seeds.map(seed=>seed.recipe.sourceUrl));
        if(recommendations.some(item=>selected.has(item.recipe.sourceUrl)))throw new SearchError('SEARCH_FAILED');
        const value={seeds:seeds.map(seed=>({id:seed.id,title:seed.recipe.title})),recommendations};
        if(!parseDiscoveryResponse(value,seeds.map(seed=>seed.id))||Buffer.byteLength(JSON.stringify(value))>262144)throw new SearchError('SEARCH_FAILED');
        return value;
      };
      return Response.json(await abortable(work(),job.signal),{headers:{'Cache-Control':'private, no-store'}});
    }catch(error){
      if(job.signal.aborted)return Response.json({error:failures.SEARCH_TIMEOUT[1]},{status:504});
      if(error instanceof FamilyError)return Response.json({error:error.message},{status:error.status});
      const failure=error instanceof SearchError&&error.code in failures?failures[error.code as keyof typeof failures]:[503,'Service unavailable'] as const;
      return Response.json({error:failure[1]},{status:failure[0]});
    }finally{job.cancel();job.dispose();release?.();}
  };
}
