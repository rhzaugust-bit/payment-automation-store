"use client";

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { formatCurrencyBRL } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { heroVariants } from '@/lib/animations';
import type { Payment } from '@/types/payment';

export default function PaymentSuccessPage() {
  const params = useSearchParams();
  const paymentId = params.get('id');
  const router = useRouter();
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!paymentId) return;
    let cancelled = false;
    const fetchPayment = async () => {
      try {
        const response = await fetch(`/payments/api/pix?id=${paymentId}`);
        if (!response.ok) throw new Error('PAYMENT_NOT_FOUND');
        const data: Payment = await response.json();
        if (!cancelled) {
          setPayment(data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchPayment();
    return () => {
      cancelled = true;
    };
  }, [paymentId]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      router.push('/dashboard');
    }, 12000);
    return () => clearTimeout(timeout);
  }, [router]);

  const courseName = useMemo(() => payment?.courseTitle ?? 'Curso Premium Aurora', [payment?.courseTitle]);
  const amountLabel = useMemo(() => (payment ? formatCurrencyBRL(payment.amount) : '—'), [payment]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[--slate-50] px-6 py-24">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={heroVariants}
        className="max-w-xl rounded-[32px] border border-white/70 bg-white/90 p-12 text-center shadow-[var(--shadow-strong)] backdrop-blur-xl"
      >
        <motion.span className="text-xs uppercase tracking-[0.32em] text-[--slate-500]">
          Pagamento confirmado
        </motion.span>
        <motion.h1 className="mt-4 text-3xl font-semibold text-[--slate-900]">
          Pix processado com sucesso
        </motion.h1>
        <motion.p className="mt-2 text-sm text-[--slate-600]">
          Recebemos a confirmação do PSP. Seu acesso premium foi liberado imediatamente.
        </motion.p>

        <div className="mt-8 rounded-[24px] border border-white/60 bg-white/95 p-6 text-left text-sm text-[--slate-600]">
          <div className="flex items-center justify-between">
            <span>Pagamento</span>
            <span className="font-medium text-[--slate-900]">{paymentId ?? 'N/A'}</span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span>Curso</span>
            <span className="font-medium text-[--slate-900]">{courseName}</span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span>Valor</span>
            <span className="font-medium text-[--slate-900]">{amountLabel}</span>
          </div>
        </div>

        {loading && <p className="mt-6 text-xs uppercase tracking-[0.32em] text-[--slate-400]">Validando pagamento…</p>}

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href="/dashboard">Ir para o dashboard</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href={payment ? `/courses/${payment.courseId}` : '/courses'}>Explorar materiais</Link>
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
