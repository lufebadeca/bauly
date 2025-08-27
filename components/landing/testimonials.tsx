"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/languageContext";
import { translationsLanding } from "@/lib/translations-landing";

export function Testimonials() {
  const { language } = useLanguage();
  const t = translationsLanding[language];

  const testimonials = [
    {
      quote: t.vynilTestimonials,
      author: "Michael J.",
      role: t.vynilCollector,
      avatar: "MJ",
    },
    {
      quote: t.comicTestimonials,
      author: "Sarah T.",
      role: t.comicCollector,
      avatar: "ST",
    },
    {
      quote: t.tradingCardTestimonials,
      author: "David L.",
      role: t.tradingCardCollector,
      avatar: "DL",
    },
    {
      quote: t.vintageTechTestimonials,
      author: "Emma R.",
      role: t.vintageTechCollector,
      avatar: "ER",
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl font-bold mb-4"
          >
            {t.lovedbyCollectors}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg text-muted-foreground"
          >
            {t.joinThousand}
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card
                className={cn(
                  "h-full transition-all hover:shadow-md",
                  index % 2 === 0 ? "border-primary/20" : "border-secondary/20"
                )}
              >
                <CardContent className="p-6">
                  <div className="flex flex-col h-full">
                    <blockquote className="text-lg italic mb-6">
                      "{testimonial.quote}"
                    </blockquote>
                    <div className="mt-auto flex items-center">
                      <Avatar className="mr-3 h-10 w-10">
                        <AvatarFallback
                          className={cn(
                            index % 2 === 0
                              ? "bg-primary/10 text-primary"
                              : "bg-secondary/10 text-secondary"
                          )}
                        >
                          {testimonial.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{testimonial.author}</p>
                        <p className="text-sm text-muted-foreground">
                          {testimonial.role}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
