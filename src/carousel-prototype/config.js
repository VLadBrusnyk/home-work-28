/**
 * Carousel Prototype Version - Configuration
 * @description Default settings and constants for prototype-based carousel
 * @author Generated for educational purposes
 * @revised 2025-12-02
 */

/**
 * Default settings for all carousel instances
 */
var DEFAULT_SETTINGS = {
  containerId: '#carousel',
  slideId: '.slide',
  interval: 5000,
  isPlaying: true,
  pauseOnHover: false,
  swipeThreshold: 100
};

/**
 * CSS Classes used by carousel
 */
var CSS_CLASSES = {
  ACTIVE: 'active',
  INDICATORS: 'indicators',
  INDICATOR: 'indicator',
  CONTROLS: 'controls',
  PAUSE_BTN: 'control-pause',
  PREV_BTN: 'control-prev',
  NEXT_BTN: 'control-next'
};

/**
 * DOM Element IDs
 */
var ELEMENT_IDS = {
  INDICATORS_CONTAINER: 'indicators-container',
  CONTROLS_CONTAINER: 'controls-container',
  PAUSE_BTN: 'pause-btn',
  PREV_BTN: 'prev-btn',
  NEXT_BTN: 'next-btn',
  PAUSE_ICON: 'fa-pause-icon',
  PLAY_ICON: 'fa-play-icon'
};

/**
 * Keyboard key codes
 */
var KEYS = {
  SPACE: 'Space',
  LEFT_ARROW: 'ArrowLeft',
  RIGHT_ARROW: 'ArrowRight'
};

// Export for ES modules
export { DEFAULT_SETTINGS, CSS_CLASSES, ELEMENT_IDS, KEYS };

export default {
  DEFAULT_SETTINGS: DEFAULT_SETTINGS,
  CSS_CLASSES: CSS_CLASSES,
  ELEMENT_IDS: ELEMENT_IDS,
  KEYS: KEYS
};
