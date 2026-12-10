"use client";

import { motion, Variants } from "framer-motion";

function VisionDoodle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {/* Upper lid */}
      <path d="M 15 50 Q 50 15 85 50" />
      {/* Lower lid */}
      <path d="M 15 50 Q 50 85 85 50" />
      {/* Iris circle */}
      <path d="M 50 35 C 58.3 35, 65 41.7, 65 50 C 65 58.3, 58.3 65, 50 65 C 41.7 65, 35 58.3, 35 50 C 35 41.7, 41.7 35, 50 35 Z" />
      {/* Pupil (shining) */}
      <path d="M 50 45 C 52.8 45, 55 47.2, 55 50 C 55 52.8, 52.8 55, 50 55 C 47.2 55, 45 52.8, 45 50 C 45 47.2, 47.2 45, 50 45 Z" fill="currentColor" />
      {/* Vision rays outside */}
      <path d="M 50 10 L 50 20" />
      <path d="M 20 20 L 28 28" />
      <path d="M 80 20 L 72 28" />
    </svg>
  );
}

function MissionDoodle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      {/* Outer target ring */}
      <path d="M 50 15 C 69.3 15, 85 30.7, 85 50 C 85 69.3, 69.3 85, 50 85 C 30.7 85, 15 69.3, 15 50 C 15 30.7, 30.7 15, 50 15 Z" />
      {/* Inner target ring */}
      <path d="M 50 30 C 61 30, 70 39, 70 50 C 70 61, 61 70, 50 70 C 39 70, 30 61, 30 50 C 30 39, 39 30, 50 30 Z" />
      {/* Bullseye center */}
      <circle cx="50" cy="50" r="8" fill="currentColor" />
      {/* Arrow hitting the bullseye */}
      <path d="M 80 20 L 55 45" strokeWidth="2.5" />
      {/* Arrow fletching */}
      <path d="M 82 15 L 75 22" />
      <path d="M 85 18 L 78 25" />
      {/* Arrow tip impact lines */}
      <path d="M 53 38 L 57 41" />
      <path d="M 45 47 L 48 51" />
    </svg>
  );
}

function DecorativeSwirl({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
      <path d="M 10 50 C 20 20, 50 20, 50 50 C 50 80, 80 80, 90 50 Q 95 30 85 20" />
      <path d="M 80 25 L 85 20 L 90 27" />
    </svg>
  );
}

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: "easeOut",
    },
  },
};

const doodleVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8, rotate: -15 },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { type: "spring", stiffness: 80, damping: 15, delay: 0.4 },
  },
};

export default function LeapVisionMission() {
  return (
    <section
      className="py-12 md:py-16 bg-[#FAFAF5] text-[#0B1F3A] px-6 md:px-12 relative overflow-hidden border-b border-[#0B1F3A]/5"
    >
      {/* Subtle ambient blur */}
      <div className="absolute top-1/2 left-10 -translate-y-1/2 w-64 h-64 bg-[#C8A24B]/3 rounded-full blur-[70px] pointer-events-none" />

      {/* Decorative Swirl Doodle in Background */}
      <motion.div
        variants={doodleVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="absolute right-8 top-6 w-24 h-24 text-gold/20 pointer-events-none select-none hidden lg:block"
      >
        <DecorativeSwirl className="w-full h-full" />
      </motion.div>

      <div className="max-w-5xl mx-auto">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          transition={{ staggerChildren: 0.15 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12"
        >
          {/* Vision Card */}
          <motion.div
            variants={cardVariants}
            className="bg-white p-8 md:p-10 rounded-[2.5rem] border border-[#0B1F3A]/5 hover:border-gold/30 hover:shadow-lg transition-all duration-500 flex flex-col justify-between relative overflow-hidden group shadow-sm shadow-[#0B1F3A]/5"
          >
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-gold/5 rounded-full blur-xl group-hover:bg-gold/10 transition-all duration-500" />
            <div>
              {/* Icon Box with Hand-drawn Doodle */}
              <div className="bg-[#0B1F3A] text-gold p-2.5 rounded-2xl w-12 h-12 flex items-center justify-center mb-6 shadow-md shadow-[#0B1F3A]/10">
                <VisionDoodle className="w-7 h-7" />
              </div>
              <span className="font-body text-[10px] uppercase tracking-[0.25em] text-gold font-bold mb-2.5 block">
                Our Future State
              </span>
              <h3 className="font-display font-light text-3xl md:text-4xl text-[#0B1F3A] mb-4">
                Vision
              </h3>
              <p className="font-display font-light text-lg md:text-xl text-[#0B1F3A]/80 leading-relaxed italic">
                &ldquo;To create a world where every young person thrives, empowered to shine in their unique brilliance.&rdquo;
              </p>
            </div>
          </motion.div>

          {/* Mission Card */}
          <motion.div
            variants={cardVariants}
            className="bg-white p-8 md:p-10 rounded-[2.5rem] border border-[#0B1F3A]/5 hover:border-gold/30 hover:shadow-lg transition-all duration-500 flex flex-col justify-between relative overflow-hidden group shadow-sm shadow-[#0B1F3A]/5"
          >
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-gold/5 rounded-full blur-xl group-hover:bg-gold/10 transition-all duration-500" />
            <div>
              {/* Icon Box with Hand-drawn Doodle */}
              <div className="bg-[#0B1F3A] text-gold p-2.5 rounded-2xl w-12 h-12 flex items-center justify-center mb-6 shadow-md shadow-[#0B1F3A]/10">
                <MissionDoodle className="w-7 h-7" />
              </div>
              <span className="font-body text-[10px] uppercase tracking-[0.25em] text-gold font-bold mb-2.5 block">
                Our Daily Calling
              </span>
              <h3 className="font-display font-light text-3xl md:text-4xl text-[#0B1F3A] mb-4">
                Mission
              </h3>
              <p className="font-body text-base text-[#0B1F3A]/70 leading-relaxed">
                To provide the support, education, and opportunities that help young people unlock their potentials, rise above challenges, lead with purpose, and make a difference in their communities.
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
