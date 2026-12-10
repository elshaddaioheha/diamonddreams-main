"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import FadeIn from "@/components/global/FadeIn";
import TaglineCarousel from "@/components/global/TaglineCarousel";

const Hero = () => {
    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20 pb-32 px-6">
            {/* Static Background Gradients — replaces the two infinite animated orbs */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[10%] -left-[5%] w-[40%] h-[40%] bg-accent/20 rounded-full blur-3xl" />
                <div className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] bg-secondary/10 rounded-full blur-3xl" />
            </div>

            <div className="relative z-10 max-w-5xl mx-auto text-center">
                {/* Logo — FadeIn with delay=0; priority keeps the image itself eager-loaded */}
                <FadeIn delay={0} className="relative w-32 h-32 mx-auto mb-8">
                    <Image src="/dd-hero-logo.png" alt="Diamond Dreams Bridal Logo" width={128} height={128} priority className="object-contain" />
                </FadeIn>
                <TaglineCarousel />
                <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">
                    Welcome to Diamond Dreams Bridal
                </h1>
                <p className="text-lg text-muted-foreground mb-8">
                    Your journey to a beautiful future starts here.
                </p>
                <Link href="#collection" className="inline-block bg-accent text-primary hover:bg-accent/90 py-3 px-6 rounded-full font-semibold transition-colors">
                    Shop Now
                </Link>
            </div>
        </section>
    );
};

export default Hero;
