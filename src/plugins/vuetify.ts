import { createVuetify } from 'vuetify';
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import { DefaultTheme } from '@/theme/LightTheme';

export default createVuetify({
  components,
  directives,
  icons: {
    defaultSet: 'mdi',
    aliases: {
      ...aliases
    },
    sets: {
      mdi
    }
  },
  theme: {
    defaultTheme: 'DefaultTheme',
    themes: {
      DefaultTheme
    }
  },
  defaults: {
    global: {
      // rounded: 'sm'
    },
    // These shapes are part of the control, not the surface radius.
    VAvatar: {
      rounded: 'circle'
    },
    VBadge: {
      rounded: 'pill'
    },
    VProgressLinear: {
      rounded: 'pill'
    },
    VSlider: {
      rounded: 'pill'
    },
    VTooltip: {
      location: 'top'
    },
    // Hide the helper-text slot so every field is the same height.
    // A field can still pass hide-details="auto" when it needs an error line.
    VTextField: { hideDetails: true },
    VTextarea: { hideDetails: true },
    VSelect: { hideDetails: true },
    VAutocomplete: { hideDetails: true },
    VCombobox: { hideDetails: true },
    VFileInput: { hideDetails: true }
  }
});
