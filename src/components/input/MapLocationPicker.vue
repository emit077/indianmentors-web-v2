<!--
  Shared location picker: search a place, tap the map, or drag the pin.

  The selected coordinates are emitted as latitude/longitude. A `picked` event
  also sends the geocoded address so a form can fill street, city, and pincode.
-->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { mdiCrosshairsGps, mdiMagnify } from '@mdi/js';
import FieldLabel from '@/components/input/FieldLabel.vue';
import {
  DEFAULT_MAP_CENTER,
  hasGoogleMapsKey,
  loadGoogleMaps,
  parseCoordinate,
  toMapPlace,
  type AutocompleteInstance,
  type GeocoderInstance,
  type MapInstance,
  type MapPlace,
  type MarkerInstance
} from '@/utils/googleMaps';

const props = withDefaults(
  defineProps<{
    latitude?: string | number | null;
    longitude?: string | number | null;
    disabled?: boolean;
    label?: string;
    required?: boolean;
  }>(),
  {
    latitude: '',
    longitude: '',
    disabled: false,
    label: 'Choose location',
    required: false
  }
);

const emit = defineEmits<{
  'update:latitude': [value: string];
  'update:longitude': [value: string];
  picked: [place: MapPlace];
}>();

const mapHost = ref<HTMLElement | null>(null);
const searchInput = ref<HTMLInputElement | null>(null);
const searchQuery = ref('');
const loadError = ref('');
const locating = ref(false);
const mapsReady = ref(false);

let map: MapInstance | null = null;
let marker: MarkerInstance | null = null;
let autocomplete: AutocompleteInstance | null = null;
let geocoder: GeocoderInstance | null = null;
let applyingPlace = false;

const currentCoords = computed(() => {
  const lat = parseCoordinate(props.latitude);
  const lng = parseCoordinate(props.longitude);
  if (lat === null || lng === null) return null;
  return { lat, lng };
});

const coordLabel = computed(() => {
  const coords = currentCoords.value;
  if (!coords) return 'No pin yet. Search, tap the map, or drag the marker.';
  return `${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`;
});

const emitPlace = (place: MapPlace) => {
  applyingPlace = true;
  emit('update:latitude', place.latitude);
  emit('update:longitude', place.longitude);
  emit('picked', place);
  window.setTimeout(() => {
    applyingPlace = false;
  }, 0);
};

const moveMarker = (lat: number, lng: number, pan = true) => {
  marker?.setPosition({ lat, lng });
  if (pan) {
    map?.panTo({ lat, lng });
    map?.setZoom(16);
  }
};

const lookupAddress = (lat: number, lng: number) => {
  if (!geocoder) {
    emitPlace(toMapPlace(lat, lng));
    return;
  }
  geocoder.geocode({ location: { lat, lng } }, (results, status) => {
    const first = status === 'OK' ? results?.[0] : undefined;
    const place = toMapPlace(lat, lng, first?.formatted_address, first?.address_components);
    if (place.formattedAddress) searchQuery.value = place.formattedAddress;
    emitPlace(place);
  });
};

const lookupSearch = (query: string) => {
  const text = query.trim();
  if (!text || !geocoder) return;
  geocoder.geocode({ address: text }, (results, status) => {
    const first = status === 'OK' ? results?.[0] : undefined;
    const location = first?.geometry?.location;
    if (!location) {
      loadError.value = 'No matching place found. Try another search or tap the map.';
      return;
    }
    loadError.value = '';
    const lat = location.lat();
    const lng = location.lng();
    const place = toMapPlace(lat, lng, first?.formatted_address, first?.address_components);
    searchQuery.value = place.formattedAddress || text;
    moveMarker(lat, lng);
    emitPlace(place);
  });
};

const bindSearch = (googleApi: Awaited<ReturnType<typeof loadGoogleMaps>>) => {
  const input = searchInput.value;
  if (!input || props.disabled) return;
  if (googleApi.maps.places) {
    autocomplete = new googleApi.maps.places.Autocomplete(input, {
      fields: ['geometry', 'formatted_address', 'address_components'],
      componentRestrictions: { country: 'in' }
    });
    autocomplete.addListener('place_changed', () => {
      const result = autocomplete?.getPlace();
      const location = result?.geometry?.location;
      if (!location) {
        lookupSearch(input.value);
        return;
      }
      loadError.value = '';
      const lat = location.lat();
      const lng = location.lng();
      const place = toMapPlace(lat, lng, result?.formatted_address, result?.address_components);
      searchQuery.value = place.formattedAddress || input.value;
      moveMarker(lat, lng);
      emitPlace(place);
    });
  }
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    lookupSearch(input.value);
  });
};

