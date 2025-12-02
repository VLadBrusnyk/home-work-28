/**
 * Carousel - Prototype-based Implementation
 * @description Carousel slider using JavaScript prototypes and inheritance
 * @author Generated for educational purposes
 * @revised 2025-12-02
 * 
 * Ця версія демонструє використання прототипного наслідування JavaScript
 * замість класів ES6. Основні концепції:
 * - Функція-конструктор замість class
 * - Методи додаються до prototype
 * - Наслідування через Object.create() та call()
 */

import { DEFAULT_SETTINGS, CSS_CLASSES, ELEMENT_IDS, KEYS } from './config.js';

/* ========================================================================
 * CAROUSEL - Base Constructor Function
 * ======================================================================== */

/**
 * Carousel Constructor
 * @constructor
 * @param {Object} options - Configuration options
 * @param {string} options.containerId - CSS selector for carousel container
 * @param {string} options.slideId - CSS selector for slide elements
 * @param {number} options.interval - Auto-play interval in milliseconds
 * @param {boolean} options.isPlaying - Whether to start auto-play
 * @param {boolean} options.pauseOnHover - Pause on mouse hover
 */
function Carousel(options) {
  // Merge default settings with provided options
  var settings = Object.assign({}, DEFAULT_SETTINGS, options);

  // Initialize DOM references
  this.container = document.querySelector(settings.containerId);
  if (!this.container) {
    throw new TypeError('Carousel container not found: ' + settings.containerId);
  }

  this.slides = this.container.querySelectorAll(settings.slideId);
  if (!this.slides.length) {
    throw new TypeError('No slides found with selector: ' + settings.slideId);
  }

  // Configuration properties
  this.TIMER_INTERVAL = settings.interval;
  this.isPlaying = settings.isPlaying;
  this.pauseOnHover = settings.pauseOnHover;

  // State properties
  this.currentSlide = 0;
  this.timerId = null;
  this.SLIDES_COUNT = this.slides.length;

  // Key codes
  this.CODE_SPACE = KEYS.SPACE;
  this.CODE_LEFT_ARROW = KEYS.LEFT_ARROW;
  this.CODE_RIGHT_ARROW = KEYS.RIGHT_ARROW;

  // Icons HTML
  this.FA_PAUSE = '<i class="fas fa-pause"></i>';
  this.FA_PLAY = '<i class="fas fa-play"></i>';
  this.FA_PREV = '<i class="fas fa-chevron-left"></i>';
  this.FA_NEXT = '<i class="fas fa-chevron-right"></i>';

  // DOM element references (will be populated after init)
  this.pauseBtn = null;
  this.prevBtn = null;
  this.nextBtn = null;
  this.pauseIcon = null;
  this.playIcon = null;
  this.indicatorsContainer = null;
  this.indicatorItems = null;

  // Bind methods to preserve context
  this._bindMethods();
}

/* ========================================================================
 * CAROUSEL PROTOTYPE - Methods
 * ======================================================================== */

/**
 * Bind methods to preserve 'this' context
 * This is necessary because event handlers lose context
 */
Carousel.prototype._bindMethods = function() {
  this._keydownHandler = this._keydownHandler.bind(this);
  this._indicatorClickHandler = this._indicatorClickHandler.bind(this);
  // Use thin wrappers so spies on methods are respected
  this._pausePlayHandler = () => this.pausePlay();
  this._nextHandler = () => this.next();
  this._prevHandler = () => this.prev();
  this._pauseHandler = () => this.pause();
  this._playHandler = () => this.play();
};

/**
 * Initialize the carousel
 * Creates controls, indicators, and sets up event listeners
 */
Carousel.prototype.init = function() {
  this._initControls();
  this._initIndicators();
  this._initEventListeners();
  this._tick();
};

/**
 * Create control buttons dynamically
 * @private
 */
