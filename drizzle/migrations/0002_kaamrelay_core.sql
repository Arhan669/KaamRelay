CREATE TABLE public.workers (
 id text PRIMARY KEY, name text NOT NULL, area text NOT NULL, languages text[] NOT NULL, skills text[] NOT NULL,
 capacity_per_day integer NOT NULL CHECK (capacity_per_day > 0), rate_per_unit numeric NOT NULL CHECK (rate_per_unit >= 0),
 quality_level integer NOT NULL DEFAULT 2 CHECK (quality_level between 1 and 3), current_load integer NOT NULL DEFAULT 0,
 recent_opportunities integer NOT NULL DEFAULT 0, verified boolean NOT NULL DEFAULT false, synthetic boolean NOT NULL DEFAULT true
);
GRANT SELECT ON public.workers TO anon, authenticated; GRANT ALL ON public.workers TO service_role;
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;
CREATE POLICY workers_read ON public.workers FOR SELECT TO anon, authenticated USING (synthetic);

CREATE TABLE public.orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, is_demo boolean NOT NULL DEFAULT false,
 product text NOT NULL, skill text NOT NULL, quantity integer NOT NULL CHECK (quantity > 0), completed_qty integer NOT NULL DEFAULT 0 CHECK (completed_qty >= 0),
 own_capacity_per_day integer NOT NULL DEFAULT 0 CHECK (own_capacity_per_day >= 0), deadline date NOT NULL, budget_per_unit numeric NOT NULL CHECK (budget_per_unit >= 0),
 area text NOT NULL DEFAULT '', quality_level integer NOT NULL DEFAULT 2 CHECK (quality_level between 1 and 3), language text NOT NULL DEFAULT 'Auto',
 status text NOT NULL DEFAULT 'open', created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (completed_qty <= quantity), CHECK (is_demo OR user_id IS NOT NULL)
);
CREATE INDEX orders_user_idx ON public.orders (user_id, created_at desc);
GRANT SELECT ON public.orders TO anon; GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders TO authenticated; GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY orders_read_demo ON public.orders FOR SELECT TO anon USING (is_demo);
CREATE POLICY orders_read ON public.orders FOR SELECT TO authenticated USING (is_demo OR user_id = (select auth.uid()));
CREATE POLICY orders_insert ON public.orders FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND NOT is_demo);
CREATE POLICY orders_update ON public.orders FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()) AND NOT is_demo);
CREATE POLICY orders_delete ON public.orders FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.assignments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
 worker_id text NOT NULL REFERENCES public.workers(id), quantity integer NOT NULL CHECK (quantity > 0), rate_per_unit numeric NOT NULL,
 status text NOT NULL DEFAULT 'proposed', completed_qty integer NOT NULL DEFAULT 0, note text, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX assignments_order_idx ON public.assignments (order_id); CREATE INDEX assignments_worker_idx ON public.assignments (worker_id);
GRANT SELECT ON public.assignments TO anon, authenticated; GRANT ALL ON public.assignments TO service_role;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY assignments_read ON public.assignments FOR SELECT TO anon, authenticated USING (order_id IN (SELECT id FROM public.orders));

