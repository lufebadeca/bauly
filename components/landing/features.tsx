"use client";

import { motion } from "framer-motion";
import {
  Camera,
  BookOpen,
  Share2,
  BarChart,
  MessageSquare,
  Calendar,
  Scan,
  Database,
} from "lucide-react";
import { useLanguage } from "@/context/languageContext";
import { translationsLanding } from "@/lib/translations-landing";

export function Features() {
  const { language } = useLanguage();
  const t = translationsLanding[language];

  const features = [
    {
      icon: <Camera className="h-6 w-6" />,
      title: t.aiPhotoRecognition,
      description: t.aiPhotoRecognitionDescription,
    },
    {
      icon: <Database className="h-6 w-6" />,
      title: t.customCollections,
      description: t.customCollectionsDescription,
    },
    {
      icon: <Share2 className="h-6 w-6" />,
      title: t.publicShowcases,
      description: t.publicShowCasesDescription,
    },
    {
      icon: <BarChart className="h-6 w-6" />,
      title: t.valueTracking,
      description: t.valueTrackingDescription,
    },
    {
      icon: <MessageSquare className="h-6 w-6" />,
      title: t.collectorCommunity,
      description: t.collectorCommunityDescription,
    },
    {
      icon: <Calendar className="h-6 w-6" />,
      title: t.eventsCalendar,
      description: t.eventsCalendarDescription,
    },
  ];

  return (
    <section id="features" className="py-16 md:py-24 bg-muted/50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl font-bold mb-4"
          >
            {t.powerfulFeatures}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg text-muted-foreground"
          >
            {t.everythingYouNeed}
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-card rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow border border-border"
            >
              <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center mb-4 text-primary">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
