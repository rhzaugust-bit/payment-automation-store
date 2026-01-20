"use client";

import { useCallback, useMemo, useState } from 'react';
import { Course } from '@/types/course';

export interface CartItem {
  course: Course;
  quantity: number;
}

export function useCart(initialCourse?: Course) {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (!initialCourse) return [];
    return [{ course: initialCourse, quantity: 1 }];
  });

  const addCourse = useCallback((course: Course) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.course.id === course.id);
      if (existing) {
        return prev.map((item) =>
          item.course.id === course.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { course, quantity: 1 }];
    });
  }, []);

  const removeCourse = useCallback((courseId: string) => {
    setItems((prev) => prev.filter((item) => item.course.id !== courseId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const total = useMemo(
    () =>
      items.reduce((acc, item) => acc + item.course.price * item.quantity, 0),
    [items]
  );

  const totalItems = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  return {
    items,
    total,
    totalItems,
    addCourse,
    removeCourse,
    clearCart
  };
}
