"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { heroSlides } from "@/lib/site-data";

export function CampaignCarousel() {
  const [api, setApi] = useState<CarouselApi>();
  const [activeSlide, setActiveSlide] = useState(0);
  const handleApi = useCallback((carouselApi: CarouselApi) => setApi(carouselApi), []);

  useEffect(() => {
    if (!api) return;
    const updateActiveSlide = () => setActiveSlide(api.selectedScrollSnap());
    api.on("select", updateActiveSlide);
    return () => {
      api.off("select", updateActiveSlide);
    };
  }, [api]);

  useEffect(() => {
    if (!api || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") api.scrollNext();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [api]);

  return (
    <Carousel aria-label="BDMR featured campaigns" className="relative" opts={{ loop: true, align: "start" }} setApi={handleApi}>
      <CarouselContent className="ml-0">
        {heroSlides.map((slide, index) => (
          <CarouselItem className="pl-0" key={slide.eyebrow}>
            <div className="relative isolate flex min-h-[510px] items-start overflow-hidden px-5 pb-32 pt-12 text-white sm:min-h-[570px] sm:px-10 sm:pt-16 lg:min-h-[570px] lg:px-[7%] lg:pt-16">
              <Image src={slide.image} alt="" fill sizes="100vw" priority={index === 0} className="object-cover object-center" />
              <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#07121d]/95 via-[#07121d]/65 to-[#07121d]/10" />
              <div className="absolute inset-x-0 bottom-0 z-[1] h-1/3 bg-gradient-to-t from-[#07121d]/60 to-transparent" />
              <div className="relative z-10 max-w-[470px]">
                <p className="mb-3 text-[10px] font-semibold tracking-[0.32em] text-white sm:text-xs">{slide.eyebrow}</p>
                {index === 0 ? (
                  <h1 className="text-[clamp(2.8rem,7vw,5.3rem)] font-black italic leading-[0.91] tracking-[-0.065em]">
                    {slide.title}<br /><span className="text-red-500">{slide.highlight}</span><br />{slide.ending}
                  </h1>
                ) : (
                  <h2 className="text-[clamp(2.8rem,7vw,5.3rem)] font-black italic leading-[0.91] tracking-[-0.065em]">
                    {slide.title}<br /><span className="text-red-500">{slide.highlight}</span><br />{slide.ending}
                  </h2>
                )}
                <p className="mt-4 max-w-[335px] text-sm leading-snug text-white/90 sm:text-base">{slide.description}</p>
                <Button className="mt-5 h-11 rounded-full bg-red-600 px-7 text-sm font-bold text-white hover:bg-red-700" render={<Link href={slide.href} />}>
                  {slide.cta}<ArrowRight size={17} />
                </Button>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="inset-y-auto left-4 top-1/2 z-20 hidden -translate-y-1/2 border-white/30 bg-white/10 text-white hover:bg-white/20 sm:flex" variant="outline" />
      <CarouselNext className="inset-y-auto right-4 top-1/2 z-20 hidden -translate-y-1/2 border-white/30 bg-white/10 text-white hover:bg-white/20 sm:flex" variant="outline" />
      <div className="absolute bottom-[94px] left-1/2 z-20 flex -translate-x-1/2 gap-2.5 sm:bottom-[112px]">
        {heroSlides.map((slide, index) => (
          <button
            aria-label={"Show campaign " + (index + 1) + ": " + slide.eyebrow}
            aria-current={activeSlide === index ? "true" : undefined}
            className={"h-3 rounded-full transition-all " + (activeSlide === index ? "w-5 bg-red-600" : "w-3 bg-white/50 hover:bg-white/80")}
            key={slide.eyebrow}
            onClick={() => api?.scrollTo(index)}
            type="button"
          />
        ))}
      </div>
    </Carousel>
  );
}
