<!--
  City autocomplete powered by Google Places AutocompleteService.

  Shows city suggestions in a Vuetify menu. Emits the city name as the model
  value, and the parsed place on `selected`.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { debounce } from 'lodash';
import { mdiMapMarkerOutline } from '@mdi/js';
import { useCountryStore } from '@/stores/country';
import { rulesWithRequired } from '@/constants/validation_rules';
import {
  hasGoogleMapsKey,
  loadGoogleMaps,
  toMapPlace,
  type AutocompleteServiceInstance,
  type MapPlace,
  type PlacePrediction,
  type PlacesServiceInstance
} from '@/utils/googleMaps';

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    clearable?: boolean;
    density?: 'default' | 'comfortable' | 'compact';
    hideDetails?: boolean | 'auto';
    errorMessages?: string | string[];
    rules?: Array<(value: unknown) => boolean | string>;
    required?: boolean;
    /** ISO 3166-1 alpha-2 country code. Defaults to the app country selection. */
    countryCode?: string;
  }>(),
  {
    modelValue: '',
    label: 'City',
    placeholder: 'Search city',
    disabled: false,
    clearable: true,
    density: 'compact',
    hideDetails: true,
    errorMessages: () => [],
    rules: () => [],
    required: false,
    countryCode: ''
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
  selected: [place: MapPlace];
}>();

const countryStore = useCountryStore();
const menuOpen = ref(false);
const loading = ref(false);
const resolving = ref(false);
const loadError = ref('');
const predictions = ref<PlacePrediction[]>([]);
const placesHost = ref<HTMLDivElement | null>(null);

let autocompleteService: AutocompleteServiceInstance | null = null;
let placesService: PlacesServiceInstance | null = null;
let requestSerial = 0;

const countryRestriction = computed(() => {
  const fromProp = props.countryCode.trim().toLowerCase();
  if (fromProp) return fromProp;
  const selected = countryStore.selected?.abbreviation?.trim().toLowerCase();
  if (selected === 'uk') return 'gb';
  return selected || 'in';
});

const messages = computed(() => {
  if (props.errorMessages) {
    return Array.isArray(props.errorMessages) ? props.errorMessages : [props.errorMessages];
  }
  return loadError.value ? [loadError.value] : [];
});

function cityLabel(place: MapPlace, fallback = '') {
  return place.city || place.locality || place.formattedAddress || fallback;
}

function predictionTitle(prediction: PlacePrediction) {
  return prediction.structured_formatting?.main_text || prediction.description.split(',')[0] || prediction.description;
}

function predictionSubtitle(prediction: PlacePrediction) {
  return prediction.structured_formatting?.secondary_text || '';
}

async function setupPlaces() {
  loadError.value = '';
  if (!hasGoogleMapsKey()) {
    loadError.value = 'Add VITE_GOOGLE_MAPS_API_KEY to enable city search.';
    return;
  }

  try {
    const googleApi = await loadGoogleMaps();
    if (!googleApi.maps.places) {
      loadError.value = 'Google Places is not available for this key.';
      return;
    }
    autocompleteService = new googleApi.maps.places.AutocompleteService();
    if (!placesHost.value) {
      placesHost.value = document.createElement('div');
    }
    placesService = new googleApi.maps.places.PlacesService(placesHost.value);
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Could not load city search.';
  }
}

const fetchPredictions = debounce((query: string) => {
  const serial = ++requestSerial;
  const text = query.trim();
  if (!text || !autocompleteService || props.disabled) {
    predictions.value = [];
    menuOpen.value = false;
    loading.value = false;
    return;
  }

  loading.value = true;
  autocompleteService.getPlacePredictions(
    {
      input: text,
      types: ['(cities)'],
      componentRestrictions: { country: countryRestriction.value }
    },
    (results, status) => {
      if (serial !== requestSerial) return;
      loading.value = false;
      if (status !== 'OK' || !results?.length) {
        predictions.value = [];
        menuOpen.value = Boolean(text);
        return;
      }
      predictions.value = results;
      menuOpen.value = true;
    }
  );
}, 250);

