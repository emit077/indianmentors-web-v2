<!--
  Square crop for a profile photo.

  The frame is 1:1. Drag moves the photo and the slider zooms in.
  Save exports a 512×512 JPEG of the visible square.
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = defineProps<{
  modelValue: boolean;
  source: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  save: [dataUrl: string];
}>();

const frameSize = 280;
const outputSize = 512;
const image = ref<HTMLImageElement | null>(null);
const ready = ref(false);
const zoom = ref(1);
const offsetX = ref(0);
const offsetY = ref(0);
const dragging = ref(false);
let startX = 0;
let startY = 0;
let originX = 0;
let originY = 0;

const open = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
});

const coverScale = computed(() => {
  const photo = image.value;
  if (!photo?.naturalWidth || !photo.naturalHeight) return 1;
  return Math.max(frameSize / photo.naturalWidth, frameSize / photo.naturalHeight);
});

const scale = computed(() => coverScale.value * zoom.value);
const displayWidth = computed(() => (image.value?.naturalWidth || 0) * scale.value);
const displayHeight = computed(() => (image.value?.naturalHeight || 0) * scale.value);

const clamp = () => {
  const maxX = Math.max(0, (displayWidth.value - frameSize) / 2);
  const maxY = Math.max(0, (displayHeight.value - frameSize) / 2);
  offsetX.value = Math.min(maxX, Math.max(-maxX, offsetX.value));
  offsetY.value = Math.min(maxY, Math.max(-maxY, offsetY.value));
};

const imageLeft = computed(() => (frameSize - displayWidth.value) / 2 + offsetX.value);
const imageTop = computed(() => (frameSize - displayHeight.value) / 2 + offsetY.value);

const imageStyle = computed(() => ({
  width: `${displayWidth.value}px`,
  height: `${displayHeight.value}px`,
  left: `${imageLeft.value}px`,
  top: `${imageTop.value}px`
}));

watch(
  () => [props.modelValue, props.source] as const,
  ([isOpen, source]) => {
    ready.value = false;
    image.value = null;
    zoom.value = 1;
    offsetX.value = 0;
    offsetY.value = 0;
    if (!isOpen || !source) return;
    const next = new Image();
    next.onload = () => {
      image.value = next;
      ready.value = true;
    };
    next.src = source;
  }
);

watch(zoom, () => clamp());

const onPointerDown = (event: PointerEvent) => {
  if (!ready.value) return;
  dragging.value = true;
  startX = event.clientX;
  startY = event.clientY;
  originX = offsetX.value;
  originY = offsetY.value;
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
};

const onPointerMove = (event: PointerEvent) => {
  if (!dragging.value) return;
  offsetX.value = originX + event.clientX - startX;
  offsetY.value = originY + event.clientY - startY;
  clamp();
};

const onPointerUp = () => {
  dragging.value = false;
};

const save = () => {
  const photo = image.value;
  if (!photo) return;
  const canvas = document.createElement('canvas');
  canvas.width = outputSize;
  canvas.height = outputSize;
  const context = canvas.getContext('2d');
  if (!context) return;
  const sourceSize = frameSize / scale.value;
  const sourceX = -imageLeft.value / scale.value;
  const sourceY = -imageTop.value / scale.value;
  context.drawImage(photo, sourceX, sourceY, sourceSize, sourceSize, 0, 0, outputSize, outputSize);
  emit('save', canvas.toDataURL('image/jpeg', 0.9));
  open.value = false;
};
</script>

<template>
  <v-dialog v-model="open" :max-width="420">
    <v-card rounded="lg">
      <v-card-title class="text-h6">Crop photo</v-card-title>
      <v-card-text>
        <div
          class="crop-frame mx-auto"
          :class="{ 'crop-frame--dragging': dragging }"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
        >
          <img v-if="ready" :src="source" alt="" class="crop-image" :style="imageStyle" draggable="false" />
        </div>
        <v-slider v-model="zoom" class="mt-4" label="Zoom" color="primary" :min="1" :max="3" :step="0.01" hide-details
          :disabled="!ready" />
        <p class="text-caption text-medium-emphasis mt-3 mb-0">Drag the photo, then zoom. The saved picture is square.</p>
      </v-card-text>
      <v-card-actions class="px-4 pb-4">
        <v-spacer />
        <v-btn variant="text" class="text-none" @click="open = false">Cancel</v-btn>
        <v-btn color="primary" variant="flat" class="text-none" :disabled="!ready" @click="save">Use photo</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.crop-frame {
  position: relative;
  width: 280px;
  height: 280px;
  overflow: hidden;
  border-radius: 8px;
  background: rgb(var(--v-theme-surface));
  touch-action: none;
  cursor: grab;
}

.crop-frame--dragging {
  cursor: grabbing;
}

.crop-frame::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  box-shadow: 0 0 0 999px rgba(0, 0, 0, 0.45);
  pointer-events: none;
}

.crop-image {
  position: absolute;
  max-width: none;
  user-select: none;
  pointer-events: none;
}
</style>
