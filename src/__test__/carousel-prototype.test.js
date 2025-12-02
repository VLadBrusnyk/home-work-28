import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { SwipeCarousel, Carousel } from '../carousel-prototype/index.js';

// Функція для читання коду carousel-prototype
function getCarouselSource() {
  const corePath = path.resolve(__dirname, '../carousel-prototype/index.js');
  return fs.readFileSync(corePath, 'utf-8');
}

vi.mock('../main-prototype.js', () => {
  return {
    default: vi.fn()
  }
})

// Налаштування DOM перед тестами
function setupDOM() {
  document.body.innerHTML = `
    <div id="carousel">
      <div class="slides">
        <div class="slide active"></div>
        <div class="slide"></div>
        <div class="slide"></div>
      </div>
    </div>
  `;
}

describe('Carousel Prototype-based Implementation', () => {
  let container, slides, slidesContainer, indicators, pauseBtn, prevBtn, nextBtn, carousel;

  beforeEach(() => {
    setupDOM();
    vi.useFakeTimers();
    vi.spyOn(window, 'setInterval');
    vi.spyOn(window, 'clearInterval');

    carousel = new SwipeCarousel({
      containerId: '#carousel',
      slideId: '.slide',
      interval: 2000
    });

    vi.spyOn(carousel, 'next');
    vi.spyOn(carousel, 'prev');

    carousel.init();

    container = document.querySelector('#carousel');
    slides = container.querySelectorAll('.slide');
    slidesContainer = container.querySelector('.slides');
    indicators = container.querySelectorAll('.indicator');
    pauseBtn = container.querySelector('#pause-btn');
    prevBtn = container.querySelector('#prev-btn');
    nextBtn = container.querySelector('#next-btn');
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    container = null;
    slides = null;
    slidesContainer = null;
    indicators = null;
    pauseBtn = null;
    prevBtn = null;
    nextBtn = null;
    carousel = null;
  });

  // Тест структури прототипів
  describe('Prototype Structure', () => {
    test('Carousel should be a constructor function', () => {
      expect(typeof Carousel).toBe('function');
      expect(Carousel.prototype).toBeDefined();
    });

    test('SwipeCarousel should be a constructor function', () => {
      expect(typeof SwipeCarousel).toBe('function');
      expect(SwipeCarousel.prototype).toBeDefined();
    });

    test('SwipeCarousel should inherit from Carousel', () => {
      expect(Object.getPrototypeOf(SwipeCarousel.prototype)).toBe(Carousel.prototype);
    });

    test('Carousel methods should be on prototype', () => {
      expect(typeof Carousel.prototype.init).toBe('function');
      expect(typeof Carousel.prototype.next).toBe('function');
      expect(typeof Carousel.prototype.prev).toBe('function');
      expect(typeof Carousel.prototype.pause).toBe('function');
      expect(typeof Carousel.prototype.play).toBe('function');
      expect(typeof Carousel.prototype.pausePlay).toBe('function');
    });

    test('SwipeCarousel should have its own init method that calls parent', () => {
      expect(typeof SwipeCarousel.prototype.init).toBe('function');
    });
  });

  // Тест ініціалізації
  test('Ініціалізація: перший слайд активний', () => {
    expect(slides[0].classList.contains('active')).toBe(true);
    expect(indicators[0].classList.contains('active')).toBe(true);
    expect(window.setInterval).toHaveBeenCalled();
  });

  // Тест кнопок навігації
  test('Перехід до наступного слайда кнопкою', () => {
    nextBtn.click();
    expect(slides[0].classList.contains('active')).toBe(false);
    expect(slides[1].classList.contains('active')).toBe(true);
    expect(indicators[1].classList.contains('active')).toBe(true);
    expect(window.clearInterval).toHaveBeenCalled();
  });

  test('Перехід до попереднього слайда кнопкою', () => {
    prevBtn.click();
    expect(slides[0].classList.contains('active')).toBe(false);
    expect(slides[2].classList.contains('active')).toBe(true);
    expect(indicators[2].classList.contains('active')).toBe(true);
    expect(window.clearInterval).toHaveBeenCalled();
  });

  // Тест пауза/відтворення
  test('Пауза та відтворення', () => {
    pauseBtn.click();
    const pauseIcon = container.querySelector('#fa-pause-icon');
    const playIcon = container.querySelector('#fa-play-icon');
    expect(pauseIcon.style.opacity).toBe('0');
    expect(playIcon.style.opacity).toBe('1');
    expect(window.clearInterval).toHaveBeenCalled();

    pauseBtn.click();
    expect(pauseIcon.style.opacity).toBe('1');
    expect(playIcon.style.opacity).toBe('0');
    expect(window.setInterval).toHaveBeenCalled();
  });

  // Тест індикаторів
  test('Перехід через індикатори', () => {
    indicators[1].click();
    expect(slides[1].classList.contains('active')).toBe(true);
    expect(indicators[1].classList.contains('active')).toBe(true);
    expect(window.clearInterval).toHaveBeenCalled();
  });

  // Тест клавіатурного керування
  test('Керування клавіатурою', () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
    expect(slides[1].classList.contains('active')).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft', bubbles: true }));
    expect(slides[0].classList.contains('active')).toBe(true);

    const spaceEvent = new KeyboardEvent('keydown', { code: 'Space', bubbles: true });
    const preventDefaultSpy = vi.spyOn(spaceEvent, 'preventDefault');
    const pausePlaySpy = vi.spyOn(carousel, 'pausePlay');

    document.dispatchEvent(spaceEvent);
    expect(preventDefaultSpy).toHaveBeenCalled();
    expect(pausePlaySpy).toHaveBeenCalled();
  });

  // Тест свайпів
  test('Свайп', () => {
    expect(slides[0].classList.contains('active')).toBe(true);

    // Свайп вліво (next)
    const startEventLeft = new Event('touchstart', { bubbles: true });
    startEventLeft.changedTouches = [{ pageX: 300 }];
    const endEventLeft = new Event('touchend', { bubbles: true });
    endEventLeft.changedTouches = [{ pageX: 100 }];

    const nextSpy = vi.spyOn(carousel, 'next');
    container.dispatchEvent(startEventLeft);
    container.dispatchEvent(endEventLeft);
    expect(nextSpy).toHaveBeenCalled();
    nextSpy.mockClear();

    // Свайп вправо (prev)
    const prevSpy = vi.spyOn(carousel, 'prev');
    const startEventRight = new Event('touchstart', { bubbles: true });
    startEventRight.changedTouches = [{ pageX: 100 }];
    const endEventRight = new Event('touchend', { bubbles: true });
    endEventRight.changedTouches = [{ pageX: 300 }];

    container.dispatchEvent(startEventRight);
    container.dispatchEvent(endEventRight);
    expect(prevSpy).toHaveBeenCalled();
  });

  // Тест автоматичного перемикання
  test('Автоматичне перемикання', () => {
    expect(slides[0].classList.contains('active')).toBe(true);

    vi.advanceTimersByTime(2000);
    expect(slides[1].classList.contains('active')).toBe(true);

    carousel.pause();
    expect(carousel.isPlaying).toBe(false);

    vi.advanceTimersByTime(2000);
    expect(slides[1].classList.contains('active')).toBe(true);

    carousel.play();
    expect(carousel.isPlaying).toBe(true);

    vi.advanceTimersByTime(2000);
    expect(slides[2].classList.contains('active')).toBe(true);
  });

  // Тест циклічності
  test('Циклічний перехід вперед (з останнього на перший)', () => {
    nextBtn.click();
    expect(slides[1].classList.contains('active')).toBe(true);
    nextBtn.click();
    expect(slides[2].classList.contains('active')).toBe(true);
    nextBtn.click();
    expect(slides[0].classList.contains('active')).toBe(true);
    expect(indicators[0].classList.contains('active')).toBe(true);
  });

  test('Циклічний перехід назад (з першого на останній)', () => {
    expect(slides[0].classList.contains('active')).toBe(true);
    prevBtn.click();
    expect(slides[2].classList.contains('active')).toBe(true);
    expect(indicators[2].classList.contains('active')).toBe(true);
  });

  // Тест налаштувань
  test('Карусель правильно застосовує налаштування', () => {
    document.body.innerHTML = `
      <div id="custom-carousel">
        <div class="slides">
          <div class="custom-slide active"></div>
          <div class="custom-slide"></div>
        </div>
      </div>
    `;

    const customCarousel = new SwipeCarousel({
      containerId: '#custom-carousel',
      slideId: '.custom-slide',
      interval: 1000,
      isPlaying: false
    });

    expect(customCarousel.TIMER_INTERVAL).toBe(1000);
    expect(customCarousel.isPlaying).toBe(false);

    customCarousel.init();
    window.setInterval.mockClear();
    expect(window.setInterval).not.toHaveBeenCalled();

    customCarousel.play();
    expect(window.setInterval).toHaveBeenCalled();

    document.body.innerHTML = '';
  });

  // Тест конвертації типів для індикаторів
  test('Аргументи при переході між слайдами коректно передаються', () => {
    const carouselCode = getCarouselSource();

    // Перевіряємо наявність унарного плюсу для конвертації
    const hasUnaryPlus = carouselCode.includes('this._gotoNth(+target.dataset.slideTo)');
    expect(hasUnaryPlus).toBe(true);
  });

  // Тест формули обчислення індексу
  test('Обчислення індексу наступного слайду має працювати коректно', () => {
    const carouselCode = getCarouselSource();

    // Шукаємо правильний патерн обчислення
    const correctPattern = /this\.currentSlide\s*=\s*\(n\s*\+\s*this\.SLIDES_COUNT\)\s*%\s*this\.SLIDES_COUNT/;
    expect(correctPattern.test(carouselCode)).toBe(true);
  });

  // Тест пауза при наведенні
  test('Пауза при наведенні миші працює коректно', () => {
    document.body.innerHTML = `
      <div id="hover-carousel">
        <div class="slides">
          <div class="slide active"></div>
          <div class="slide"></div>
        </div>
      </div>
    `;

    const hoverCarousel = new SwipeCarousel({
      containerId: '#hover-carousel',
      slideId: '.slide',
      interval: 1000,
      isPlaying: true,
      pauseOnHover: true
    });

    hoverCarousel.init();

    const hoverContainer = document.querySelector('#hover-carousel');

    expect(hoverCarousel.isPlaying).toBe(true);
    hoverContainer.dispatchEvent(new Event('mouseenter'));
    expect(hoverCarousel.isPlaying).toBe(false);
    hoverContainer.dispatchEvent(new Event('mouseleave'));
    expect(hoverCarousel.isPlaying).toBe(true);

    document.body.innerHTML = '';
  });

  // Тест використання прототипів (не класів)
  test('Код використовує прототипи, а не класи', () => {
    const carouselCode = getCarouselSource();

    // Перевіряємо наявність прототипних патернів
    expect(carouselCode.includes('Carousel.prototype.')).toBe(true);
    expect(carouselCode.includes('SwipeCarousel.prototype.')).toBe(true);
    expect(carouselCode.includes('Object.create(Carousel.prototype)')).toBe(true);
    expect(carouselCode.includes('Carousel.call(this')).toBe(true);
  });
});
