// NHTSA vPIC API — free, no API key required
// https://vpic.nhtsa.dot.gov/api/

const BASE = "https://vpic.nhtsa.dot.gov/api/vehicles";

interface NHTSAResponse<T> {
  Results: T[];
  Count: number;
}

interface MakeResult {
  MakeId: number;
  MakeName: string;
}

interface ModelResult {
  Model_ID: number;
  Model_Name: string;
  Make_ID: number;
  Make_Name: string;
}

export async function getMakesForYear(year: number): Promise<string[]> {
  const res = await fetch(
    `${BASE}/GetMakesForVehicleType/car?format=json`,
    { next: { revalidate: 86400 } } // cache 24h
  );
  if (!res.ok) throw new Error("NHTSA fetch failed");
  const data: NHTSAResponse<MakeResult> = await res.json();
  return data.Results.map((m) => m.MakeName).sort();
}

export async function getModelsForMakeYear(
  make: string,
  year: number
): Promise<string[]> {
  const res = await fetch(
    `${BASE}/GetModelsForMakeYear/make/${encodeURIComponent(make)}/modelyear/${year}?format=json`,
    { next: { revalidate: 86400 } }
  );
  if (!res.ok) throw new Error("NHTSA fetch failed");
  const data: NHTSAResponse<ModelResult> = await res.json();
  return data.Results.map((m) => m.Model_Name).sort();
}

// Static list of popular makes for instant dropdown (avoid cold fetch on page load)
export const POPULAR_MAKES = [
  "Acura", "Audi", "BMW", "Buick", "Cadillac", "Chevrolet", "Chrysler",
  "Dodge", "Ferrari", "Ford", "GMC", "Honda", "Hyundai", "Infiniti",
  "Jeep", "Kia", "Lamborghini", "Land Rover", "Lexus", "Lincoln",
  "Mazda", "Mercedes-Benz", "Mitsubishi", "Nissan", "Pontiac", "Porsche",
  "Ram", "Subaru", "Tesla", "Toyota", "Volkswagen", "Volvo",
];

export const CURRENT_YEAR = new Date().getFullYear();
export const YEARS = Array.from(
  { length: CURRENT_YEAR - 1979 },
  (_, i) => CURRENT_YEAR - i
);
