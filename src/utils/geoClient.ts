import {
  resolveNearestNepalHub,
  NEPAL_DELIVERY_HUBS,
  type GeoDeliveryLocation,
} from './commerce';

export async function detectBrowserGeolocation(
  fallbackCity = 'Kathmandu'
): Promise<{
  location: GeoDeliveryLocation;
  statusMessage: string;
  usedFallback: boolean;
}> {
  const findHubPreset = (cityName: string) =>
    NEPAL_DELIVERY_HUBS.find(
      (h) => h.city.toLowerCase() === cityName.toLowerCase()
    ) || NEPAL_DELIVERY_HUBS[0];

  if (typeof window === 'undefined' || !('geolocation' in navigator)) {
    const preset = findHubPreset(fallbackCity);
    const loc = resolveNearestNepalHub(preset.lat, preset.lng, 'preset');
    return {
      location: loc,
      statusMessage: `Location pinned to ${loc.city} (${loc.eta}). You can switch hubs anytime.`,
      usedFallback: true,
    };
  }

  return new Promise((resolve) => {
    let settled = false;
    const safetyTimer = setTimeout(() => {
      if (settled) return;
      settled = true;
      const preset = findHubPreset(fallbackCity);
      const loc = resolveNearestNepalHub(preset.lat, preset.lng, 'preset');
      resolve({
        location: loc,
        statusMessage: `GPS timed out — pinned to ${loc.city} Hub (${loc.formattedCoords}).`,
        usedFallback: true,
      });
    }, 5500);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (settled) return;
        settled = true;
        clearTimeout(safetyTimer);

        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let reverseAddress: string | undefined;

        try {
          const controller = new AbortController();
          const fetchTimer = setTimeout(() => controller.abort(), 2200);
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=en`,
            { signal: controller.signal }
          );
          clearTimeout(fetchTimer);
          if (res.ok) {
            const data = await res.json();
            const addr = data?.address || {};
            const parts = [
              addr.road || addr.neighbourhood || addr.suburb,
              addr.city || addr.town || addr.municipality || addr.county,
            ].filter(Boolean);
            if (parts.length > 0) {
              reverseAddress = `${parts.join(', ')} (GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)})`;
            }
          }
        } catch {
          // Ignore reverse geocoding network errors and use hub landmark
        }

        const location = resolveNearestNepalHub(lat, lng, 'gps', reverseAddress);
        resolve({
          location,
          statusMessage: `Live GPS location pinned: ${location.city} (${location.formattedCoords}) · ${location.eta}`,
          usedFallback: false,
        });
      },
      () => {
        if (settled) return;
        settled = true;
        clearTimeout(safetyTimer);
        const preset = findHubPreset(fallbackCity);
        const loc = resolveNearestNepalHub(preset.lat, preset.lng, 'preset');
        resolve({
          location: loc,
          statusMessage: `Browser GPS permission unavailable — pinned to ${loc.city} (${loc.formattedCoords}). Select any city hub below.`,
          usedFallback: true,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 4500,
        maximumAge: 60000,
      }
    );
  });
}

export function selectPresetNepalHub(cityName: string): GeoDeliveryLocation {
  const hub =
    NEPAL_DELIVERY_HUBS.find(
      (h) => h.city.toLowerCase() === cityName.toLowerCase()
    ) || NEPAL_DELIVERY_HUBS[0];
  return resolveNearestNepalHub(hub.lat, hub.lng, 'preset');
}
