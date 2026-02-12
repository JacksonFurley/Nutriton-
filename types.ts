export interface Profile {
  id: string;
  full_name: string | null;
  sex: 'male' | 'female' | null;
  dob: string | null;
  age_manual: number | null;
  height_cm: number | null;
  weight_kg: number | null;
  activity_multiplier: number | null;
  goal: 'bulk' | 'maintenance' | 'cut' | null;
  adjustment_percent: number | null;
  tdee: number | null;
  target_calories: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fats_g: number | null;
  updated_at: string;
}

export interface Food {
  id: string;
  source: string;
  external_id: string;
  name: string;
  brand: string | null;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fats_per_100g: number;
  created_by?: string;
  created_at: string;
}

export interface Recipe {
  id: string;
  user_id: string;
  name: string;
  servings: number;
  created_at: string;
}

export interface RecipeItem {
  id: string;
  recipe_id: string;
  food_id: string;
  grams: number;
  created_at: string;
  food?: Food;
}

export interface MealPlan {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export interface MealPlanItem {
  id: string;
  meal_plan_id: string;
  day_index: number;
  meal_index: number;
  item_type: 'food' | 'recipe';
  food_id: string | null;
  recipe_id: string | null;
  grams: number | null;
  servings: number | null;
  created_at: string;
  food?: Food;
  recipe?: Recipe & { recipe_items?: (RecipeItem & { food: Food })[] };
}

export interface DailyLogEntry {
  id: string;
  user_id: string;
  log_date: string;
  item_type: 'food' | 'recipe';
  food_id: string | null;
  recipe_id: string | null;
  grams: number | null;
  servings: number | null;
  meal_label: string;
  created_at: string;
  food?: Food;
  recipe?: Recipe & { recipe_items?: (RecipeItem & { food: Food })[] };
}
