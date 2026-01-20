"use client";

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { courses } from '@/lib/courses';
import { formatCurrencyBRL } from '@/lib/utils';
import { Course } from '@/types/course';
import { useCart } from '@/hooks/useCart';
import { usePayment } from '@/hooks/usePayment';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { checkoutVariants } from '@/lib/animations';

function CourseSummary({ course }: { course: Course }) {
  return (
    <div className="rounded-[28px] border border-white/60 bg-white/80 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl">
      <h2 className="text-lg font-semibold text-[--slate-900]">Resumo do curso</h2>
      <p className="mt-2 text-sm text-[--slate-600]">{course.title}</p>
      <p className="mt-4 text-sm text-[--slate-500]">Valor à vista Pix</p>
      <p className="text-2xl font-semibold text-[--slate-900]">{formatCurrencyBRL(course.price)}</p>
      <dl className="mt-4 space-y-2 text-xs text-[--slate-600]">
        <div className="flex items-center justify-between">
          <dt>Categoria</dt>
          <dd>{course.category}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt>Nível</dt>
          <dd>{course.level}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt>Carga horária</dt>
          <dd>{course.duration}</dd>
        </div>
      </dl>
    </div>
  );
}

function PaymentProgress({ secondsLeft, progress }: { secondsLeft: number; progress: number }) {
  return (
    <div className="mt-6 space-y-2">
      <div className="flex items-center justify-between text-xs text-[--slate-600]">
        <span>Tempo restante para pagamento</span>
        <span>{secondsLeft}s</span>
      </div>
      <div className="h-2 rounded-full bg-[rgba(148,163,184,0.15)]">
        <div
          className="h-full rounded-full bg-[--slate-900] transition-[width] duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const params = useSearchParams();
  const router = useRouter();
  const courseSlug = params.get('course');
  const course = useMemo(() => courses.find((item) => item.slug === courseSlug) ?? courses[0], [courseSlug]);
  const { addCourse } = useCart(course);
  const payment = usePayment();

  useEffect(() => {
    addCourse(course);
  }, [course, addCourse]);

  useEffect(() => {
    if (payment.payment?.status === 'confirmed') {
      router.push(`/payment-success?id=${payment.payment.id}`);
    }
    if (payment.payment?.status === 'expired' || payment.payment?.status === 'failed') {
      router.push(`/payment-failure?id=${payment.payment.id}`);
    }
  }, [payment.payment, router]);

  return (
    <div className="min-h-screen bg-[--slate-50]">
      <main className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-16">
        <motion.section initial="hidden" animate="visible" variants={checkoutVariants} className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-[32px] border border-white/70 bg-white/80 p-10 shadow-[var(--shadow-strong)] backdrop-blur-xl">
            <h1 className="text-3xl font-semibold text-[--slate-900]">Checkout Pix</h1>
            <p className="mt-2 text-sm text-[--slate-600]">Finalize com pagamento instantâneo via Pix.</p>

            <div className="mt-8 space-y-6">
              {!payment.payment && !payment.isLoading && (
                <Button size="lg" className="px-8" onClick={() => payment.startPayment({ courseSlug: course.slug })}>
                  Gerar QR Code Pix
                </Button>
              )}

              {payment.isLoading && <p className="text-sm text-[--slate-600]">Gerando cobrança Pix…</p>}

              {payment.payment && (
                <div className="space-y-6">
                  <div className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl">
                    <h2 className="text-lg font-semibold text-[--slate-900]">QR Code Pix</h2>
                    <p className="mt-2 text-sm text-[--slate-600]">
                      Escaneie com seu app bancário. O QR expira em 5 minutos.
                    </p>
                    <div className="mt-6 rounded-3xl border border-white/60 bg-white/90 p-6">
                      <div className="rounded-2xl bg-white/95 p-4">
                        <div
                          className="aspect-square w-full rounded-xl border border-[rgba(15,23,42,0.08)]"
                          dangerouslySetInnerHTML={{ __html: payment.payment.pix.qrCodeSvg }}
                        />
                      </div>
                      <PaymentProgress secondsLeft={payment.secondsLeft} progress={payment.progress} />
                    </div>
                  </div>

                  <div className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl">
                    <h2 className="text-lg font-semibold text-[--slate-900]">Copia e Cola</h2>
                    <p className="mt-2 text-sm text-[--slate-600]">
                      Copie o código abaixo para pagamento manual.
                    </p>
                    <textarea
                      className="mt-4 h-32 w-full rounded-2xl border border-[rgba(15,23,42,0.08)] bg-white/90 p-4 text-sm text-[--slate-700]"
                      value={payment.payment.pix.copiaECola}
                      readOnly
                    />
                    <Button
                      variant="secondary"
                      className="mt-4"
                      onClick={() => navigator.clipboard.writeText(payment.payment?.pix.copiaECola ?? '')}
                    >
                      Copiar código
                    </Button>
                  </div>
                </div>
              )}

              {payment.error && <p className="text-sm text-[#e5484d]">{payment.error}</p>}
            </div>
          </div>

          <CourseSummary course={course} />
        </motion.section>
      </main>
    </div>
  );
}
