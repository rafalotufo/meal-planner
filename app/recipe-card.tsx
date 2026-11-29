"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { Recipe } from "../lib/recipes/types";

export default function RecipeCard({ recipe, children }: { recipe: Recipe; children?: ReactNode }) {
  const [failedPhotoUrl, setFailedPhotoUrl] = useState<string | null>(null);
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-stone-200 bg-white">
      <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer"
        aria-label={`${recipe.title} (opens in a new tab)`}
        className="relative flex aspect-[4/3] items-center justify-center bg-stone-100 text-sm text-stone-500 after:pointer-events-none after:absolute after:inset-1 after:rounded-sm focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-emerald-800">
        {recipe.imageUrl && recipe.imageUrl !== failedPhotoUrl ? (
          <Image src={recipe.imageUrl} alt={recipe.title} fill
            className="object-cover" unoptimized loading="lazy"
            referrerPolicy="no-referrer" onError={() => setFailedPhotoUrl(recipe.imageUrl)} />
        ) : (
          <div className="flex flex-col items-center gap-3">
            <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-full border border-stone-300 text-xl">↗</span>
            <span>Photo unavailable</span>
          </div>
        )}
      </a>
      <div className="flex grow flex-col p-5">
        <p className="text-xs font-medium tracking-wide break-all text-stone-500">{new URL(recipe.sourceUrl).hostname}</p>
        <h4 className="mt-2 text-lg leading-snug font-semibold break-words text-stone-900">
          <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer"
            className="rounded-sm underline decoration-emerald-900/30 underline-offset-4 hover:decoration-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800">
            {recipe.title}<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </h4>
        <p className="mt-3 text-sm leading-relaxed break-words text-stone-600">{recipe.summary}</p>
        <div className="mt-auto pt-5">
          {recipe.time ? <p className="text-sm font-medium break-words text-stone-700">
            {recipe.time.kind === "cook" ? "Cook time" : "Total time"}: {recipe.time.text}
          </p> : <p className="text-sm text-stone-500">Time not provided</p>}
          {children}
        </div>
      </div>
    </article>
  );
}
