import { createParallelRecipeProvider, type ParallelOptions } from './parallel-search';
import { deadline, modelPool } from './concurrency';
import { planDiscovery, projectDiscoverySeeds } from './discovery-planner';
import type { DiscoverySeed, Recommendation } from './discovery-contract';

export interface DiscoveryProvider {discover(seeds:DiscoverySeed[],options:{signal:AbortSignal;deadlineAt:number}):Promise<Recommendation[]>}
export function createDiscoveryProvider(options:ParallelOptions):DiscoveryProvider {
  return {async discover(seeds,{signal,deadlineAt}){
    if(signal.aborted)throw signal.reason;
    const now=options.now??Date.now,providerDeadline=Math.min(deadlineAt,now()+55000),budget=deadline(signal,providerDeadline,now);
    try{
      const projected=projectDiscoverySeeds(seeds);
      const plan=await planDiscovery(projected,{apiKey:options.apiKey,model:options.model??'gpt-6.2-sol',signal:budget.signal,deadlineAt:providerDeadline,transport:options.transport,pool:options.pools?.model??modelPool,now});
      if(now()>=providerDeadline)budget.cancel();
      if(budget.signal.aborted)throw budget.signal.reason;
      const found=new Map<string,Recommendation>();
      const provider=createParallelRecipeProvider(options,{seeds:projected,originalSeeds:seeds,initialBytes:plan.bytes,onRecommendation:item=>found.set(item.recipe.sourceUrl,item)});
      const recipes=await provider.search(plan.query,{signal:budget.signal,deadlineAt:providerDeadline});
      if(now()>=providerDeadline)budget.cancel();
      if(budget.signal.aborted)throw budget.signal.reason;
      const buckets=seeds.map(seed=>recipes.map(recipe=>found.get(recipe.sourceUrl)).filter((item):item is Recommendation=>!!item&&item.seedId===seed.id));
      const result:Recommendation[]=[];
      for(let index=0;buckets.some(bucket=>index<bucket.length);index++)for(const bucket of buckets)if(bucket[index])result.push(bucket[index]);
      return result;
    }finally{budget.cancel();budget.dispose();}
  }};
}
