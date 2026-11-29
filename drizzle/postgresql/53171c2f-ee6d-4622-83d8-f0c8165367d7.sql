SELECT pg_advisory_xact_lock(73462901);
--> statement-breakpoint
ALTER TABLE menu_recipes ADD COLUMN ingredient_list jsonb;
--> statement-breakpoint
ALTER TABLE menu_recipes ADD CONSTRAINT menu_recipe_ingredient_list_valid CHECK (ingredient_list IS NULL OR (jsonb_typeof(ingredient_list)='object' AND octet_length(ingredient_list::text)<=12288));