Carousel.prototype._initControls = function() {
  var self = this;

  // Create pause/play icon elements
  var PAUSE_ICON = '<span id="' + ELEMENT_IDS.PAUSE_ICON + '">' + this.FA_PAUSE + '</span>';
  var PLAY_ICON = '<span id="' + ELEMENT_IDS.PLAY_ICON + '">' + this.FA_PLAY + '</span>';

  // Create control buttons HTML
  var PAUSE = '<span id="' + ELEMENT_IDS.PAUSE_BTN + '" class="' + CSS_CLASSES.PAUSE_BTN + '">' +
              PAUSE_ICON + PLAY_ICON + '</span>';
  var PREV = '<span id="' + ELEMENT_IDS.PREV_BTN + '" class="' + CSS_CLASSES.PREV_BTN + '">' + 
             this.FA_PREV + '</span>';
  var NEXT = '<span id="' + ELEMENT_IDS.NEXT_BTN + '" class="' + CSS_CLASSES.NEXT_BTN + '">' + 
             this.FA_NEXT + '</span>';

  // Create controls container
  var controls = document.createElement('div');
  controls.setAttribute('class', CSS_CLASSES.CONTROLS);
  controls.setAttribute('id', ELEMENT_IDS.CONTROLS_CONTAINER);
  controls.innerHTML = PAUSE + PREV + NEXT;

  this.container.appendChild(controls);

  // Cache DOM references
  this.pauseBtn = this.container.querySelector('#' + ELEMENT_IDS.PAUSE_BTN);
  this.prevBtn = this.container.querySelector('#' + ELEMENT_IDS.PREV_BTN);
  this.nextBtn = this.container.querySelector('#' + ELEMENT_IDS.NEXT_BTN);
  this.pauseIcon = this.container.querySelector('#' + ELEMENT_IDS.PAUSE_ICON);
  this.playIcon = this.container.querySelector('#' + ELEMENT_IDS.PLAY_ICON);

  // Set initial icon visibility
  this._updatePausePlayIcons();
};

/**
 * Create indicator dots dynamically
 * @private
 */
Carousel.prototype._initIndicators = function() {
  var indicators = document.createElement('ol');
  indicators.setAttribute('id', ELEMENT_IDS.INDICATORS_CONTAINER);
  indicators.setAttribute('class', CSS_CLASSES.INDICATORS);

  for (var i = 0; i < this.SLIDES_COUNT; i++) {
    var indicator = document.createElement('li');
    
    // First indicator gets 'active' class
    var classes = i === 0 
      ? CSS_CLASSES.INDICATOR + ' ' + CSS_CLASSES.ACTIVE 
      : CSS_CLASSES.INDICATOR;
    
    indicator.setAttribute('class', classes);
    indicator.dataset.slideTo = String(i);
    indicators.appendChild(indicator);
  }

  this.container.appendChild(indicators);

  // Cache DOM references
  this.indicatorsContainer = this.container.querySelector('#' + ELEMENT_IDS.INDICATORS_CONTAINER);
  this.indicatorItems = this.container.querySelectorAll('.' + CSS_CLASSES.INDICATOR);
};

/**
 * Setup all event listeners
 * @private
 */
Carousel.prototype._initEventListeners = function() {
  // Keyboard events (attached to document)
  document.addEventListener('keydown', this._keydownHandler);

  // Button click events
  this.pauseBtn.addEventListener('click', this._pausePlayHandler);
  this.nextBtn.addEventListener('click', this._nextHandler);
  this.prevBtn.addEventListener('click', this._prevHandler);

  // Indicator click events (event delegation)
  this.indicatorsContainer.addEventListener('click', this._indicatorClickHandler);

  // Pause on hover functionality
  if (this.pauseOnHover) {
    this.container.addEventListener('mouseenter', this._pauseHandler);
    this.container.addEventListener('mouseleave', this._playHandler);
  }
};

/**
 * Navigate to specific slide by index
 * @private
 * @param {number} n - Target slide index
 */
Carousel.prototype._gotoNth = function(n) {
  // Remove active class from current slide and indicator
  this.slides[this.currentSlide].classList.remove(CSS_CLASSES.ACTIVE);
  this.indicatorItems[this.currentSlide].classList.remove(CSS_CLASSES.ACTIVE);

  // Calculate new index with circular wrapping
  this.currentSlide = (n + this.SLIDES_COUNT) % this.SLIDES_COUNT;

  // Add active class to new slide and indicator
  this.slides[this.currentSlide].classList.add(CSS_CLASSES.ACTIVE);
  this.indicatorItems[this.currentSlide].classList.add(CSS_CLASSES.ACTIVE);
};

