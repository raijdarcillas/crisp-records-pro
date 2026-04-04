
CREATE TABLE public.transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('sale', 'expense')),
  amount NUMERIC NOT NULL,
  source TEXT NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('bank', 'cash')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert transactions" ON public.transactions FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view transactions" ON public.transactions FOR SELECT USING (true);
