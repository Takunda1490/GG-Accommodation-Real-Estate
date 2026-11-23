import React, { useEffect, useState, useCallback, useRef } from 'react';
import useEmblaCarousel from 'embla-carousel-react';

export default function Carousel({
  children,
  autoPlay = true,
  interval = 4000,
  showControls = true,
  showDots = true,
  slidesToShow = 1,
  gap = '1rem',
  className = '',
  swipeHint = true,
}) {
  // --- Initialize Embla carousel with looping and dragging ---
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'center',
    slidesToScroll: 1,
    dragFree: false,
    containScroll: 'trimSnaps',
    // Touch/mouse drag settings
    dragThreshold: 10,
    skipSnaps: false,
  });

  const [scrollSnaps, setScrollSnaps] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [showSwipeHint, setShowSwipeHint] = useState(false);
  const dragStartRef = useRef(null);

  const total = React.Children.count(children);

  // --- Update scroll snaps and selected index ---
  const updateState = useCallback(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    updateState();
    emblaApi.on('reInit', updateState);
    emblaApi.on('select', updateState);
    emblaApi.on('slideFocus', updateState);
    return () => {
      emblaApi.off('reInit', updateState);
      emblaApi.off('select', updateState);
      emblaApi.off('slideFocus', updateState);
    };
  }, [emblaApi, updateState]);

  // --- Scroll progress for parallax or progress bar ---
  useEffect(() => {
    if (!emblaApi) return;
    const updateProgress = () => setScrollProgress(emblaApi.scrollProgress());
    emblaApi.on('scroll', updateProgress);
    return () => emblaApi.off('scroll', updateProgress);
  }, [emblaApi]);

  // --- Drag state tracking for visual feedback ---
  useEffect(() => {
    if (!emblaApi) return;
    const onPointerDown = () => {
      setIsDragging(true);
      dragStartRef.current = Date.now();
    };
    const onPointerUp = () => {
      setIsDragging(false);
      dragStartRef.current = null;
    };
    emblaApi.on('pointerDown', onPointerDown);
    emblaApi.on('pointerUp', onPointerUp);
    return () => {
      emblaApi.off('pointerDown', onPointerDown);
      emblaApi.off('pointerUp', onPointerUp);
    };
  }, [emblaApi]);

  // --- Show swipe hint on mobile for first-time users ---
  useEffect(() => {
    if (!swipeHint || total <= 1) return;
    const hasSeenHint = sessionStorage.getItem('carousel-swipe-hint');
    if (!hasSeenHint) {
      const timer = setTimeout(() => {
        setShowSwipeHint(true);
        sessionStorage.setItem('carousel-swipe-hint', 'true');
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [swipeHint, total]);

  // --- Autoplay with pause on interaction ---
  useEffect(() => {
    if (!autoPlay || !emblaApi || total <= 1) return;

    let timer;
    const start = () => {
      clearInterval(timer);
      timer = setInterval(() => {
        if (emblaApi.canScrollNext()) emblaApi.scrollNext();
      }, interval);
    };
    const stop = () => clearInterval(timer);

    start();
    // Pause on mouse enter/touch start
    emblaApi.on('pointerDown', stop);
    emblaApi.on('pointerUp', start);
    emblaApi.on('pointerLeave', start);
    // Also pause when tab loses focus
    const handleVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stop();
      emblaApi.off('pointerDown', stop);
      emblaApi.off('pointerUp', start);
      emblaApi.off('pointerLeave', start);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [autoPlay, emblaApi, interval, total]);

  // --- Keyboard navigation ---
  const handleKeyDown = (e) => {
    if (!emblaApi) return;
    if (e.key === 'ArrowLeft') emblaApi.scrollPrev();
    if (e.key === 'ArrowRight') emblaApi.scrollNext();
    if (e.key === 'Home') emblaApi.scrollTo(0);
    if (e.key === 'End') emblaApi.scrollTo(scrollSnaps.length - 1);
  };

  // --- Calculate slide width based on slidesToShow ---
  const slideWidth = `calc((100% - ${gap} * ${slidesToShow - 1}) / ${slidesToShow})`;

  // --- Touch swipe indicator animation ---
  const swipeHintStyle = showSwipeHint ? {
    opacity: 1,
    transform: 'translateX(-50%) translateY(0)',
  } : {
    opacity: 0,
    transform: 'translateX(-50%) translateY(10px)',
  };

  return (
    <div className={`relative overflow-hidden ${className}`} role="region" aria-label="Carousel">
      {/* Carousel viewport with keyboard navigation */}
      <div
        ref={emblaRef}
        className="embla__viewport overflow-hidden touch-pan-x"
        onKeyDown={handleKeyDown}
        tabIndex={0}
        aria-roledescription="carousel"
        style={{ touchAction: 'pan-y pinch-zoom' }}
      >
        <div
          className="embla__container flex"
          style={{ gap, willChange: 'transform' }}
          role="list"
        >
          {React.Children.map(children, (child, index) => (
            <div
              key={index}
              className="embla__slide flex-shrink-0 flex items-center justify-center"
              style={{
                width: slideWidth,
                minWidth: slideWidth,
                maxWidth: slideWidth,
              }}
              role="listitem"
              aria-roledescription="slide"
              aria-label={`Slide ${index + 1} of ${total}`}
            >
              {child}
            </div>
          ))}
        </div>
      </div>

      {/* Swipe hint for mobile */}
      {swipeHint && showSwipeHint && total > 1 && (
        <div
          className="absolute bottom-24 md:bottom-28 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
          style={swipeHintStyle}
          aria-hidden="true"
        >
          <div className="flex items-center gap-2 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg text-dark text-sm font-medium animate-bounce-subtle">
            <svg className="w-5 h-5 animate-swipe" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span>Swipe</span>
            <svg className="w-5 h-5 animate-swipe-reverse" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      )}

      {/* Prev / Next navigation buttons - positioned at bottom */}
      {showControls && total > 1 && (
        <>
          <button
            onClick={() => emblaApi?.scrollPrev()}
            aria-label="Previous slide"
            className="embla__button embla__button--prev absolute left-4 md:left-8 bottom-4 md:bottom-6 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/95 backdrop-blur-sm text-dark flex items-center justify-center shadow-lg hover:bg-white hover:shadow-xl transition-all duration-200 z-20 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 disabled:opacity-30 disabled:pointer-events-none active:scale-95"
            disabled={!emblaApi?.canScrollPrev()}
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={() => emblaApi?.scrollNext()}
            aria-label="Next slide"
            className="embla__button embla__button--next absolute right-4 md:right-8 bottom-4 md:bottom-6 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/95 backdrop-blur-sm text-dark flex items-center justify-center shadow-lg hover:bg-white hover:shadow-xl transition-all duration-200 z-20 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 disabled:opacity-30 disabled:pointer-events-none active:scale-95"
            disabled={!emblaApi?.canScrollNext()}
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {/* Pagination dots - responsive */}
      {showDots && total > 1 && (
        <div
          className="embla__dots absolute bottom-16 md:bottom-20 inset-x-0 flex justify-center gap-2 md:gap-3 z-20"
          role="tablist"
          aria-label="Carousel pagination"
        >
          {scrollSnaps.map((_, index) => (
            <button
              key={index}
              onClick={() => emblaApi?.scrollTo(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-selected={index === selectedIndex}
              role="tab"
              className={`embla__dot w-2 h-2 md:w-2.5 md:h-2.5 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 ${
                index === selectedIndex
                  ? 'bg-accent scale-125 shadow-md'
                  : 'bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-500'
              }`}
            />
          ))}
        </div>
      )}

      {/* Scroll progress bar */}
      {total > 1 && (
        <div
          className="absolute bottom-0 left-0 h-1 bg-gray-100 dark:bg-gray-700 z-10"
          role="progressbar"
          aria-valuenow={Math.round(scrollProgress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Carousel progress"
        >
          <div
            className="h-full bg-accent transition-all duration-300 ease-out"
            style={{ width: `${scrollProgress * 100}%` }}
          />
        </div>
      )}

      {/* Drag visual feedback overlay */}
      {isDragging && (
        <div className="absolute inset-0 bg-black/5 pointer-events-none z-10" aria-hidden="true" />
      )}
    </div>
  );
}