const createMap = async () => {
  loadError.value = '';
  mapsReady.value = false;
  if (!hasGoogleMapsKey()) {
    loadError.value = 'Add VITE_GOOGLE_MAPS_API_KEY to enable search and pin drop.';
    return;
  }

  try {
    const googleApi = await loadGoogleMaps();
    await nextTick();
    await new Promise((resolve) => window.setTimeout(resolve, 120));
    if (!mapHost.value) return;
    const start = currentCoords.value || DEFAULT_MAP_CENTER;
    geocoder = new googleApi.maps.Geocoder();
    map = new googleApi.maps.Map(mapHost.value, {
      center: start,
      zoom: currentCoords.value ? 16 : 5,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      clickableIcons: true,
      gestureHandling: 'greedy'
    });
    marker = new googleApi.maps.Marker({
      map,
      position: start,
      draggable: !props.disabled,
      animation: googleApi.maps.Animation?.DROP,
      title: 'Drag to adjust the pin'
    });
    if (!props.disabled) {
      map.addListener('click', (event) => {
        const lat = event.latLng?.lat();
        const lng = event.latLng?.lng();
        if (lat === undefined || lng === undefined) return;
        moveMarker(lat, lng, false);
        lookupAddress(lat, lng);
      });
      marker.addListener('dragend', () => {
        const position = marker?.getPosition();
        if (!position) return;
        lookupAddress(position.lat(), position.lng());
      });
    }
    bindSearch(googleApi);
    mapsReady.value = true;
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Could not load Google Maps.';
  }
};

const useCurrentLocation = () => {
  if (props.disabled || !navigator.geolocation) return;
  locating.value = true;
  navigator.geolocation.getCurrentPosition(
    (position) => {
      locating.value = false;
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      moveMarker(lat, lng);
      lookupAddress(lat, lng);
    },
    () => {
      locating.value = false;
      loadError.value = 'Could not read your current location.';
    },
    { enableHighAccuracy: true, timeout: 8000 }
  );
};

watch(currentCoords, (coords) => {
  if (applyingPlace || !coords || !map || !marker) return;
  moveMarker(coords.lat, coords.lng);
});

onMounted(() => {
  createMap();
});

onBeforeUnmount(() => {
  map = null;
  marker = null;
  autocomplete = null;
  geocoder = null;
});
</script>

<template>
  <div>
    <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-2">
      <div>
        <div class="text-body-1 font-weight-medium">
          <FieldLabel :label="label" :required="required" />
        </div>
        <div class="text-caption text-medium-emphasis">Search, tap the map, or drag the pin.</div>
      </div>
      <v-btn v-if="!disabled && hasGoogleMapsKey()" size="small" variant="text" color="primary" class="text-none"
        :loading="locating" @click="useCurrentLocation">
        <v-icon start size="18" :icon="mdiCrosshairsGps" />
        Use my location
      </v-btn>
    </div>

    <v-alert v-if="loadError" type="warning" variant="tonal" density="compact" class="mb-3">
      {{ loadError }}
    </v-alert>

    <v-sheet v-if="hasGoogleMapsKey()" border rounded="lg" class="d-flex align-center px-3 mb-3" min-height="48">
      <v-icon size="20" class="mr-2 text-medium-emphasis" :icon="mdiMagnify" />
      <input ref="searchInput" v-model="searchQuery" class="map-search-input text-body-1" type="text"
        placeholder="Search area, landmark, or address" :disabled="disabled" autocomplete="off" />
    </v-sheet>

    <div v-show="hasGoogleMapsKey()" ref="mapHost" class="map-canvas rounded-lg mb-2"
      :class="{ 'map-canvas--ready': mapsReady }" />

    <div class="text-caption text-medium-emphasis">{{ coordLabel }}</div>
  </div>
</template>

<style scoped>
.map-search-input {
  width: 100%;
  border: 0;
  outline: none;
  background: transparent;
  color: rgb(var(--v-theme-on-surface));
  min-height: 48px;
}

.map-canvas {
  width: 100%;
  min-height: 240px;
  height: 240px;
  cursor: crosshair;
}

@media (min-width: 960px) {
  .map-canvas {
    height: 320px;
  }
}
</style>

<style>
.pac-container {
  z-index: 2500;
}
</style>
