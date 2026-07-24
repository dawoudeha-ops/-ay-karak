import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { useApp, API } from "@/context/AppContext";

const GALLERY_IMAGES = [
  "https://images.unsplash.com/photo-1709548145082-04d0cde481d4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYWZlJTIwaW50ZXJpb3IlMjBkYXJrJTIwd2FybXxlbnwwfHx8fDE3ODQ4NjU0OTZ8MA&ixlib=rb-4.1.0&q=85",
  "https://images.pexels.com/photos/9781945/pexels-photo-9781945.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
  "https://images.unsplash.com/photo-1639664342827-2d68822c55c9?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NjV8MHwxfHNlYXJjaHwzfHx5ZW1lbmklMjBmb29kJTIwdHJhZGl0aW9uYWwlMjBwbGF0ZXxlbnwwfHx8fDE3ODQ4NjU1MDl8MA&ixlib=rb-4.1.0&q=85",
  "https://images.pexels.com/photos/17200361/pexels-photo-17200361.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
  "https://images.unsplash.com/photo-1651993690908-c74df3c39d5b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA3MDR8MHwxfHNlYXJjaHwxfHxjb2xkJTIwc3VtbWVyJTIwZHJpbmslMjBoaWJpc2N1cyUyMGRhcmslMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc4NDg2NTUwOXww&ixlib=rb-4.1.0&q=85",
  "https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
  "https://images.pexels.com/photos/6294248/pexels-photo-6294248.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
  "https://images.pexels.com/photos/2109099/pexels-photo-2109099.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
];

export default function Gallery() {
  const { t } = useApp();
  return (
    <div data-testid="gallery-page" className="pt-32 pb-24 min-h-screen bg-brown-deep">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="text-center mb-14">
          <span className="divider-gold">{t.sections.gallery}</span>
          <h1 className="font-display text-5xl md:text-7xl text-cream mt-5">{t.sections.galleryTitle}</h1>
        </div>
        <div className="columns-2 md:columns-3 gap-4 space-y-4">
          {GALLERY_IMAGES.map((src, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: (i % 4) * 0.05 }}
              className="break-inside-avoid overflow-hidden rounded-2xl border border-white/5"
            >
              <img src={src} alt="" loading="lazy" className="w-full object-cover hover:scale-105 transition-transform duration-700" />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function About() {
  const { t, settings, localName } = useApp();
  return (
    <div data-testid="about-page" className="pt-32 pb-24 min-h-screen bg-brown-deep">
      <div className="max-w-4xl mx-auto px-6 lg:px-10 text-center">
        <span className="divider-gold">{t.sections.story}</span>
        <h1 className="font-display text-5xl md:text-7xl text-cream mt-5">{t.sections.storyTitle}</h1>
        <p className="mt-10 text-cream/70 text-lg leading-relaxed">
          {localName(settings?.about) || t.hero.subtitle}
        </p>
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-4">
          {GALLERY_IMAGES.slice(0, 3).map((src, i) => (
            <img key={i} src={src} alt="" className="rounded-2xl aspect-[4/5] object-cover" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function Contact() {
  const { t, settings, localName, wa } = useApp();
  return (
    <div data-testid="contact-page" className="pt-32 pb-24 min-h-screen bg-brown-deep">
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="text-center mb-14">
          <span className="divider-gold">{t.sections.contact}</span>
          <h1 className="font-display text-5xl md:text-7xl text-cream mt-5">{t.sections.contactTitle}</h1>
        </div>
        <div className="grid md:grid-cols-2 gap-10">
          <div className="glass rounded-2xl p-8 space-y-5">
            <div>
              <div className="text-xs uppercase tracking-widest text-gold">{t.common.address}</div>
              <div className="text-cream mt-1">{localName(settings?.address)}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-widest text-gold">{t.common.phone}</div>
              <div className="text-cream mt-1">{settings?.phone}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-widest text-gold">Email</div>
              <div className="text-cream mt-1">{settings?.email}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-widest text-gold">{t.common.openingHours}</div>
              <div className="text-cream mt-1">{localName(settings?.working_hours)}</div>
            </div>
            <a href={wa(t.whatsapp.orderMessage)} data-testid="contact-wa" target="_blank" rel="noreferrer" className="btn-gold mt-6 w-full justify-center">
              WhatsApp
            </a>
          </div>
          <div className="rounded-2xl overflow-hidden border border-white/5 min-h-[400px]">
            <iframe
              title="map"
              src={settings?.google_maps_url}
              className="w-full h-full min-h-[400px]"
              style={{ border: 0, filter: "invert(0.9) hue-rotate(180deg) contrast(0.9) saturate(1.2)" }}
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
