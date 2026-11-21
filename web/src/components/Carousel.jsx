import React, { useEffect } from 'react';
import useEmblaCarousel from 'embla-carousel-react';

export default function Carousel({
  children,
  autoPlay = true,
  interval = 4000,
  showControls = true,
  showDots = true,
}) {
  // --- Initialize Embla carousel with looping and dragging ---
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'start',
  });

  // Count total child slides (for showing/hiding controls and dots)
  const total = React.Children.count(children);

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
    emblaApi.on('pointerDown', stop);
    emblaApi.on('pointerUp', start);
    emblaApi.on('pointerLeave', start);

    return () => {
      stop();
      emblaApi.off('pointerDown', stop);
      emblaApi.off('pointerUp', start);
      emblaApi.off('pointerLeave', start);
    };
  }, [autoPlay, emblaApi, interval, total]);

  return (
    <div className="relative overflow-hidden ml-4">
      {/* Carousel viewport with keyboard navigation (left/right arrows) */}
      <div
        ref={emblaRef}
        className="embla__viewport overflow-hidden"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') emblaApi?.scrollPrev();
          if (e.key === 'ArrowRight') emblaApi?.scrollNext();
        }}
        tabIndex={0}
      >
        <div className="embla__container flex">
          {React.Children.map(children, (child, index) => (
            <div key={index} className="embla__slide min-w-[100%] flex-[0_0_100%]">
              {child}
            </div>
          ))}
        </div>
      </div>

      {/* Prev / Next navigation buttons */}
      {showControls && total > 1 && (
        <>
          <button
            onClick={() => emblaApi?.scrollPrev()}
            aria-label="Previous slide"
            className="absolute left-4 bottom-4 w-14 h-14 rounded-full bg-white/90 backdrop-blur-sm text-dark flex items-center justify-center shadow-xl hover:bg-white transition-all duration-200 z-20 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={() => emblaApi?.scrollNext()}
            aria-label="Next slide"
            className="absolute right-4 bottom-4 w-14 h-14 rounded-full bg-white/90 backdrop-blur-sm text-dark flex items-center justify-center shadow-xl hover:bg-white transition-all duration-200 z-20 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {/* Pagination dots */}
      {showDots && total > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-20">
          {React.Children.map(children, (_, index) => (
            <button
              key={index}
              onClick={() => emblaApi?.scrollTo(index)}
              aria-label={`Go to slide ${index + 1}`}
              className="w-2 h-2 rounded-full transition-all duration-200 bg-gray-300 hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-accent"
            />
          ))}
        </div>
      )}
    </div>
  );
}
