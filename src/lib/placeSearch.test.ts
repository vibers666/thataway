import { describe, expect, it } from '@jest/globals';

import { buildPlaceSearchUrl, parsePlaceSearchResponse, PHOTON_BASE_URL } from './placeSearch';

describe('buildPlaceSearchUrl', () => {
  it('adds country filter and location bias', () => {
    const url = new URL(
      buildPlaceSearchUrl('  avenida paulista ', {
        countryCode: 'br',
        near: { latitude: -23.561414, longitude: -46.655881 },
        limit: 5,
      }),
    );
    expect(url.origin).toBe(new URL(PHOTON_BASE_URL).origin);
    expect(url.pathname).toBe('/api');
    expect(url.searchParams.get('q')).toBe('avenida paulista');
    expect(url.searchParams.get('countrycode')).toBe('BR');
    expect(url.searchParams.get('lat')).toBe('-23.56141');
    expect(url.searchParams.get('lon')).toBe('-46.65588');
    expect(url.searchParams.get('zoom')).toBe('14');
    expect(url.searchParams.get('location_bias_scale')).toBe('0.1');
    expect(url.searchParams.get('limit')).toBe('5');
  });

  it('omits optional filters when unknown', () => {
    const url = new URL(buildPlaceSearchUrl('paris'));
    expect(url.searchParams.has('countrycode')).toBe(false);
    expect(url.searchParams.has('lat')).toBe(false);
    expect(url.searchParams.has('location_bias_scale')).toBe(false);
  });
});

describe('parsePlaceSearchResponse', () => {
  const response = {
    features: [
      {
        geometry: { type: 'Point', coordinates: [-46.6558, -23.5614] as [number, number] },
        properties: {
          osm_type: 'W',
          osm_id: 1,
          name: 'MASP',
          street: 'Avenida Paulista',
          housenumber: '1578',
          district: 'Bela Vista',
          city: 'São Paulo',
          state: 'São Paulo',
          countrycode: 'BR',
        },
      },
      {
        geometry: { type: 'Point', coordinates: [-54.6, -25.5] as [number, number] },
        properties: { osm_type: 'N', osm_id: 2, name: 'Ciudad del Este', countrycode: 'PY' },
      },
      {
        geometry: { type: 'Point', coordinates: [-46.6558, -23.5614] as [number, number] },
        properties: { osm_type: 'W', osm_id: 1, name: 'MASP', countrycode: 'BR' },
      },
      { properties: { name: 'No geometry', countrycode: 'BR' } },
    ],
  };

  it('keeps only results from the wanted country and drops duplicates', () => {
    const suggestions = parsePlaceSearchResponse('masp', response, 'br');
    expect(suggestions).toHaveLength(1);
    expect(suggestions[0]).toMatchObject({
      id: 'W1',
      title: 'MASP',
      subtitle: 'Avenida Paulista, 1578 · Bela Vista · São Paulo',
      latitude: -23.5614,
      longitude: -46.6558,
      query: 'masp',
    });
  });

  it('keeps every country when no filter is given', () => {
    const suggestions = parsePlaceSearchResponse('x', response, null);
    expect(suggestions.map((s) => s.id)).toEqual(['W1', 'N2']);
  });

  it('uses the street as title when the place has no name', () => {
    const [suggestion] = parsePlaceSearchResponse('rua', {
      features: [
        {
          geometry: { coordinates: [-43.17, -22.9] },
          properties: { street: 'Rua do Ouvidor', housenumber: '50', city: 'Rio de Janeiro', countrycode: 'BR' },
        },
      ],
    });
    expect(suggestion.title).toBe('Rua do Ouvidor, 50');
    expect(suggestion.subtitle).toBe('Rio de Janeiro');
  });
});
