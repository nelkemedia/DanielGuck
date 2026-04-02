import getDb from '../db/database';

export interface ExternalSpeciesResult {
  external_id: string;
  common_name: string;
  scientific_name: string | null;
  description: string | null;
  watering_frequency_days: number | null;
  fertilization_frequency_days: number | null;
  sunlight: string | null;
  image_url: string | null;
  source: 'perenual';
}

const searchCache = new Map<string, { results: ExternalSpeciesResult[]; timestamp: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

function mapWatering(watering: string | null): number | null {
  if (!watering) return null;
  const lower = watering.toLowerCase();
  if (lower.includes('frequent')) return 3;
  if (lower.includes('average')) return 7;
  if (lower.includes('minimum') || lower.includes('none')) return 14;
  return 7;
}

function mapSunlight(sunlight: string[] | null): string | null {
  if (!sunlight || sunlight.length === 0) return null;
  const first = sunlight[0].toLowerCase();
  if (first.includes('full sun')) return 'full_sun';
  if (first.includes('part') || first.includes('partial')) return 'partial';
  if (first.includes('shade') || first.includes('indoor') || first.includes('low')) return 'shade';
  return 'partial';
}

export async function searchPerenual(query: string): Promise<ExternalSpeciesResult[]> {
  const cacheKey = `perenual:${query.toLowerCase()}`;
  const cached = searchCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.results;
  }

  const db = getDb();
  const apiKeyRow = db.prepare("SELECT value FROM app_settings WHERE key = 'perenual_api_key'").get() as { value: string } | undefined;
  const apiKey = apiKeyRow?.value ?? '';

  if (!apiKey) {
    return [];
  }

  const url = `https://perenual.com/api/species-list?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(query)}&page=1`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Perenual API error: ${response.status}`);
  }

  const data = await response.json() as {
    data: Array<{
      id: number;
      common_name: string;
      scientific_name: string[];
      watering: string | null;
      sunlight: string[] | null;
      default_image?: { medium_url?: string } | null;
    }>;
  };

  const results: ExternalSpeciesResult[] = (data.data ?? []).slice(0, 10).map((item) => ({
    external_id: String(item.id),
    common_name: item.common_name,
    scientific_name: item.scientific_name?.[0] ?? null,
    description: null,
    watering_frequency_days: mapWatering(item.watering),
    fertilization_frequency_days: 14,
    sunlight: mapSunlight(item.sunlight),
    image_url: item.default_image?.medium_url ?? null,
    source: 'perenual' as const,
  }));

  searchCache.set(cacheKey, { results, timestamp: Date.now() });
  return results;
}
