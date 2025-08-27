"use client";

import { motion } from 'framer-motion';
import { Camera, Layers, Share2, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/context/languageContext';
import { translationsLanding } from '@/lib/translations-landing';


export function HowItWorks() {

  const { language } = useLanguage();
  const t = translationsLanding[language];

  const steps = [
    {
      icon: Camera,
      title: t.snapAndIdentify,
      description: t.snapAndIdentifyDescription,
      gradient: "from-[#FF2E87] via-[#E84E8A] to-[#FF8FB1]",
      glowColor: "group-hover:border-[#FF2E87]",
      delay: 0.2
    },
    {
      icon: Layers,
      title: t.organizeCollections,
      description: t.organizeCollectionsDescription,
      gradient: "from-[#0A1128] via-[#16213E] to-[#1F4068]",
      glowColor: "group-hover:border-[#1F4068]",
      delay: 0.4
    },
    {
      icon: Share2,
      title: t.shareConnect,
      description: t.shareConnectDescription,
      gradient: "from-[#4527A0] via-[#533483] to-[#6B49CD]",
      glowColor: "group-hover:border-[#6B49CD]",
      delay: 0.6
    }
  ];

  return (
    <section id="how-it-works" className="relative py-20 overflow-hidden bg-[#0A1128]">
      {/* Background elements */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A1128] via-[#16213E] to-[#1F4068] opacity-80"></div>
      <div className="absolute inset-0">
        <div className="absolute w-[400px] h-[400px] bg-[#FF2E87]/30 rounded-full blur-3xl top-1/2 left-1/4 transform -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
        <div className="absolute w-[350px] h-[350px] bg-[#4527A0]/30 rounded-full blur-3xl top-1/3 right-1/4 transform translate-x-1/2 -translate-y-1/2 animate-pulse delay-300"></div>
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
            <span className="bg-gradient-to-r from-[#FF2E87] to-[#E84E8A] bg-clip-text text-transparent font-semibold">{t.simpleProcess}</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl sm:text-4xl font-bold mb-4 text-white"
          >
            {t.howItWorks}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-gray-200"
          >
            {t.experienceTheFuture}
          </motion.p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 relative">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: step.delay }}
                className="relative group"
              >
                <div className={`relative z-10 p-6 rounded-2xl bg-[#0A1128]/80 backdrop-blur-sm border border-white/20 ${step.glowColor} transition-all duration-300 hover:bg-[#16213E]/80`}>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${step.gradient} p-3 mb-4 transform group-hover:scale-110 transition-transform shadow-lg`}>
                    <Icon className="w-full h-full text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-[#FF2E87] transition-colors">{step.title}</h3>
                  <p className="text-gray-200 mb-4">{step.description}</p>
                  <div className="flex items-center text-[#FF2E87] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="mr-2">{t.learnMore}</span>
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>

                {/* Card glow effect */}
                <div className={`absolute inset-0 bg-gradient-to-r ${step.gradient} rounded-2xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity`}></div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}