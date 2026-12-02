export interface GeoPoint {
  latitude: string;
  longitude: string;
}

export const LOCATION_AUTO = 'Auto-captured Location';
export const LOCATION_MANUAL = 'Manual Location Pin';

export function readCurrentLocation(): Promise<GeoPoint> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('This device cannot share its location.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: String(position.coords.latitude),
          longitude: String(position.coords.longitude)
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          reject(new Error('Allow location access. A geo tag is required to start the session.'));
          return;
        }
        reject(new Error('Could not read your current location. Try again.'));
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  });
}
