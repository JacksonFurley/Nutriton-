export interface FoodSearchResult {
  externalId: string;
  source: string;
  name: string;
  brand: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatsPer100g: number;
}

// Open Food Facts search
async function searchOpenFoodFacts(query: string): Promise<FoodSearchResult[]> {
  const encoded = encodeURIComponent(query);
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encoded}&search_simple=1&action=process&json=1&page_size=25&fields=code,product_name,brands,nutriments`;

  const res = await fetch(url);
  if (!res.ok) return [];

  const data = await res.json();
  if (!data.products) return [];

  return data.products
    .filter((p: any) => p.product_name && p.nutriments)
    .map((p: any) => ({
      externalId: p.code || '',
      source: 'openfoodfacts',
      name: p.product_name || 'Unknown',
      brand: p.brands || '',
      caloriesPer100g: Math.round(p.nutriments?.['energy-kcal_100g'] ?? p.nutriments?.['energy_100g'] ?? 0),
      proteinPer100g: Math.round((p.nutriments?.proteins_100g ?? 0) * 10) / 10,
      carbsPer100g: Math.round((p.nutriments?.carbohydrates_100g ?? 0) * 10) / 10,
      fatsPer100g: Math.round((p.nutriments?.fat_100g ?? 0) * 10) / 10,
    }))
    .filter((f: FoodSearchResult) => f.caloriesPer100g > 0 || f.proteinPer100g > 0);
}

// Abstraction: swap provider here
export async function searchFoods(query: string): Promise<FoodSearchResult[]> {
  // To swap to USDA, replace this with searchUSDA(query)
  return searchOpenFoodFacts(query);
}

// USDA placeholder for future swap
// async function searchUSDA(query: string): Promise<FoodSearchResult[]> {
//   const apiKey = process.env.NEXT_PUBLIC_USDA_API_KEY;
//   const url = `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&api_key=${apiKey}&pageSize=25`;
//   const res = await fetch(url);
//   const data = await res.json();
//   return data.foods.map(...);
// }
