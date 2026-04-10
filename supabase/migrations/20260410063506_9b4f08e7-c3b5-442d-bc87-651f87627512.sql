-- Step 1: Add new jsonb columns
ALTER TABLE public.profiles
  ADD COLUMN sales_categories_new jsonb DEFAULT '[{"name":"Sales","icon":"shopping-bag"},{"name":"Services","icon":"briefcase"},{"name":"Products","icon":"package"},{"name":"Other","icon":"more-horizontal"}]'::jsonb,
  ADD COLUMN expense_categories_new jsonb DEFAULT '[{"name":"Meals","icon":"utensils"},{"name":"Travel","icon":"plane"},{"name":"Supplies","icon":"package"},{"name":"Other","icon":"more-horizontal"}]'::jsonb;

-- Step 2: Migrate existing data
UPDATE public.profiles SET
  sales_categories_new = (
    SELECT jsonb_agg(jsonb_build_object('name', elem, 'icon', 'tag'))
    FROM unnest(sales_categories) AS elem
  )
WHERE sales_categories IS NOT NULL;

UPDATE public.profiles SET
  expense_categories_new = (
    SELECT jsonb_agg(jsonb_build_object('name', elem, 'icon', 'tag'))
    FROM unnest(expense_categories) AS elem
  )
WHERE expense_categories IS NOT NULL;

-- Step 3: Drop old columns and rename new ones
ALTER TABLE public.profiles DROP COLUMN sales_categories;
ALTER TABLE public.profiles DROP COLUMN expense_categories;
ALTER TABLE public.profiles RENAME COLUMN sales_categories_new TO sales_categories;
ALTER TABLE public.profiles RENAME COLUMN expense_categories_new TO expense_categories;