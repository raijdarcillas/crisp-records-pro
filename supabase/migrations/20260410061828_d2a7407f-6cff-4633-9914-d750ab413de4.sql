-- Add currency column with default PHP
ALTER TABLE public.profiles
ADD COLUMN currency text NOT NULL DEFAULT 'PHP';

-- Backfill existing rows that might have been set before the NOT NULL default
UPDATE public.profiles SET currency = 'PHP' WHERE currency IS NULL OR currency = '';