CREATE OR REPLACE FUNCTION public.propose_assignments(p_order_id uuid, p_items jsonb) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.orders; item jsonb; total int := 0; committed int; n int := 0; w public.workers;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in first'; END IF;
 SELECT * INTO o FROM orders WHERE id = p_order_id FOR UPDATE;
 IF o.id IS NULL OR o.user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Only the order owner can share this order'; END IF;
 SELECT coalesce(sum(quantity - completed_qty),0) INTO committed FROM assignments WHERE order_id = o.id AND status IN ('proposed','accepted','delayed');
 FOR item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
  SELECT * INTO w FROM workers WHERE id = item->>'worker_id';
  IF w.id IS NULL THEN RAISE EXCEPTION 'Unknown worker'; END IF;
  IF (item->>'quantity')::int <= 0 THEN RAISE EXCEPTION 'Quantity must be positive'; END IF;
  IF NOT (o.skill = ANY(w.skills)) THEN RAISE EXCEPTION 'Worker lacks the skill'; END IF;
  IF EXISTS (SELECT 1 FROM assignments WHERE order_id=o.id AND worker_id=w.id AND status IN ('proposed','accepted','delayed')) THEN RAISE EXCEPTION 'Worker already has a share of this order'; END IF;
  total := total + (item->>'quantity')::int;
  INSERT INTO assignments(order_id, worker_id, quantity, rate_per_unit) VALUES (o.id, w.id, (item->>'quantity')::int, w.rate_per_unit);
  n := n + 1;
 END LOOP;
 IF total + committed > o.quantity - o.completed_qty THEN RAISE EXCEPTION 'Shares exceed the remaining order quantity'; END IF;
 RETURN n;
END $$;

CREATE OR REPLACE FUNCTION public.respond_assignment(p_id uuid, p_accept boolean) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a public.assignments;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in first'; END IF;
 SELECT * INTO a FROM assignments WHERE id = p_id FOR UPDATE;
 IF a.id IS NULL OR NOT EXISTS (SELECT 1 FROM orders WHERE id=a.order_id AND user_id = auth.uid()) THEN RAISE EXCEPTION 'Work share not found'; END IF;
 IF a.status <> 'proposed' THEN RAISE EXCEPTION 'This work share was already answered'; END IF;
 UPDATE assignments SET status = CASE WHEN p_accept THEN 'accepted' ELSE 'declined' END, updated_at = now() WHERE id = p_id;
 IF p_accept THEN UPDATE workers SET current_load = current_load + a.quantity, recent_opportunities = recent_opportunities + 1 WHERE id = a.worker_id; END IF;
 RETURN CASE WHEN p_accept THEN 'accepted' ELSE 'declined' END;
END $$;