/**
 * Navigate to next slide
 * @private
 */
Carousel.prototype._gotoNext = function() {
  this._gotoNth(this.currentSlide + 1);
};

/**
 * Navigate to previous slide
 * @private
 */
Carousel.prototype._gotoPrev = function() {
  this._gotoNth(this.currentSlide - 1);
};

/**
 * Handle indicator click events
 * @private
 * @param {Event} e - Click event
 */
Carousel.prototype._indicatorClickHandler = function(e) {
  var target = e.target;

  if (target && target.classList.contains(CSS_CLASSES.INDICATOR)) {
    this.pause();
    // Convert string to number using unary plus
    this._gotoNth(+target.dataset.slideTo);
  }
};

/**
 * Handle keyboard events
 * @private
 * @param {KeyboardEvent} e - Keyboard event
 */
Carousel.prototype._keydownHandler = function(e) {
  var isCarouselKey = [this.CODE_LEFT_ARROW, this.CODE_RIGHT_ARROW, this.CODE_SPACE].indexOf(e.code) !== -1;

  if (isCarouselKey) {
    e.preventDefault();

    if (e.code === this.CODE_LEFT_ARROW) {
      this.prev();
    } else if (e.code === this.CODE_RIGHT_ARROW) {
      this.next();
    } else if (e.code === this.CODE_SPACE) {
      this.pausePlay();
    }
  }
};

/**
 * Start auto-play timer
 * @private
 */
Carousel.prototype._tick = function() {
  var self = this;

  if (!this.isPlaying) return;
  if (this.timerId) return;

  this.timerId = setInterval(function() {
    self._gotoNext();
  }, this.TIMER_INTERVAL);
};

/**
 * Update pause/play icon visibility
 * @private
 */
Carousel.prototype._updatePausePlayIcons = function() {
  if (this.isPlaying) {
    this.pauseIcon.style.opacity = '1';
    this.playIcon.style.opacity = '0';
  } else {
    this.pauseIcon.style.opacity = '0';
    this.playIcon.style.opacity = '1';
  }
};

/* ========================================================================
 * CAROUSEL PUBLIC API
 * ======================================================================== */

/**
 * Toggle between pause and play
 */
Carousel.prototype.pausePlay = function() {
  if (this.isPlaying) {
    this.pause();
  } else {
    this.play();
  }
};

/**
 * Pause auto-play
 */
Carousel.prototype.pause = function() {
  if (!this.isPlaying) return;

  this.isPlaying = false;
  clearInterval(this.timerId);
  this.timerId = null;
  this._updatePausePlayIcons();
};

/**
 * Start/resume auto-play
 */
Carousel.prototype.play = function() {
  if (this.isPlaying) return;

  this.isPlaying = true;
  this._updatePausePlayIcons();
  this._tick();
};

/**
 * Go to next slide (pauses auto-play)
 */
Carousel.prototype.next = function() {
  this.pause();
  this._gotoNext();
};

/**
 * Go to previous slide (pauses auto-play)
 */
Carousel.prototype.prev = function() {
  this.pause();
  this._gotoPrev();
};

/**
 * Destroy carousel and remove event listeners
 */
Carousel.prototype.destroy = function() {
  document.removeEventListener('keydown', this._keydownHandler);
  
  if (this.timerId) {
    clearInterval(this.timerId);
    this.timerId = null;
  }

  // Remove dynamically created elements
  var controls = this.container.querySelector('#' + ELEMENT_IDS.CONTROLS_CONTAINER);
  var indicators = this.container.querySelector('#' + ELEMENT_IDS.INDICATORS_CONTAINER);
  
  if (controls) controls.remove();
  if (indicators) indicators.remove();
};

/* ========================================================================
 * SWIPE CAROUSEL - Extended Constructor with Swipe Support
 * ======================================================================== */

/**
 * SwipeCarousel Constructor
 * Extends Carousel with touch and mouse swipe support
 * @constructor
 * @extends Carousel
 * @param {Object} options - Configuration options (same as Carousel + swipeThreshold)
 */
