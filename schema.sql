-- ============================================================
-- Macro Blueprint: Supabase Database Setup
-- Run this entire script in the Supabase SQL Editor
-- ============================================================

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  sex text check (sex in ('male', 'female')),
  dob date,
  age_manual int,
  height_cm int,
  weight_kg numeric,
  activity_multiplier numeric,
  goal text check (goal in ('bulk', 'maintenance', 'cut')),
  adjustment_percent int default 0,
  tdee numeric,
  target_calories int,
  protein_g int,
  carbs_g int,
  fats_g int,
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id)
  values (new.id);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 2. FOODS (shared table)
create table if not exists public.foods (
  id uuid primary key default gen_random_uuid(),
  source text default 'openfoodfacts',
  external_id text unique,
  name text not null,
  brand text,
  calories_per_100g numeric default 0,
  protein_per_100g numeric default 0,
  carbs_per_100g numeric default 0,
  fats_per_100g numeric default 0,
  created_by uuid references auth.users,
  created_at timestamptz default now()
);

alter table public.foods enable row level security;

create policy "Authenticated users can read foods"
  on public.foods for select
  to authenticated
  using (true);

create policy "Authenticated users can insert foods"
  on public.foods for insert
  to authenticated
  with check (true);


-- 3. RECIPES
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  servings int default 1,
  created_at timestamptz default now()
);

alter table public.recipes enable row level security;

create policy "Users can view own recipes"
  on public.recipes for select
  using (auth.uid() = user_id);

create policy "Users can insert own recipes"
  on public.recipes for insert
  with check (auth.uid() = user_id);

create policy "Users can update own recipes"
  on public.recipes for update
  using (auth.uid() = user_id);

create policy "Users can delete own recipes"
  on public.recipes for delete
  using (auth.uid() = user_id);


-- 4. RECIPE ITEMS
create table if not exists public.recipe_items (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid references public.recipes on delete cascade not null,
  food_id uuid references public.foods not null,
  grams numeric not null,
  created_at timestamptz default now()
);

alter table public.recipe_items enable row level security;

create policy "Users can view own recipe items"
  on public.recipe_items for select
  using (
    exists (
      select 1 from public.recipes
      where recipes.id = recipe_items.recipe_id
      and recipes.user_id = auth.uid()
    )
  );

create policy "Users can insert own recipe items"
  on public.recipe_items for insert
  with check (
    exists (
      select 1 from public.recipes
      where recipes.id = recipe_items.recipe_id
      and recipes.user_id = auth.uid()
    )
  );

create policy "Users can delete own recipe items"
  on public.recipe_items for delete
  using (
    exists (
      select 1 from public.recipes
      where recipes.id = recipe_items.recipe_id
      and recipes.user_id = auth.uid()
    )
  );


-- 5. MEAL PLANS
create table if not exists public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  created_at timestamptz default now()
);

alter table public.meal_plans enable row level security;

create policy "Users can view own meal plans"
  on public.meal_plans for select
  using (auth.uid() = user_id);

create policy "Users can insert own meal plans"
  on public.meal_plans for insert
  with check (auth.uid() = user_id);

create policy "Users can update own meal plans"
  on public.meal_plans for update
  using (auth.uid() = user_id);

create policy "Users can delete own meal plans"
  on public.meal_plans for delete
  using (auth.uid() = user_id);


-- 6. MEAL PLAN ITEMS
create table if not exists public.meal_plan_items (
  id uuid primary key default gen_random_uuid(),
  meal_plan_id uuid references public.meal_plans on delete cascade not null,
  day_index int not null check (day_index between 0 and 6),
  meal_index int not null check (meal_index between 1 and 6),
  item_type text not null check (item_type in ('food', 'recipe')),
  food_id uuid references public.foods,
  recipe_id uuid references public.recipes,
  grams numeric,
  servings numeric,
  created_at timestamptz default now()
);

alter table public.meal_plan_items enable row level security;

create policy "Users can view own meal plan items"
  on public.meal_plan_items for select
  using (
    exists (
      select 1 from public.meal_plans
      where meal_plans.id = meal_plan_items.meal_plan_id
      and meal_plans.user_id = auth.uid()
    )
  );

create policy "Users can insert own meal plan items"
  on public.meal_plan_items for insert
  with check (
    exists (
      select 1 from public.meal_plans
      where meal_plans.id = meal_plan_items.meal_plan_id
      and meal_plans.user_id = auth.uid()
    )
  );

create policy "Users can update own meal plan items"
  on public.meal_plan_items for update
  using (
    exists (
      select 1 from public.meal_plans
      where meal_plans.id = meal_plan_items.meal_plan_id
      and meal_plans.user_id = auth.uid()
    )
  );

create policy "Users can delete own meal plan items"
  on public.meal_plan_items for delete
  using (
    exists (
      select 1 from public.meal_plans
      where meal_plans.id = meal_plan_items.meal_plan_id
      and meal_plans.user_id = auth.uid()
    )
  );


-- 7. DAILY LOG (optional today page)
create table if not exists public.daily_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  log_date date not null default current_date,
  item_type text not null check (item_type in ('food', 'recipe')),
  food_id uuid references public.foods,
  recipe_id uuid references public.recipes,
  grams numeric,
  servings numeric,
  meal_label text default 'Snack',
  created_at timestamptz default now()
);

alter table public.daily_log enable row level security;

create policy "Users can view own daily log"
  on public.daily_log for select
  using (auth.uid() = user_id);

create policy "Users can insert own daily log"
  on public.daily_log for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own daily log"
  on public.daily_log for delete
  using (auth.uid() = user_id);
