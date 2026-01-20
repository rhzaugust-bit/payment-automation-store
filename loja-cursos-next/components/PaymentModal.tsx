"use client";

import { useState } from 'react';
import { Course } from '@/types/course';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from './ui/dialog';
import { usePayment } from '@/hooks/usePayment';
import { formatCurrencyBRL } from '@/lib/utils';

interface PaymentModalProps {
  course: Course;
}

export function PaymentModal({ course }: PaymentModalProps) {
  const [open, setOpen] = useState(false);
  const payment = usePayment();

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    if (!value) {
      payment.startPayment({ courseSlug: course.slug });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-[--slate-700]">
          Comprar
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-[28px] border border-white/60 bg-white/90 backdrop-blur-xl p-8">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-[--slate-900]">
            Pagamento Pix — {course.title}
          </DialogTitle>
          <DialogDescription className="text-sm text-[--slate-600]">
            Valor: {formatCurrencyBRL(course.price)}. Gere o QR Code para pagamento instantâneo.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm text-[--slate-600]">
          {!payment.payment && !payment.isLoading && (
            <Button size="lg" className="px-8" onClick={() => payment.startPayment({ courseSlug: course.slug })}>
              Gerar QR Code Pix
            </Button>
          )}

          {payment.isLoading && <p>Gerando cobrança Pix…</p>}

          {payment.payment && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/60 bg-white/95 p-4">
                <div
                  className="aspect-square rounded-xl border border-[rgba(15,23,42,0.08)]"
                  dangerouslySetInnerHTML={{ __html: payment.payment.pix.qrCodeSvg }}
                />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-[--slate-500]">Copia e Cola</p>
                <textarea
                  className="mt-2 h-28 w-full rounded-2xl border border-[rgba(15,23,42,0.08)] bg-white/90 p-3 text-sm"
                  value={payment.payment.pix.copiaECola}
                  readOnly
                />
                <Button
                  variant="secondary"
                  className="mt-2"
                  onClick={() => navigator.clipboard.writeText(payment.payment?.pix.copiaECola ?? '')}
                >
                  Copiar código
                </Button>
              </div>
            </div>
          )}

          {payment.error && <p className="text-sm text-[#e5484d]">{payment.error}</p>}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
