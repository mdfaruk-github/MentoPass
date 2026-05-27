'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { HeroSlide } from '@/types'

export default function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [current, setCurrent] = useState(0)
  const [paused, setPaused]   = useState(false)

  const next = useCallback(() => setCurrent((c) => (c + 1) % slides.length), [slides.length])
  const prev = useCallback(() => setCurrent((c) => (c - 1 + slides.length) % slides.length), [slides.length])

  useEffect(() => {
    if (slides.length <= 1 || paused) return
    const t = setInterval(next, 5000)
    return () => clearInterval(t)
  }, [slides.length, paused, next])

  if (!slides.length) {
    return (
      <div className="w-full h-72 sm:h-[440px] bg-(--color-dark) flex items-center justify-center px-4">
        <div className="text-center text-white">
          <h1 className="text-3xl sm:text-5xl font-bold mb-3">Discover. Register. Experience.</h1>
          <p className="text-white/70 text-lg">Find and book tickets for amazing events.</p>
        </div>
      </div>
    )
  }

  const slide = slides[current]

  return (
    <div
      className="relative w-full h-72 sm:h-[440px] overflow-hidden bg-black select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((s, i) => (
        <div
          key={s.id}
          className={`absolute inset-0 transition-opacity duration-700 ${i === current ? 'opacity-100' : 'opacity-0'}`}
        >
          <img src={s.image_url} alt={s.title ?? 'Hero slide'} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/45" />
        </div>
      ))}

      {/* Text overlay */}
      {(slide.title || slide.subtitle || slide.button_text) && (
        <div className="absolute inset-0 flex items-center justify-center text-center px-6 pointer-events-none">
          <div className="max-w-2xl pointer-events-auto">
            {slide.title && (
              <h1 className="text-3xl sm:text-5xl font-bold text-white mb-3 leading-tight drop-shadow">
                {slide.title}
              </h1>
            )}
            {slide.subtitle && (
              <p className="text-white/85 text-base sm:text-lg mb-6 drop-shadow">{slide.subtitle}</p>
            )}
            {slide.button_text && slide.button_url && (
              <Link
                href={slide.button_url}
                className="inline-block bg-(--color-primary) text-white px-8 py-3 rounded-full font-medium hover:bg-blue-700 transition-colors shadow-lg"
              >
                {slide.button_text}
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Arrows */}
      {slides.length > 1 && (
        <>
          <button onClick={prev} aria-label="Previous slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/30 text-white hover:bg-black/60 transition-colors">
            <ChevronLeft size={22} />
          </button>
          <button onClick={next} aria-label="Next slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/30 text-white hover:bg-black/60 transition-colors">
            <ChevronRight size={22} />
          </button>

          {/* Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${i === current ? 'bg-white w-6' : 'bg-white/50 w-2'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
