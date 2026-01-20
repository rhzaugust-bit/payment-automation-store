"use client";

import { motion } from 'framer-motion';
import { Button } from './ui/button';
import { heroVariants, heroChild } from '@/lib/animations';

export function Hero() {
  return (
    <section className="relative mx-auto flex max-w-6xl flex-col gap-8 px-6 pb-16 pt-24 md:pt-28">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={heroVariants}
        className="flex flex-col gap-6"
      >
        <motion.span variants={heroChild} className="text-sm font-semibold uppercase tracking-[0.32em] text-[--slate-500]">
          Aurora Academy
        </motion.span>
        <motion.h1
          variants={heroChild}
          className="max-w-3xl text-4xl font-semibold tracking-tight text-[--slate-900] md:text-5xl"
        >
          Cursos premium com experiência Apple-grade e pagamentos instantâneos via Pix.
        </motion.h1>
        <motion.p
          variants={heroChild}
          className="max-w-2xl text-lg text-[--slate-500] md:text-xl"
        >
          Domine tecnologias modernas, automação financeira e design impecável com uma plataforma criada para empresas exigentes e times de alta performance.
        </motion.p>
        <motion.div variants={heroChild} className="flex flex-col items-start gap-3 sm:flex-row">
          <Button size="lg" className="px-8" asChild>
            <a href="#cursos">Explorar cursos</a>
          </Button>
          <Button variant="ghost" size="lg" className="text-[--slate-700]" asChild>
            <a href="/checkout">Começar agora</a>
          </Button>
        </motion.div>
      </motion.div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {["Pix instantâneo", "Conteúdo atualizado", "Mentoria dedicada"].map((feature) => (
          <motion.div
            key={feature}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="rounded-3xl border border-white/60 bg-white/70 px-6 py-5 text-sm text-[--slate-500] backdrop-blur-xl shadow-[var(--shadow-soft)]"
          >
            {feature}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