function SwipeCarousel(options) {
  // Call parent constructor
  Carousel.call(this, options);

  // Swipe-specific properties
  this.slidesContainer = this.slides[0] ? this.slides[0].parentElement : null;
  this.startPosX = null;
  this.endPosX = null;
  this.swipeThreshold = options && options.swipeThreshold !== undefined 
    ? options.swipeThreshold 
    : 100;
  this.isDragging = false;

  // Bind swipe methods
  this._bindSwipeMethods();
}

// Inherit from Carousel
SwipeCarousel.prototype = Object.create(Carousel.prototype);
SwipeCarousel.prototype.constructor = SwipeCarousel;

/**
 * Bind swipe-related methods
 * @private
 */
SwipeCarousel.prototype._bindSwipeMethods = function() {
  this._swipeStartHandler = this._swipeStart.bind(this);
  this._swipeEndHandler = this._swipeEnd.bind(this);
  this._mouseLeaveHandler = this._mouseLeave.bind(this);
  this._preventDragHandler = this._preventDrag.bind(this);
};

/**
 * Initialize carousel with swipe support
 * Extends parent init method
 */
SwipeCarousel.prototype.init = function() {
  // Call parent init
  Carousel.prototype.init.call(this);

  // Add swipe event listeners
  this._initSwipeListeners();
};

/**
 * Setup swipe-related event listeners
 * @private
 */
SwipeCarousel.prototype._initSwipeListeners = function() {
  // Prevent default drag behavior
  this.container.addEventListener('dragstart', this._preventDragHandler);

  // Touch events
  this.container.addEventListener('touchstart', this._swipeStartHandler, { passive: true });
  this.container.addEventListener('touchend', this._swipeEndHandler);

  // Mouse events
  if (this.slidesContainer) {
    this.slidesContainer.addEventListener('mousedown', this._swipeStartHandler);
    this.slidesContainer.addEventListener('mouseup', this._swipeEndHandler);
    this.slidesContainer.addEventListener('mouseleave', this._mouseLeaveHandler);
  }
};

/**
 * Prevent default drag behavior
 * @private
 * @param {Event} e - Drag event
 */
SwipeCarousel.prototype._preventDrag = function(e) {
  e.preventDefault();
  return false;
};

/**
 * Handle swipe start (touch or mouse)
 * @private
 * @param {Event} e - Touch or mouse event
 */
SwipeCarousel.prototype._swipeStart = function(e) {
  this.isDragging = true;
  
  if (e instanceof MouseEvent) {
    this.startPosX = e.pageX;
  } else if (e.changedTouches && e.changedTouches[0]) {
    this.startPosX = e.changedTouches[0].pageX;
  }
};

/**
 * Handle swipe end (touch or mouse)
 * @private
 * @param {Event} e - Touch or mouse event
 */
SwipeCarousel.prototype._swipeEnd = function(e) {
  if (!this.isDragging) return;

  if (e instanceof MouseEvent) {
    this.endPosX = e.pageX;
  } else if (e.changedTouches && e.changedTouches[0]) {
    this.endPosX = e.changedTouches[0].pageX;
  }

  this.isDragging = false;

  var swipeDistance = this.endPosX - this.startPosX;

  // Check if swipe distance exceeds threshold
  if (swipeDistance > this.swipeThreshold) {
    this.prev();
  } else if (swipeDistance < -this.swipeThreshold) {
    this.next();
  }
};

/**
 * Handle mouse leave during drag
 * @private
 */
SwipeCarousel.prototype._mouseLeave = function() {
  this.isDragging = false;
};

/**
 * Destroy swipe carousel and clean up
 * Extends parent destroy method
 */
SwipeCarousel.prototype.destroy = function() {
  // Remove swipe listeners
  this.container.removeEventListener('dragstart', this._preventDragHandler);
  this.container.removeEventListener('touchstart', this._swipeStartHandler);
  this.container.removeEventListener('touchend', this._swipeEndHandler);

  if (this.slidesContainer) {
    this.slidesContainer.removeEventListener('mousedown', this._swipeStartHandler);
    this.slidesContainer.removeEventListener('mouseup', this._swipeEndHandler);
    this.slidesContainer.removeEventListener('mouseleave', this._mouseLeaveHandler);
  }

  // Call parent destroy
  Carousel.prototype.destroy.call(this);
};

/* ========================================================================
 * EXPORTS
 * ======================================================================== */

export { Carousel, SwipeCarousel };
export default SwipeCarousel;
