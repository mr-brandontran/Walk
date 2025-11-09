/**
 * Quantize coordinates to ~50m grid
 * This ensures we never store precise GPS coordinates
 */
export function quantize(coord: { lat: number; lng: number }, gridSizeMeters = 50): { latQ: number; lngQ: number } {
  // Approximate: 1 degree latitude ≈ 111,000 meters
  // 1 degree longitude ≈ 111,000 * cos(latitude) meters
  const latDegreesPerMeter = 1 / 111000;
  const lngDegreesPerMeter = 1 / (111000 * Math.cos((coord.lat * Math.PI) / 180));
  
  const gridSizeDegreesLat = gridSizeMeters * latDegreesPerMeter;
  const gridSizeDegreesLng = gridSizeMeters * lngDegreesPerMeter;
  
  const latQ = Math.round(coord.lat / gridSizeDegreesLat) * gridSizeDegreesLat;
  const lngQ = Math.round(coord.lng / gridSizeDegreesLng) * gridSizeDegreesLng;
  
  return { latQ, lngQ };
}

/**
 * Calculate distance between two coordinates in meters (Haversine formula)
 */
export function distance(
  coord1: { lat: number; lng: number },
  coord2: { lat: number; lng: number }
): number {
  const R = 6371000; // Earth radius in meters
  const dLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const dLng = ((coord2.lng - coord1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((coord1.lat * Math.PI) / 180) *
      Math.cos((coord2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Generate geohash for location-based queries
 * Geohash allows efficient spatial queries in Firestore
 * Precision: 7 characters = ~150m accuracy (good for matching)
 */
export function encodeGeohash(lat: number, lng: number, precision = 7): string {
  // Simplified geohash implementation
  // For production, use a library like 'ngeohash' or 'geohash'
  // This is a basic implementation for ~150m precision
  
  const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';
  let bits = 0;
  let bit = 0;
  let geohash = '';
  let even = true;
  
  let latMin = -90.0;
  let latMax = 90.0;
  let lngMin = -180.0;
  let lngMax = 180.0;
  
  while (geohash.length < precision) {
    if (even) {
      const mid = (lngMin + lngMax) / 2;
      if (lng >= mid) {
        bit = (bit << 1) + 1;
        lngMin = mid;
      } else {
        bit = (bit << 1) + 0;
        lngMax = mid;
      }
    } else {
      const mid = (latMin + latMax) / 2;
      if (lat >= mid) {
        bit = (bit << 1) + 1;
        latMin = mid;
      } else {
        bit = (bit << 1) + 0;
        latMax = mid;
      }
    }
    
    even = !even;
    bits++;
    
    if (bits === 5) {
      geohash += BASE32[bit];
      bit = 0;
      bits = 0;
    }
  }
  
  return geohash;
}

/**
 * Get geohash neighbors for querying nearby locations
 * This allows querying adjacent geohash cells
 */
export function getGeohashNeighbors(geohash: string): string[] {
  // For simplicity, return the geohash and its 8 neighbors
  // In production, use a proper geohash library
  return [geohash]; // Simplified - implement full neighbor calculation if needed
}

/**
 * Suggest meet points near destination entrance (heuristic)
 * Returns 2-3 suggested meet points
 */
export function suggestMeetPoints(
  destination: { lat: number; lng: number },
  count = 3
): Array<{ lat: number; lng: number; name: string }> {
  // Simple heuristic: add small offsets for different entrances
  const offset = 0.0005; // ~50 meters
  const points = [
    { lat: destination.lat + offset, lng: destination.lng, name: 'Main Entrance' },
    { lat: destination.lat - offset, lng: destination.lng, name: 'Side Entrance' },
    { lat: destination.lat, lng: destination.lng + offset, name: 'Back Entrance' },
  ];
  
  return points.slice(0, count);
}

