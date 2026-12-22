import React from 'react';
import { motion } from 'framer-motion';
import { Hero } from '../components/Hero';
import { FeaturedProperties } from '../components/FeaturedProperties';
import { Categories } from '../components/Categories';
import { PropertyShowcase } from '../components/PropertyShowcase';
import { WhyChooseUs } from '../components/WhyChooseUs';
import { Agents } from '../components/Agents';
import { Testimonials } from '../components/Testimonials';
import { Statistics } from '../components/Statistics';
import { CtaSection } from '../components/CtaSection';

export const HomePage: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Hero />
      <FeaturedProperties />
      <Categories />
      <PropertyShowcase />
      <WhyChooseUs />
      <Agents />
      <Testimonials />
      <Statistics />
      <CtaSection />
    </motion.div>
  );
};