function onInput(value: unknown) {
  const text = String(value ?? '');
  emit('update:modelValue', text);
  loadError.value = '';
  if (!autocompleteService) {
    void setupPlaces().then(() => fetchPredictions(text));
    return;
  }
  fetchPredictions(text);
}

function onFocus() {
  if (predictions.value.length && props.modelValue.trim()) menuOpen.value = true;
}

function onClear() {
  requestSerial += 1;
  fetchPredictions.cancel();
  predictions.value = [];
  menuOpen.value = false;
  loadError.value = '';
  emit('update:modelValue', '');
}

function selectPrediction(prediction: PlacePrediction) {
  if (!placesService) {
    const fallback = predictionTitle(prediction);
    emit('update:modelValue', fallback);
    menuOpen.value = false;
    return;
  }

  resolving.value = true;
  menuOpen.value = false;
  placesService.getDetails(
    {
      placeId: prediction.place_id,
      fields: ['geometry', 'formatted_address', 'address_components', 'name']
    },
    (result, status) => {
      resolving.value = false;
      if (status !== 'OK' || !result?.geometry?.location) {
        const fallback = predictionTitle(prediction);
        emit('update:modelValue', fallback);
        loadError.value = 'Could not load the selected city details.';
        return;
      }

      loadError.value = '';
      const location = result.geometry.location;
      const place = toMapPlace(location.lat(), location.lng(), result.formatted_address, result.address_components);
      const name = cityLabel(place, result.name || predictionTitle(prediction));
      emit('update:modelValue', name);
      emit('selected', place);
      predictions.value = [];
    }
  );
}

onMounted(async () => {
  await countryStore.load();
  await setupPlaces();
});

watch(countryRestriction, () => {
  if (props.modelValue.trim()) fetchPredictions(props.modelValue);
});

onBeforeUnmount(() => {
  fetchPredictions.cancel();
  requestSerial += 1;
  autocompleteService = null;
  placesService = null;
});
</script>

<template>
  <div class="city-autocomplete">
    <v-text-field
      :class="{ 'field-required': required }"
      :model-value="modelValue"
      :label="label"
      :rules="rulesWithRequired(required, label, rules)"
      :required="required"
      :placeholder="placeholder"
      :disabled="disabled"
      :clearable="clearable"
      :density="density"
      :hide-details="hideDetails"
      :error-messages="messages"
      :loading="loading || resolving"
      :prepend-inner-icon="mdiMapMarkerOutline"
      variant="outlined"
      autocomplete="off"
      role="combobox"
      aria-autocomplete="list"
      @update:model-value="onInput"
      @focus="onFocus"
      @click:clear="onClear"
      @keydown.esc="menuOpen = false"
      @keydown.down.prevent="menuOpen = predictions.length > 0"
    />

    <v-menu
      v-model="menuOpen"
      activator="parent"
      :open-on-click="false"
      :open-on-focus="false"
      :close-on-content-click="true"
      location="bottom"
      origin="top"
      max-height="280"
      offset="4"
      :disabled="disabled"
    >
      <v-card v-if="predictions.length" rounded="lg" elevation="2">
        <v-list density="compact" class="py-1">
          <v-list-item
            v-for="prediction in predictions"
            :key="prediction.place_id"
            :title="predictionTitle(prediction)"
            :subtitle="predictionSubtitle(prediction)"
            :prepend-icon="mdiMapMarkerOutline"
            @click="selectPrediction(prediction)"
          />
        </v-list>
      </v-card>
      <v-card v-else-if="modelValue.trim() && !loading" rounded="lg" elevation="2">
        <div class="px-3 py-3 text-body-2 text-medium-emphasis">No matching cities.</div>
      </v-card>
    </v-menu>
  </div>
</template>

<style scoped>
.city-autocomplete {
  position: relative;
  width: 100%;
}
</style>
