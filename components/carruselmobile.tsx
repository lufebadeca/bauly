"use client"

import * as React from "react"
import useEmblaCarousel, {
  type UseEmblaCarouselType as CarouselApi,
} from 'embla-carousel-react'
import type { EmblaCarouselType, EmblaOptionsType, EmblaPluginType } from 'embla-carousel'
import { ArrowLeft, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface StoreItem {
  id: string | number
  title: string
  price: number
  imageUrl: string
  discount?: number
  isNew?: boolean
}

interface StoreHotItemProps extends React.HTMLAttributes<HTMLDivElement> {
  items: StoreItem[]
  options?: EmblaOptionsType
  plugins?: EmblaPluginType[]
  showDots?: boolean
  showArrows?: boolean
}

export function CarruselMobile({
  items,
  className,
  options,
  plugins,
  showDots = true,
  showArrows = true,
  ...props
}: StoreHotItemProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      ...options,
      loop: true,
      align: 'start',
      skipSnaps: false,
      containScroll: 'trimSnaps',
      dragFree: true,
      inViewThreshold: 0.1,
    },
    plugins
  )

  const [selectedIndex, setSelectedIndex] = React.useState(0)
  const [scrollSnaps, setScrollSnaps] = React.useState<number[]>([])

  const scrollPrev = React.useCallback(
    () => emblaApi && emblaApi.scrollPrev(),
    [emblaApi]
  )

  const scrollNext = React.useCallback(
    () => emblaApi && emblaApi.scrollNext(),
    [emblaApi]
  )

  const scrollTo = React.useCallback(
    (index: number) => emblaApi && emblaApi.scrollTo(index),
    [emblaApi]
  )

  const onSelect = React.useCallback((api: EmblaCarouselType) => {
    setSelectedIndex(api.selectedScrollSnap())
  }, [])

  React.useEffect(() => {
    if (!emblaApi) return

    onSelect(emblaApi)
    setScrollSnaps(emblaApi.scrollSnapList())
    emblaApi.on('reInit', onSelect)
    emblaApi.on('select', onSelect)

    return () => {
      emblaApi.off('select', onSelect)
    }
  }, [emblaApi, onSelect])

  if (!items || items.length === 0) {
    return null
  }

  return (
    <div className={cn("relative mx-auto w-[300px]  block md:hidden", className)} {...props}>
      <div className="absolute -top-2 -right-2 z-10 w-[70px] bg-primary text-white font-extrabold text-center text-sm px-2 py-1 rounded-full transform rotate-12 border-2 border-white shadow-[0_0_25px_8px_rgba(239,68,68,1)]">
        <span className="drop-shadow-md">HOT</span>
      </div>
      <div className="overflow-hidden p-2 border-2 border-primary rounded-lg relative" ref={emblaRef}>
        <div className="flex">
          {items.map((item) => (
            <div key={item.id} className="flex-[0_0_90%] sm:flex-[0_0_90%] px-2">
              <div className="relative group bg-card rounded-lg overflow-hidden shadow-sm transition-shadow duration-300 border border-gray-200"
                style={{
                  backgroundImage: 'url(/hotborder.png)',
                  backgroundSize: '170% 120%',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  padding: 0, 
                }}
              >
                <div className="relative aspect-square overflow-hidden"
                
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full border border-primary object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {item.discount && (
                    <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-md">
                      -{item.discount}%
                    </div>
                  )}
                  {item.isNew && (
                    <div className="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-md">
                      Nuevo
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-medium text-sm text-ellipsis line-clamp-2 h-10">
                    {item.title}
                  </h3>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-bold">${item.price.toFixed(2)}</span>
                    {item.discount && (
                      <span className="text-sm text-muted-foreground line-through">
                        ${(item.price / (1 - item.discount / 100)).toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showArrows && (
        <>
          <button
            onClick={scrollPrev}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm shadow-md flex items-center justify-center hover:bg-accent transition-colors z-10"
            aria-label="Anterior"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            onClick={scrollNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm shadow-md flex items-center justify-center hover:bg-accent transition-colors z-10"
            aria-label="Siguiente"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </>
      )}

      {showDots && scrollSnaps.length > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          {scrollSnaps.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === selectedIndex ? 'bg-primary' : 'bg-muted'
              }`}
              aria-label={`Ir a la diapositiva ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}