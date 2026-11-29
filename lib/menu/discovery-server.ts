import 'server-only';
import { getDatabase } from '../db';
import { authConfiguration } from '../auth';
import allowed from '../allowed-google-emails.json';
import { createDiscoveryHandler } from './discovery';
import { createDiscoveryProvider } from '../recipes/discovery';
import { recipeProviderOptions } from '../recipes/search';
import { runtimeRecipeBudget } from '../recipes/request-budget';

export const discoverMenuRecipes=createDiscoveryHandler({getDatabase,origin:()=>authConfiguration().origin,allowed,budget:runtimeRecipeBudget,getProvider:()=>createDiscoveryProvider(recipeProviderOptions({RECIPE_SEARCH_PROVIDER:process.env.RECIPE_SEARCH_PROVIDER,BRAVE_SEARCH_API_KEY:process.env.BRAVE_SEARCH_API_KEY,OPENAI_API_KEY:process.env.OPENAI_API_KEY,OPENAI_RECIPE_MODEL:process.env.OPENAI_RECIPE_MODEL}))});
