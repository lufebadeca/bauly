"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useLanguage } from "@/context/languageContext";
import { translationsLanding } from "@/lib/translations-landing";

export function CTA() {
  const { language } = useLanguage();
  const t = translationsLanding[language];

  return (
    <section className="relative py-20 overflow-hidden">
      <div className="container px-4 mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative rounded-3xl overflow-hidden"
        >
          {/* Background container */}
          <div className="absolute inset-0 z-0">
            {/* Multiple gradient layers for depth */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-secondary/90 to-accent/90"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/30"></div>

            {/* Image with enhanced blend mode */}
            <img
              src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1920"
              alt="Collection background"
              className="w-full h-full object-cover mix-blend-overlay opacity-90"
            />
          </div>

          {/* Content with enhanced backdrop blur */}
          <div className="relative z-10 py-20 px-6 sm:py-28 sm:px-12 text-center text-white backdrop-blur-sm">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-white/90 to-white/80"
            >
              {t.ready}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto mb-10"
            >
              {t.joinTriasure}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/sign-up">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 shadow-lg hover:shadow-xl transition-all duration-300">
                  {t.getStartedFree} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              {/* <Link href="/sign-in">
                <Button
                  size="lg"
                  variant="outline"
                  className="text-white border-2 border-white/80 bg-white/5 hover:bg-white/20 hover:border-white shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  View Pricing
                </Button>
              </Link> */}
            </motion.div>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="mt-6 text-sm text-white/80"
            >
              {/* {t.noCreditCard} */}
            </motion.p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}