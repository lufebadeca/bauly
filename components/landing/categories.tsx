"use client";

import { motion } from 'framer-motion';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '@/context/languageContext';
import { translationsLanding } from '@/lib/translations-landing';
import { categories } from '@/utils/categories/categories';

export function Categories() {
  const { language } = useLanguage();
  const t = translationsLanding[language];

  return (
    <section id="categories" className="relative py-20 overflow-hidden bg-[#0A1128]">
      {/* Background elements */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A1128] via-[#16213E] to-[#1F4068] opacity-80"></div>
      <div className="absolute inset-0">
        <div className="absolute w-[500px] h-[500px] bg-[#FF2E87]/20 rounded-full blur-3xl -top-1/4 -right-1/4 animate-pulse"></div>
        <div className="absolute w-[400px] h-[400px] bg-[#4527A0]/20 rounded-full blur-3xl -bottom-1/4 -left-1/4 animate-pulse delay-300"></div>
      </div>

      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-block mb-4 px-6 py-2 rounded-full bg-gradient-to-r from-[#FF2E87]/20 to-[#E84E8A]/20 backdrop-blur-sm border border-[#FF2E87]/30"
          >
            <span className="bg-gradient-to-r from-[#FF2E87] to-[#E84E8A] bg-clip-text text-transparent font-semibold">
              {t.popularCollections}
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl sm:text-4xl font-bold mb-4 text-white"
          >
            {t.discoverPassion}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-gray-200"
          >
            {t.joinCommunities}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((category, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group relative"
            >
              <div className="relative aspect-[16/9] rounded-2xl overflow-hidden">
                <img
                  src={category.image}
                  alt={category.name}

                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${category.gradient} opacity-60`}></div>

                {/* Content overlay */}
                <div className="absolute inset-0 p-6 flex flex-col justify-end">
                  <h3 className="text-2xl font-bold text-white mb-2">{category.title[language]}</h3>
                  <p className="text-gray-200 mb-4">{category.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-white/90 text-sm">1.5K+ items</span>
                    <button className="flex items-center text-white hover:text-[#FF2E87] transition-colors">
                      <span className="mr-2 text-sm font-medium">Explore</span>
                      <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
