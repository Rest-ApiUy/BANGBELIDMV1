"use client";

import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation, EffectFade } from "swiper/modules";

// Import Swiper styles
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/effect-fade";

interface Banner {
  id: number | string;
  image: string;
  title?: string;
  subtitle?: string;
}

interface BannerCarouselProps {
  webName: string;
  banners?: Banner[];
}

export default function BannerCarousel({ webName, banners = [] }: BannerCarouselProps) {
  if (!banners || banners.length === 0) return null;

  return (
    <div className="relative w-full h-[400px] md:h-[500px] overflow-hidden bg-black/40 group">
      <Swiper
        spaceBetween={0}
        centeredSlides={true}
        effect={"fade"}
        autoplay={{
          delay: 3500,
          disableOnInteraction: false,
        }}
        pagination={{
          clickable: true,
          dynamicBullets: true,
        }}
        navigation={{
          nextEl: '.custom-next',
          prevEl: '.custom-prev',
        }}
        modules={[Autoplay, Pagination, Navigation, EffectFade]}
        className="w-full h-full mySwiper"
      >
        {banners.map((banner) => (
          <SwiperSlide key={banner.id}>
            <div className="relative w-full h-full flex items-center justify-center">
              <div className="absolute inset-0 z-0 bg-dark-bg">
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-dark-bg/50 to-transparent"></div>
              </div>

              <div className="relative z-10 container mx-auto px-4 h-full flex flex-col justify-center items-center text-center">
                <h1 className="text-4xl md:text-6xl font-black text-white italic mb-2 tracking-wider drop-shadow-lg">
                  {banner.title}
                  <br />
                  <span className="text-primary">{banner.subtitle}</span>
                </h1>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
      
      {/* Custom Navigation Buttons */}
      <div className="custom-prev absolute left-4 sm:left-8 md:left-12 lg:left-20 top-1/2 -translate-y-1/2 z-20 w-12 h-12 flex items-center justify-center rounded-full bg-black/50 border border-white/20 text-white cursor-pointer backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-primary hover:text-dark-bg hover:border-primary hover:scale-110 shadow-lg hover:shadow-primary/50">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
      </div>
      
      <div className="custom-next absolute right-4 sm:right-8 md:right-12 lg:right-20 top-1/2 -translate-y-1/2 z-20 w-12 h-12 flex items-center justify-center rounded-full bg-black/50 border border-white/20 text-white cursor-pointer backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-primary hover:text-dark-bg hover:border-primary hover:scale-110 shadow-lg hover:shadow-primary/50">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
      </div>

      {/* Custom Styles for Swiper Pagination */}
      <style jsx global>{`
        .swiper-pagination-bullet {
          background-color: white !important;
          opacity: 0.5;
        }
        .swiper-pagination-bullet-active {
          background-color: #00e5ff !important;
          opacity: 1;
          box-shadow: 0 0 10px rgba(253, 179, 20, 0.5);
        }
        /* Hide the default swiper navigation buttons completely just in case */
        .swiper-button-next,
        .swiper-button-prev {
          display: none !important;
        }
        /* Disable clicks on disabled custom buttons */
        .swiper-button-disabled {
          opacity: 0 !important;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
