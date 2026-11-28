export const GOOGLE_MAPS_API_KEY = String(import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '');

export const DEFAULT_MAP_CENTER = { lat: 20.5937, lng: 78.9629 };

export type MapCoordinates = {
  lat: number;
  lng: number;
};

export type MapPlace = {
  latitude: string;
  longitude: string;
  formattedAddress: string;
  streetAddress: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
};

type AddressComponent = {
  long_name: string;
  short_name: string;
  types: string[];
};

export type MapInstance = {
  setCenter: (coords: MapCoordinates) => void;
  panTo: (coords: MapCoordinates) => void;
  setZoom: (zoom: number) => void;
  addListener: (event: string, handler: (event: { latLng?: { lat: () => number; lng: () => number } }) => void) => unknown;
};

export type MarkerInstance = {
  setPosition: (coords: MapCoordinates) => void;
  getPosition: () => { lat: () => number; lng: () => number } | null;
  addListener: (event: string, handler: () => void) => unknown;
  setMap: (map: MapInstance | null) => void;
};

export type AutocompleteInstance = {
  addListener: (event: string, handler: () => void) => { remove?: () => void } | unknown;
  getPlace: () => {
    name?: string;
    formatted_address?: string;
    address_components?: AddressComponent[];
    geometry?: { location?: { lat: () => number; lng: () => number } };
  };
};

export type PlacePrediction = {
  description: string;
  place_id: string;
  structured_formatting?: {
    main_text?: string;
    secondary_text?: string;
  };
};

export type AutocompleteServiceInstance = {
  getPlacePredictions: (
    request: {
      input: string;
      types?: string[];
      componentRestrictions?: { country: string | string[] };
    },
    callback: (predictions: PlacePrediction[] | null, status: string) => void
  ) => void;
};

export type PlacesServiceInstance = {
  getDetails: (
    request: { placeId: string; fields: string[] },
    callback: (
      place: {
        name?: string;
        formatted_address?: string;
        address_components?: AddressComponent[];
        geometry?: { location?: { lat: () => number; lng: () => number } };
      } | null,
      status: string
    ) => void
  ) => void;
};

export type GeocoderInstance = {
  geocode: (
    request: { location?: MapCoordinates; address?: string },
    callback: (results: Array<{ formatted_address?: string; address_components?: AddressComponent[]; geometry?: { location?: { lat: () => number; lng: () => number } } }> | null, status: string) => void
  ) => void;
};

type GoogleMapsApi = {
  maps: {
    Map: new (element: HTMLElement, options: Record<string, unknown>) => MapInstance;
    Marker: new (options: Record<string, unknown>) => MarkerInstance;
    Geocoder: new () => GeocoderInstance;
    Animation?: { DROP: unknown };
    places?: {
      Autocomplete: new (input: HTMLInputElement, options?: Record<string, unknown>) => AutocompleteInstance;
      AutocompleteService: new () => AutocompleteServiceInstance;
      PlacesService: new (attrContainer: HTMLDivElement) => PlacesServiceInstance;
    };
  };
};

const readGoogleMaps = (): GoogleMapsApi | undefined => {
  const googleApi = (window as unknown as { google?: GoogleMapsApi }).google;
  return googleApi?.maps ? googleApi : undefined;
};

let loader: Promise<GoogleMapsApi> | null = null;

export const hasGoogleMapsKey = () => Boolean(GOOGLE_MAPS_API_KEY);

export const parseCoordinate = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const numeric = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(numeric) ? numeric : null;
};

const componentName = (parts: AddressComponent[] | undefined, type: string, short = false) => {
  const match = parts?.find((part) => part.types.includes(type));
  if (!match) return '';
  return short ? match.short_name : match.long_name;
};

export const toMapPlace = (
  lat: number,
  lng: number,
  formattedAddress = '',
  parts: AddressComponent[] = []
): MapPlace => {
  const streetNumber = componentName(parts, 'street_number');
  const route = componentName(parts, 'route');
  const streetAddress = [streetNumber, route].filter(Boolean).join(' ') || formattedAddress;
  return {
    latitude: lat.toFixed(6),
    longitude: lng.toFixed(6),
    formattedAddress: formattedAddress || streetAddress,
    streetAddress,
    locality:
      componentName(parts, 'sublocality_level_1') ||
      componentName(parts, 'sublocality') ||
      componentName(parts, 'neighborhood'),
    city: componentName(parts, 'locality') || componentName(parts, 'administrative_area_level_2'),
    state: componentName(parts, 'administrative_area_level_1'),
    pincode: componentName(parts, 'postal_code'),
    country: componentName(parts, 'country')
  };
};

export const loadGoogleMaps = () => {
  const googleApi = readGoogleMaps();
  if (googleApi) return Promise.resolve(googleApi);
  if (!GOOGLE_MAPS_API_KEY) {
    return Promise.reject(new Error('Set VITE_GOOGLE_MAPS_API_KEY to enable the map picker.'));
  }
  if (loader) return loader;

  loader = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-google-maps="true"]');
    if (existing) {
      existing.addEventListener('load', () => {
        const loaded = readGoogleMaps();
        if (loaded) resolve(loaded);
        else reject(new Error('Google Maps did not initialize.'));
      });
      existing.addEventListener('error', () => reject(new Error('Could not load Google Maps.')));
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(GOOGLE_MAPS_API_KEY)}&libraries=places`;
    script.async = true;
    script.dataset.googleMaps = 'true';
    script.onload = () => {
      const loaded = readGoogleMaps();
      if (loaded) resolve(loaded);
      else reject(new Error('Google Maps did not initialize.'));
    };
    script.onerror = () => {
      loader = null;
      reject(new Error('Could not load Google Maps.'));
    };
    document.head.appendChild(script);
  });

  return loader;
};
