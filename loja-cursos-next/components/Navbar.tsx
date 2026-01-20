"use client";

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { navbarVariants } from '@/lib/animations';
import { Button } from './ui/button';

const links = [
  { href: '/#cursos', label: 'Cursos' },
  { href: '/checkout', label: 'Checkout' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/admin', label: 'Admin' }
];

export function Navbar() {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <motion.header
      initial="hidden"
      animate="visible"
      variants={navbarVariants}
      className="sticky top-0 z-40 backdrop-blur-sm bg-white/80 border-b border-white/60"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-semibold text-[--slate-900]">
          Aurora Academy
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-[--slate-700] md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onMouseEnter={() => setHovered(link.href)}
              onMouseLeave={() => setHovered(null)}
              className="transition-colors duration-300 hover:text-[--slate-900]"
            >
              <span className={hovered === link.href ? 'underline underline-offset-4' : undefined}>
                {link.label}
              </span>
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Button variant="ghost" className="text-[--slate-700]">
            Entrar
          </Button>
          <Button className="hidden md:inline-flex">Criar conta</Button>
        </div>
      </div>
    </motion.header>
  );
}