CREATE OR REPLACE FUNCTION public.report_assignment_progress(p_id uuid, p_completed integer, p_delayed boolean, p_note text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a public.assignments; s text;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in first'; END IF;
 SELECT * INTO a FROM assignments WHERE id = p_id FOR UPDATE;
 IF a.id IS NULL OR NOT EXISTS (SELECT 1 FROM orders WHERE id=a.order_id AND user_id = auth.uid()) THEN RAISE EXCEPTION 'Work share not found'; END IF;
 IF a.status NOT IN ('accepted','delayed') THEN RAISE EXCEPTION 'Only accepted work can report progress'; END IF;
 IF p_completed < a.completed_qty OR p_completed > a.quantity THEN RAISE EXCEPTION 'Completed pieces must be between % and %', a.completed_qty, a.quantity; END IF;
 s := CASE WHEN p_completed = a.quantity THEN 'done' WHEN p_delayed THEN 'delayed' ELSE 'accepted' END;
 UPDATE assignments SET completed_qty = p_completed, status = s, note = left(p_note, 300), updated_at = now() WHERE id = p_id;
 UPDATE workers SET current_load = greatest(0, current_load - (p_completed - a.completed_qty)) WHERE id = a.worker_id;
 RETURN s;
END $$;

CREATE OR REPLACE FUNCTION public.release_assignment(p_id uuid, p_keep integer) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a public.assignments;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in first'; END IF;
 SELECT * INTO a FROM assignments WHERE id = p_id FOR UPDATE;
 IF a.id IS NULL OR NOT EXISTS (SELECT 1 FROM orders WHERE id=a.order_id AND user_id = auth.uid()) THEN RAISE EXCEPTION 'Work share not found'; END IF;
 IF a.status <> 'delayed' THEN RAISE EXCEPTION 'Only delayed work can be reduced, and only with the worker''s agreement'; END IF;
 IF p_keep < a.completed_qty OR p_keep >= a.quantity THEN RAISE EXCEPTION 'Kept pieces must be between % and %', a.completed_qty, a.quantity - 1; END IF;
 UPDATE assignments SET quantity = p_keep, status = CASE WHEN p_keep = a.completed_qty THEN 'done' ELSE 'accepted' END, updated_at = now() WHERE id = p_id;
 UPDATE workers SET current_load = greatest(0, current_load - (a.quantity - p_keep)) WHERE id = a.worker_id;
 RETURN a.quantity - p_keep;
END $$;

CREATE OR REPLACE FUNCTION public.copy_sample_order() RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d public.orders; nid uuid;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in first'; END IF;
 SELECT * INTO d FROM orders WHERE is_demo ORDER BY created_at LIMIT 1;
 INSERT INTO orders(user_id, product, skill, quantity, completed_qty, own_capacity_per_day, deadline, budget_per_unit, area, quality_level, language)
 VALUES (auth.uid(), d.product, d.skill, d.quantity, d.completed_qty, d.own_capacity_per_day, current_date + 4, d.budget_per_unit, d.area, d.quality_level, d.language) RETURNING id INTO nid;
 RETURN nid;
END $$;

REVOKE EXECUTE ON FUNCTION public.propose_assignments(uuid,jsonb), public.respond_assignment(uuid,boolean), public.report_assignment_progress(uuid,integer,boolean,text), public.release_assignment(uuid,integer), public.copy_sample_order() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.propose_assignments(uuid,jsonb), public.respond_assignment(uuid,boolean), public.report_assignment_progress(uuid,integer,boolean,text), public.release_assignment(uuid,integer), public.copy_sample_order() TO authenticated, service_role;

INSERT INTO public.workers (id,name,area,languages,skills,capacity_per_day,rate_per_unit,quality_level,current_load,recent_opportunities,verified) VALUES
('w-sunita','Sunita Pawar','Kothrud, Pune','{Marathi,Hindi}','{stitching,uniforms}',8,140,3,0,2,true),
('w-farida','Farida Shaikh','Hadapsar, Pune','{Hindi,Urdu,Marathi}','{stitching,uniforms,embroidery}',10,150,3,12,5,true),
('w-meena','Meena Patel','Surat','{Gujarati,Hindi}','{stitching,uniforms}',12,130,2,0,1,true),
('w-lata','Lata Jadhav','Pimpri, Pune','{Marathi}','{stitching,uniforms}',5,120,2,0,0,true),
('w-ruksana','Ruksana Bano','Bhiwandi','{Hindi,Urdu}','{stitching}',9,135,2,20,6,false),
('w-kavya','Kavya Iyer','Nashik','{Marathi,Tamil,English}','{embroidery,uniforms,stitching}',6,165,3,0,1,true),
('w-hetal','Hetal Shah','Ahmedabad','{Gujarati}','{papad,snacks}',40,6,2,0,2,true),
('w-asha','Asha Kamble','Kolhapur','{Marathi,Kannada}','{papad,snacks}',35,5,3,0,0,true),
('w-ramesh','Ramesh Gowda','Mysuru','{Kannada,English}','{woodwork,furniture}',2,900,3,0,1,true),
('w-pooja','Pooja Devi','Varanasi','{Hindi,Bhojpuri}','{weaving,embroidery}',3,450,3,0,3,true);
INSERT INTO public.orders (is_demo,product,skill,quantity,completed_qty,own_capacity_per_day,deadline,budget_per_unit,area,quality_level,language)
VALUES (true,'School uniforms','uniforms',100,0,10,current_date + 4,150,'Pune',2,'Marathi');

ALTER TABLE public.assignments REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.assignments;
COMMENT ON TABLE public.facilities IS 'DEPRECATED: HearMe prototype, replaced by KaamRelay';
COMMENT ON TABLE public.appointments IS 'DEPRECATED: HearMe prototype, replaced by KaamRelay';
COMMENT ON TABLE public.notifications IS 'DEPRECATED: HearMe prototype, replaced by KaamRelay';