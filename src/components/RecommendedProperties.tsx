'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Bath, Bed, ChevronLeft, ChevronRight, Maximize } from 'lucide-react';
import PropertyImage from './PropertyImage';
import type { HomeProperty } from '../lib/homeData';

/** Swipeable slider of listings. The default headings are the ones used on the properties page. */
export default function RecommendedProperties({
  properties,
  eyebrow = 'También le puede interesar',
  title = 'Propiedades similares',
  className = 'pb-28 md:pb-40',
}: {
  properties: HomeProperty[];
  eyebrow?: string;
  title?: string;
  /** Vertical spacing around the section. */
  className?: string;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const el = track.current;
    if (!el) return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [update, properties.length]);

  const scroll = (direction: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: 'smooth' });
  };

  if (!properties.length) return null;

  return (
    <section aria-label={title} className={`max-w-7xl mx-auto px-6 ${className}`}>
      <div className="flex items-end justify-between gap-4 mb-10">
        <div>
          <h2 className="text-xs uppercase tracking-widest text-[#515154] font-semibold mb-3">{eyebrow}</h2>
          <p className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight">{title}</p>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <button
            type="button"
            onClick={() => scroll(-1)}
            disabled={!canPrev}
            aria-label="Propiedades anteriores"
            className="w-11 h-11 rounded-full bg-white border border-[#000000]/5 flex items-center justify-center hover:bg-[#F5F5F7] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            disabled={!canNext}
            aria-label="Propiedades siguientes"
            className="w-11 h-11 rounded-full bg-white border border-[#000000]/5 flex items-center justify-center hover:bg-[#F5F5F7] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <ul
        ref={track}
        onScroll={update}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-2 -mx-6 px-6 scroll-px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {properties.map((p) => {
          // Square card: a 4:3 photo takes the top 75%, the text gets the remaining 25%.
          const cardClass =
            'group aspect-square rounded-2xl overflow-hidden bg-white border border-[#000000]/5 flex flex-col transition-transform duration-500 hover:-translate-y-1';
          const content = (
            <>
              <div className="relative w-full aspect-[4/3] shrink-0 overflow-hidden bg-[#E5E5EA]">
                <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105">
                  <PropertyImage
                    src={p.image}
                    alt={`${p.title}, ${p.location}`}
                    variant="card"
                    sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 72vw"
                  />
                </div>
                <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-black text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm">
                  {p.price}
                </span>
                <span className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/25 backdrop-blur-md border border-white/30 text-white flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="flex-1 min-h-0 flex flex-col justify-center px-3 leading-4">
                <h3 className="truncate text-sm font-semibold tracking-tight">{p.title}</h3>
                <p className="truncate text-[10px] text-[#515154] font-medium tracking-wide uppercase">{p.location}</p>
                <div className="flex items-center gap-x-3 overflow-hidden whitespace-nowrap text-[10px] text-[#515154] font-medium">
                  <div className="flex items-center space-x-1">
                    <Bed className="w-3 h-3" />
                    <span>{p.beds} Dorm.</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Bath className="w-3 h-3" />
                    <span>{p.baths} Baños</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Maximize className="w-3 h-3" />
                    <span>{p.area}</span>
                  </div>
                </div>
              </div>
            </>
          );
          return (
            <li key={p.id} className="snap-start shrink-0 w-[72%] sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] xl:w-[calc(25%-18px)]">
              {p.href ? (
                // Plain anchor on purpose: a full page load works on every browser, including iPhones.
                <a href={p.href} aria-label={`Ver ${p.title}`} className={cardClass}>
                  {content}
                </a>
              ) : (
                <div className={cardClass}>{content}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
