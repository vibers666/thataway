import type { Coordinates } from './geo';
import type { Destination } from './geocoding';

/**
 * Photon (https://github.com/komoot/photon) is an OpenStreetMap geocoder built for
 * search-as-you-type. Nominatim's public server forbids autocomplete, so suggestions
 * come from Photon instead.
 *
 * The public demo server is only meant for occasional use and has no availability
 * guarantee. Before publishing the app, point this at a self-hosted Photon instance
 * (or another provider) by changing this URL.
 */
export const PHOTON_BASE_URL = 'https://photon.komoot.io';

const USER_AGENT = 'Thataway/1.0 (Expo app)';

/**
 * Location bias tuning (see Photon's API docs). The defaults (zoom 12, scale 0.4) let
 * well-known places elsewhere in the country outrank a small local place with the same
 * name. A tighter radius and a lower weight for prominence keep nearby places on top.
 */
const BIAS_ZOOM = '14';
const BIAS_PROMINENCE_SCALE = '0.1';


export type PlaceSuggestion = Destination & {
  id: string;
  title: string;
  subtitle: string;
};

export type PlaceSearchOptions = {
  /** ISO 3166-1 alpha-2 code; results outside this country are dropped. */
  countryCode?: string | null;
  /** Results closer to this point are ranked higher. */
  near?: Coordinates | null;
  limit?: number;
};

type PhotonProperties = {
  osm_type?: string;
  osm_id?: number;
  name?: string;
  housenumber?: string;
  street?: string;
  district?: string;
  city?: string;
  state?: string;
  country?: string;
  countrycode?: string;
};

type PhotonFeature = {
  geometry?: { type?: string; coordinates?: [number, number] };
  properties?: PhotonProperties;
};

type PhotonResponse = {
  features?: PhotonFeature[];
};

export function buildPlaceSearchUrl(query: string, options: PlaceSearchOptions = {}): string {
  const params = new URLSearchParams({ q: query.trim(), limit: String(options.limit ?? 10) });
  if (options.countryCode) params.append('countrycode', options.countryCode.toUpperCase());
  if (options.near) {
    params.append('lat', options.near.latitude.toFixed(5));
    params.append('lon', options.near.longitude.toFixed(5));
    params.append('zoom', BIAS_ZOOM);
    params.append('location_bias_scale', BIAS_PROMINENCE_SCALE);
  }
  return `${PHOTON_BASE_URL}/api?${params.toString()}`;
}

function describe(properties: PhotonProperties): { title: string; subtitle: string } {
  const street = [properties.street, properties.housenumber].filter(Boolean).join(', ');
  const title = properties.name ?? (street || properties.city || properties.state || 'Unnamed place');
  const subtitleParts = [
    properties.name ? street : null,
    properties.district,
    properties.city !== title ? properties.city : null,
    properties.state !== title ? properties.state : null,
  ];
  const subtitle = [...new Set(subtitleParts.filter((part): part is string => Boolean(part)))].join(' · ');
  return { title, subtitle };
}

/**
 * Converts a Photon GeoJSON response into suggestions. The country filter is also
 * applied here, so results stay clean even if the server ignores `countrycode`.
 */
export function parsePlaceSearchResponse(
  query: string,
  response: PhotonResponse,
  countryCode?: string | null,
): PlaceSuggestion[] {
  const wantedCountry = countryCode?.toUpperCase();
  const suggestions: PlaceSuggestion[] = [];
  const seen = new Set<string>();

  for (const feature of response.features ?? []) {
    const coordinates = feature.geometry?.coordinates;
    const properties = feature.properties ?? {};
    if (!coordinates || coordinates.length < 2) continue;
    if (wantedCountry && properties.countrycode?.toUpperCase() !== wantedCountry) continue;

    const [longitude, latitude] = coordinates;
    const { title, subtitle } = describe(properties);
    const id = properties.osm_id ? `${properties.osm_type ?? ''}${properties.osm_id}` : `${latitude},${longitude}`;
    const dedupeKey = `${title}|${subtitle}`;
    if (seen.has(id) || seen.has(dedupeKey)) continue;
    seen.add(id);
    seen.add(dedupeKey);

    suggestions.push({
      id,
      title,
      subtitle,
      latitude,
      longitude,
      query: query.trim(),
      label: subtitle ? `${title} · ${subtitle}` : title,
    });
  }

  return suggestions;
}

export async function searchPlaces(
  query: string,
  options: PlaceSearchOptions = {},
  signal?: AbortSignal,
): Promise<PlaceSuggestion[]> {
  const response = await fetch(buildPlaceSearchUrl(query, options), {
    headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
    signal,
  });
  if (!response.ok) {
    throw new Error(`Place search failed with HTTP ${response.status}`);
  }
  return parsePlaceSearchResponse(query, (await response.json()) as PhotonResponse, options.countryCode);
}
