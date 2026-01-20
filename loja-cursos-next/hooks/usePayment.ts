"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Payment } from '@/types/payment';
import { PAYMENT_TOTAL_SECONDS } from '@/lib/constants';

interface StartPaymentInput {
  courseSlug: string;
}

interface UsePaymentState {
  payment: Payment | null;
  secondsLeft: number;
  isLoading: boolean;
  error: string | null;
}

const POLL_INTERVAL_MS = 4000;

export function usePayment() {
  const [state, setState] = useState<UsePaymentState>({
    payment: null,
    secondsLeft: PAYMENT_TOTAL_SECONDS,
    isLoading: false,
    error: null
  });

  const pollRef = useRef<NodeJS.Timeout | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const paymentIdRef = useRef<string | null>(null);

  const clearTimers = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const fetchStatus = useCallback(async (paymentId: string) => {
    try {
      const response = await fetch(`/payments/api/pix?id=${paymentId}`);
      if (!response.ok) return;
      const result: Payment = await response.json();
      paymentIdRef.current = result.id;
      setState((prev) => ({
        ...prev,
        payment: result,
        error: null
      }));
      if (['confirmed', 'failed', 'expired'].includes(result.status)) {
        clearTimers();
      }
    } catch (err) {
      console.error(err);
    }
  }, [clearTimers]);

  const startTimer = useCallback((expiresAt: string) => {
    const expiryMs = new Date(expiresAt).getTime();
    timerRef.current = setInterval(() => {
      setState((prev) => {
        if (!prev.payment) return prev;
        const msLeft = Math.max(0, expiryMs - Date.now());
        const secondsLeft = Math.ceil(msLeft / 1000);
        if (secondsLeft <= 0) {
          clearTimers();
          if (paymentIdRef.current && prev.payment.status === 'pending') {
            fetch('/payments/api/pix', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: paymentIdRef.current, status: 'expired' })
            }).catch(() => {});
          }
          return {
            ...prev,
            secondsLeft: 0,
            payment: { ...prev.payment, status: prev.payment.status === 'pending' ? 'expired' : prev.payment.status }
          };
        }
        return { ...prev, secondsLeft };
      });
    }, 1000);
  }, [clearTimers]);

  const startPolling = useCallback((paymentId: string) => {
    pollRef.current = setInterval(() => {
      fetchStatus(paymentId);
    }, POLL_INTERVAL_MS);
  }, [fetchStatus]);

  const startPayment = useCallback(async ({ courseSlug }: StartPaymentInput) => {
    setState({ payment: null, secondsLeft: PAYMENT_TOTAL_SECONDS, isLoading: true, error: null });
    clearTimers();
    paymentIdRef.current = null;
    try {
      const response = await fetch('/payments/api/pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseSlug })
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || 'Não foi possível iniciar o pagamento Pix.');
      }
      const payment: Payment = await response.json();
      paymentIdRef.current = payment.id;
      setState({ payment, secondsLeft: PAYMENT_TOTAL_SECONDS, isLoading: false, error: null });
      startTimer(payment.pix.expiresAt);
      startPolling(payment.id);
    } catch (error) {
      setState({ payment: null, secondsLeft: PAYMENT_TOTAL_SECONDS, isLoading: false, error: (error as Error).message });
    }
  }, [clearTimers, startPolling, startTimer]);

  const reset = useCallback(() => {
    clearTimers();
    paymentIdRef.current = null;
    setState({ payment: null, secondsLeft: PAYMENT_TOTAL_SECONDS, isLoading: false, error: null });
  }, [clearTimers]);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  const progress = useMemo(() => {
    return state.payment
      ? Math.min(100, (state.secondsLeft / PAYMENT_TOTAL_SECONDS) * 100)
      : 0;
  }, [state.payment, state.secondsLeft]);

  return {
    ...state,
    progress,
    startPayment
  };
}
