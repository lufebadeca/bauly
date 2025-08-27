"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { ChevronRight, Sparkles } from 'lucide-react';
import { useLanguage } from '@/context/languageContext';
import { translationsLanding } from '@/lib/translations-landing';

export function Hero() {
  const { language } = useLanguage();
  const t = translationsLanding[language];
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="relative w-full min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#1A1A2E] via-[#16213E] to-[#0F3460]">
      {/* Animated background elements */}
      <div className="absolute inset-0 w-full overflow-hidden">
        <div className="absolute w-[500px] h-[500px] bg-[#E84E8A]/30 rounded-full blur-3xl -top-32 -right-32 animate-pulse"></div>
        <div className="absolute w-[400px] h-[400px] bg-[#0F3460]/40 rounded-full blur-3xl -bottom-32 -left-32 animate-pulse delay-300"></div>
        <div className="absolute w-[300px] h-[300px] bg-[#533483]/30 rounded-full blur-2xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse delay-700"></div>
      </div>

      {/* Content grid */}
      <div className="w-full max-w-[1200px] mx-auto px-4 md:px-6 py-12 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
        {/* Text content */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: isVisible ? 1 : 0, x: isVisible ? 0 : -50 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-white space-y-6"
        >
          <h1 className="text-4xl md:text-5xl font-bold leading-tight">
            {t.discover}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E84E8A] to-[#FF8FB1] block mt-3">
              {t.uniqueCollections}
            </span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-xl">
            {t.join}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <Button
              size="lg"
              className="bg-[#E84E8A] text-white hover:bg-[#FF8FB1] transform hover:scale-105 transition-all duration-300 group h-12 px-6"
              asChild
            >
              <Link href="/sign-up">
                {t.getStarted}
                <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button
              size="lg"
              className="bg-[#E84E8A] text-white hover:bg-[#FF8FB1] transform hover:scale-105 transition-all duration-300 group h-12 px-6"
              asChild
            >
              <Link href="/explore">
                {t.exploreCollections}
                <Sparkles className="ml-2 w-5 h-5 group-hover:rotate-12 transition-transform" />
              </Link>
            </Button>
          </div>
        </motion.div>

        {/* Featured product/image */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: isVisible ? 1 : 0, y: isVisible ? 0 : 50 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="relative w-full max-w-xl mx-auto lg:ml-auto"
        >
          <div className="relative w-full aspect-square">
            {/* Decorative ring */}
            <div className="absolute inset-0 rounded-full border-4 border-[#E84E8A]/20 animate-[spin_20s_linear_infinite]"></div>

            {/* Product image container */}
            <div className="absolute inset-6 bg-gradient-to-br from-[#16213E]/80 to-[#0F3460]/90 backdrop-blur-xl rounded-3xl p-6 transform rotate-3 hover:rotate-0 transition-transform duration-500 border border-[#E84E8A]/20">
              <div className="relative w-full h-full rounded-2xl overflow-hidden">
                <Image
                  src="/featured-collection.jpeg"
                  alt="Featured Collection"
                  fill
                  className="object-cover"
                  priority
                />
                {/* Glare effect */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-[#E84E8A]/10 to-transparent opacity-75"></div>
              </div>
            </div>

            {/* Tech specs */}
            <div className="absolute -right-4 top-1/4 bg-[#16213E]/80 backdrop-blur-md rounded-lg p-4 transform hover:scale-105 transition-transform border border-[#E84E8A]/20">
              <p className="text-[#E84E8A] font-medium">{t.featuredCollection}</p>
              <p className="text-gray-300 text-sm">256 Items • 12k Views</p>
            </div>

            {/* Floating badge */}
            <div className="absolute -left-4 bottom-1/4 bg-[#E84E8A] rounded-lg p-3 shadow-lg transform hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}