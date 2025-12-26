/**
 * Main entry point for Prototype-based Carousel
 * @description Demonstrates usage of prototype-based carousel slider
 */

import SwipeCarousel from './carousel-prototype/index.js';

// Конфігурація каруселі
var carouselConfig = {
  containerId: '#carousel',
  slideId: '.slide',
  interval: 3000,
  isPlaying: true,
  pauseOnHover: false,
  swipeThreshold: 100
};

// Створення та ініціалізація каруселі
var carousel = new SwipeCarousel(carouselConfig);

carousel.init();

// Експортуємо для можливості доступу з консолі
export default carousel;
