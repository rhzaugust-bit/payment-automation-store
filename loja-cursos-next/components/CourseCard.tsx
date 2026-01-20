"use client";

import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Course } from '@/types/course';
import { formatCurrencyBRL, truncate } from '@/lib/utils';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { courseCardVariants } from '@/lib/animations';
import { PaymentModal } from './PaymentModal';

interface CourseCardProps {
  course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
  const [hovered, setHovered] = useState(false);
  const priceLabel = useMemo(() => formatCurrencyBRL(course.price), [course.price]);

  return (
    <motion.div
      variants={courseCardVariants}
      initial="hidden"
      animate="visible"
      whileHover={{
        scale: 1.05,
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
        transition: { duration: 0.3 }
      }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="group"
    >
      <Card className="h-full">
        <CardHeader className="space-y-4">
          <div className="relative overflow-hidden rounded-2xl border border-white/60">
            <Image
              src={course.thumbnail}
              alt={course.title}
              width={520}
              height={320}
              className="aspect-[5/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute left-4 top-4 rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-[--slate-700] backdrop-blur">
              {course.category}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.28em] text-[--slate-500]">
            <span>{course.level}</span>
            <span>{course.duration}</span>
          </div>
          <CardTitle>{course.title}</CardTitle>
          <CardDescription>{truncate(course.description, 140)}</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between text-sm text-[--slate-700]">
          <span className="font-semibold text-[--slate-900]">{priceLabel}</span>
          <span>{hovered ? 'Pagamento instantâneo' : 'Pix + Boleto'}</span>
        </CardContent>
        <CardFooter className="gap-3">
          <Button size="sm" className="px-5" asChild>
            <Link href={`/courses/${course.slug}`}>Ver detalhes</Link>
          </Button>
          <PaymentModal course={course} />
        </CardFooter>
      </Card>
    </motion.div>
  );
}
