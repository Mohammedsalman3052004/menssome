-- =====================================================================
-- Menssome website: Supabase setup
-- Run this whole file once: Supabase dashboard > SQL Editor > New query > paste > Run.
-- It is safe to run again (it will not duplicate or delete your data).
-- =====================================================================

-- ---------- Admin users ----------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- ---------- Tables ----------
create table if not exists public.categories (
  slug text primary key,
  name text not null,
  tagline text default '',
  description text default '',
  image text default '',
  subcategories jsonb not null default '[]'::jsonb,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null references public.categories (slug) on update cascade on delete restrict,
  subcategory text default '',
  images text[] not null default '{}',
  colours jsonb not null default '[]'::jsonb,
  sizes text[] not null default '{}',
  price_min int check (price_min is null or price_min >= 0),
  price_max int check (price_max is null or price_max >= 0),
  badge text check (badge in ('New', 'Bestseller', 'Limited')),
  featured boolean not null default false,
  is_active boolean not null default true,
  description text default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_category_idx on public.products (category);

create table if not exists public.popups (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Popup',
  image_url text,
  image_width int check (image_width is null or image_width between 120 and 1600),
  image_height int check (image_height is null or image_height between 60 and 2000),
  body_text text default '',
  button_label text,
  button_url text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  subject text,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.site_images (
  key text primary key check (key in ('hero', 'brand_band', 'team_orders')),
  url text not null,
  updated_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- ---------- Row Level Security ----------
alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.popups enable row level security;
alter table public.faqs enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_images enable row level security;

-- admin_users: a signed-in user can see only their own row (used to confirm admin access)
drop policy if exists "admin_users read own" on public.admin_users;
create policy "admin_users read own" on public.admin_users for select to authenticated using (user_id = auth.uid());

-- public can read the catalogue; only admins can change anything
drop policy if exists "categories public read" on public.categories;
create policy "categories public read" on public.categories for select using (true);
drop policy if exists "categories admin write" on public.categories;
create policy "categories admin write" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "products public read" on public.products;
create policy "products public read" on public.products for select using (is_active or public.is_admin());
drop policy if exists "products admin write" on public.products;
create policy "products admin write" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "popups public read" on public.popups;
create policy "popups public read" on public.popups for select using (is_active or public.is_admin());
drop policy if exists "popups admin write" on public.popups;
create policy "popups admin write" on public.popups for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "faqs public read" on public.faqs;
create policy "faqs public read" on public.faqs for select using (is_active or public.is_admin());
drop policy if exists "faqs admin write" on public.faqs;
create policy "faqs admin write" on public.faqs for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "site_images public read" on public.site_images;
create policy "site_images public read" on public.site_images for select using (true);
drop policy if exists "site_images admin write" on public.site_images;
create policy "site_images admin write" on public.site_images for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- contact form: anyone can send a message (with size limits), only admins can read or manage them
drop policy if exists "contact public insert" on public.contact_messages;
create policy "contact public insert" on public.contact_messages for insert to anon, authenticated
  with check (
    char_length(name) between 1 and 120
    and char_length(phone) between 5 and 20
    and char_length(message) between 1 and 2000
    and (email is null or char_length(email) <= 160)
  );
drop policy if exists "contact admin manage" on public.contact_messages;
create policy "contact admin manage" on public.contact_messages for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- Photo storage ----------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

-- The bucket is public, so photo links work for everyone without a read policy.
-- Only admins may list or manage files.
drop policy if exists "media public read" on storage.objects;
drop policy if exists "media admin read" on storage.objects;
create policy "media admin read" on storage.objects for select to authenticated using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- ---------- Seed data (starter catalogue, safe to edit or delete from /admin) ----------
insert into public.categories (slug,name,tagline,description,image,subcategories,sort_order) values ('jerseys','Jerseys','Match-ready and team-ready','Football and cricket jerseys, plus custom sets for teams, clubs and tournaments.','/categories/jerseys.jpg','[{"slug": "football", "name": "Football"}, {"slug": "cricket", "name": "Cricket"}, {"slug": "custom-team", "name": "Custom / Team"}]'::jsonb,0) on conflict (slug) do nothing;
insert into public.categories (slug,name,tagline,description,image,subcategories,sort_order) values ('sports-wear','Sports Wear','Train in comfort','Shorts, track pants and training tees for the ground, the gym and the road.','/categories/sports-wear.jpg','[{"slug": "shorts", "name": "Shorts"}, {"slug": "track-pants", "name": "Track Pants"}, {"slug": "tees", "name": "Tees"}]'::jsonb,1) on conflict (slug) do nothing;
insert into public.categories (slug,name,tagline,description,image,subcategories,sort_order) values ('t-shirts','T-Shirts','Prints that get noticed','Bold graphic prints, relaxed oversized fits and clean plain basics.','/categories/t-shirts.jpg','[{"slug": "graphic", "name": "Graphic"}, {"slug": "oversized", "name": "Oversized"}, {"slug": "plain", "name": "Plain"}]'::jsonb,2) on conflict (slug) do nothing;
insert into public.categories (slug,name,tagline,description,image,subcategories,sort_order) values ('shirts','Shirts','From work to weekend','Formal, casual and checked shirts in a wide range of colours.','/categories/shirts.jpg','[{"slug": "formal", "name": "Formal"}, {"slug": "casual", "name": "Casual"}, {"slug": "checks", "name": "Checks"}]'::jsonb,3) on conflict (slug) do nothing;
insert into public.categories (slug,name,tagline,description,image,subcategories,sort_order) values ('accessories','Accessories','Finish the look','Caps, socks and small extras to go with your kit.','/categories/accessories.jpg','[{"slug": "caps", "name": "Caps"}, {"slug": "socks", "name": "Socks"}]'::jsonb,4) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('striker-football-jersey','Striker Football Jersey','jerseys','football',array['/products/jerseys/striker-football-jersey-1.jpg','/products/jerseys/striker-football-jersey-2.jpg']::text[],'[{"name": "Red", "hex": "#d4281f"}, {"name": "Royal Blue", "hex": "#1d4ed8"}]'::jsonb,array['S','M','L','XL','XXL']::text[],250,450,'Bestseller',true,true,'A lightweight football jersey with a V-neck and contrast trims. Breathable fabric for match days and practice.',0) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('matchday-football-jersey','Matchday Football Jersey','jerseys','football',array['/products/jerseys/matchday-football-jersey-1.jpg','/products/jerseys/matchday-football-jersey-2.jpg']::text[],'[{"name": "Black", "hex": "#111111"}, {"name": "Teal", "hex": "#0f766e"}]'::jsonb,array['S','M','L','XL','XXL']::text[],300,500,'New',true,true,'A clean, dark football jersey made for long matches. Soft, quick-drying fabric.',1) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('classic-cricket-jersey','Classic Cricket Jersey','jerseys','cricket',array['/products/jerseys/classic-cricket-jersey-1.jpg','/products/jerseys/classic-cricket-jersey-2.jpg']::text[],'[{"name": "Navy", "hex": "#12306b"}, {"name": "White", "hex": "#f2f2f2"}]'::jsonb,array['S','M','L','XL','XXL']::text[],250,450,null,false,true,'A comfortable cricket jersey for club games and weekend matches.',2) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('pro-cricket-jersey','Pro Cricket Jersey','jerseys','cricket',array['/products/jerseys/pro-cricket-jersey-1.jpg','/products/jerseys/pro-cricket-jersey-2.jpg']::text[],'[{"name": "Sky Blue", "hex": "#38bdf8"}, {"name": "Amber", "hex": "#f59e0b"}]'::jsonb,array['S','M','L','XL','XXL']::text[],300,550,'New',false,true,'A striped cricket jersey with a modern cut and breathable fabric.',3) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('custom-team-jersey-set','Custom Team Jersey Set','jerseys','custom-team',array['/products/jerseys/custom-team-jersey-set-1.jpg','/products/jerseys/custom-team-jersey-set-2.jpg']::text[],'[{"name": "Orange", "hex": "#ff4a1c"}, {"name": "Charcoal", "hex": "#1f2937"}]'::jsonb,array['S','M','L','XL','XXL']::text[],250,500,'Bestseller',true,true,'Matching jerseys for your team, club, school or tournament. Message us with your design, names and numbers.',4) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('stripe-training-shorts','Stripe Training Shorts','sports-wear','shorts',array['/products/sports-wear/stripe-training-shorts-1.jpg','/products/sports-wear/stripe-training-shorts-2.jpg']::text[],'[{"name": "Navy", "hex": "#0b1f4d"}, {"name": "Forest Green", "hex": "#14532d"}, {"name": "Black", "hex": "#111111"}, {"name": "Teal", "hex": "#0e7490"}]'::jsonb,array['S','M','L','XL','XXL']::text[],150,300,'Bestseller',true,true,'Everyday training shorts with side stripes, an elastic waist and a light, stretchy feel.',5) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('dry-fit-running-shorts','Dry-Fit Running Shorts','sports-wear','shorts',array['/products/sports-wear/dry-fit-running-shorts-1.jpg','/products/sports-wear/dry-fit-running-shorts-2.jpg']::text[],'[{"name": "Black", "hex": "#111111"}, {"name": "Teal", "hex": "#0e7490"}]'::jsonb,array['S','M','L','XL','XXL']::text[],200,350,'New',false,true,'Quick-dry running shorts that stay light and comfortable on long runs.',6) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('slim-fit-track-pants','Slim Fit Track Pants','sports-wear','track-pants',array['/products/sports-wear/slim-fit-track-pants-1.jpg','/products/sports-wear/slim-fit-track-pants-2.jpg']::text[],'[{"name": "Charcoal", "hex": "#1f2937"}, {"name": "Black", "hex": "#111111"}]'::jsonb,array['S','M','L','XL','XXL']::text[],300,550,null,false,true,'Slim fit track pants with side piping and a drawstring waist. Good for the gym and daily wear.',7) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('performance-training-tee','Performance Training Tee','sports-wear','tees',array['/products/sports-wear/performance-training-tee-1.jpg','/products/sports-wear/performance-training-tee-2.jpg']::text[],'[{"name": "Blue", "hex": "#2563eb"}, {"name": "Black", "hex": "#111111"}]'::jsonb,array['S','M','L','XL','XXL']::text[],200,400,'New',false,true,'A breathable training tee that moves with you.',8) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('abstract-eye-oversized-tee','Abstract Eye Oversized Tee','t-shirts','oversized',array['/products/t-shirts/abstract-eye-oversized-tee-1.jpg','/products/t-shirts/abstract-eye-oversized-tee-2.jpg']::text[],'[{"name": "Yellow", "hex": "#f6c90e"}, {"name": "Charcoal", "hex": "#2b2b2b"}]'::jsonb,array['M','L','XL','XXL']::text[],300,550,'Bestseller',true,true,'A relaxed oversized tee with a bold, colourful back print. Soft cotton with a drop shoulder.',9) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('burst-print-graphic-tee','Burst Print Graphic Tee','t-shirts','graphic',array['/products/t-shirts/burst-print-graphic-tee-1.jpg','/products/t-shirts/burst-print-graphic-tee-2.jpg']::text[],'[{"name": "Maroon", "hex": "#7a1020"}, {"name": "Royal Blue", "hex": "#1e3a8a"}]'::jsonb,array['M','L','XL','XXL']::text[],250,450,'New',true,true,'A graphic tee with a vivid print on the back. Comfortable cotton for everyday wear.',10) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('butterfly-graphic-tee','Butterfly Graphic Tee','t-shirts','graphic',array['/products/t-shirts/butterfly-graphic-tee-1.jpg','/products/t-shirts/butterfly-graphic-tee-2.jpg']::text[],'[{"name": "Sky Blue", "hex": "#8ecff0"}, {"name": "Light Grey", "hex": "#e5e5e5"}]'::jsonb,array['M','L','XL','XXL']::text[],250,450,null,false,true,'A light, easy tee with a colourful butterfly print.',11) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('plain-cotton-tee','Plain Cotton Tee','t-shirts','plain',array['/products/t-shirts/plain-cotton-tee-1.jpg','/products/t-shirts/plain-cotton-tee-2.jpg']::text[],'[{"name": "Off White", "hex": "#e8e4da"}, {"name": "Black", "hex": "#111111"}]'::jsonb,array['S','M','L','XL','XXL']::text[],150,300,null,false,true,'A simple cotton tee in solid colours. Layers well and goes with everything.',12) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('linen-blend-casual-shirt','Linen Blend Casual Shirt','shirts','casual',array['/products/shirts/linen-blend-casual-shirt-1.jpg','/products/shirts/linen-blend-casual-shirt-2.jpg']::text[],'[{"name": "Dusty Pink", "hex": "#d9a7a7"}, {"name": "Sky", "hex": "#9ec5d8"}]'::jsonb,array['S','M','L','XL','XXL']::text[],450,800,'New',true,true,'A soft linen-blend shirt with a relaxed drape. Light and cool for Salem weather.',13) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('formal-full-sleeve-shirt','Formal Full-Sleeve Shirt','shirts','formal',array['/products/shirts/formal-full-sleeve-shirt-1.jpg','/products/shirts/formal-full-sleeve-shirt-2.jpg']::text[],'[{"name": "White", "hex": "#f4f4f4"}, {"name": "Navy", "hex": "#1c2b4a"}]'::jsonb,array['S','M','L','XL','XXL']::text[],500,900,null,false,true,'A crisp full-sleeve formal shirt for work and occasions.',14) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('classic-check-shirt','Classic Check Shirt','shirts','checks',array['/products/shirts/classic-check-shirt-1.jpg','/products/shirts/classic-check-shirt-2.jpg']::text[],'[{"name": "Blue Check", "hex": "#4b6aa8"}, {"name": "Red Check", "hex": "#8a2f2f"}]'::jsonb,array['S','M','L','XL','XXL']::text[],400,750,'Bestseller',true,true,'A classic check shirt that works open over a tee or buttoned up.',15) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('striped-casual-shirt','Striped Casual Shirt','shirts','casual',array['/products/shirts/striped-casual-shirt-1.jpg','/products/shirts/striped-casual-shirt-2.jpg']::text[],'[{"name": "Blue Stripe", "hex": "#2f4f8f"}, {"name": "White Stripe", "hex": "#f1f1f1"}]'::jsonb,array['S','M','L','XL','XXL']::text[],400,750,null,false,true,'A vertical-stripe casual shirt with a clean, sharp look.',16) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('sports-cap','Sports Cap','accessories','caps',array['/products/accessories/sports-cap-1.jpg','/products/accessories/sports-cap-2.jpg']::text[],'[{"name": "Black", "hex": "#111111"}, {"name": "Orange", "hex": "#ff4a1c"}]'::jsonb,array['Free Size']::text[],100,250,'Limited',false,true,'An adjustable sports cap with a curved brim.',17) on conflict (slug) do nothing;
insert into public.products (slug,name,category,subcategory,images,colours,sizes,price_min,price_max,badge,featured,is_active,description,sort_order) values ('sports-socks-pack','Sports Socks Pack','accessories','socks',array['/products/accessories/sports-socks-pack-1.jpg','/products/accessories/sports-socks-pack-2.jpg']::text[],'[{"name": "White", "hex": "#f2f2f2"}, {"name": "Black", "hex": "#111111"}]'::jsonb,array['Free Size']::text[],80,200,null,false,true,'Cushioned sports socks. Ask us about pack options.',18) on conflict (slug) do nothing;
insert into public.faqs (question,answer,sort_order) select 'How do I place an order?','Pick a product, choose your size and colour, and tap Enquire on WhatsApp. A message with your choices is written for you. We reply with availability and the exact price.',0 where not exists (select 1 from public.faqs where question='How do I place an order?');
insert into public.faqs (question,answer,sort_order) select 'Why does each product show a price range?','The range is a guide. The final price depends on the design, fabric and size, and we confirm it with you on WhatsApp before you decide.',1 where not exists (select 1 from public.faqs where question='Why does each product show a price range?');
insert into public.faqs (question,answer,sort_order) select 'Can I see the products in person before buying?','Yes. Everything on the website is available in our Salem branches. Visit any branch to see, touch and try the products.',2 where not exists (select 1 from public.faqs where question='Can I see the products in person before buying?');
insert into public.faqs (question,answer,sort_order) select 'Do you make custom jerseys for teams?','Yes. Send us your design idea, team name, names and numbers on WhatsApp and we will share the options, price and timing. See the Team Orders page for how it works.',3 where not exists (select 1 from public.faqs where question='Do you make custom jerseys for teams?');
insert into public.faqs (question,answer,sort_order) select 'Which sizes are available?','Most products come in S to XXL. The sizes for each product are shown on its page. If you do not see your size, ask us on WhatsApp.',4 where not exists (select 1 from public.faqs where question='Which sizes are available?');
insert into public.faqs (question,answer,sort_order) select 'How can I contact you?','The fastest way is WhatsApp. You can also call us, use the contact form, or visit any of our branches in Salem.',5 where not exists (select 1 from public.faqs where question='How can I contact you?');

-- =====================================================================
-- LAST STEP: make yourself the admin.
-- 1) Supabase dashboard > Authentication > Users > Add user > Create new user
--    (type your email and a strong password, tick "Auto Confirm User").
-- 2) Replace the email below with that email, then run only this block.
-- =====================================================================
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'you@example.com'
-- on conflict do nothing;
