import { Button } from '@/components/ui/button';

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-[--slate-50]">
      <main className="mx-auto flex max-w-3xl flex-col gap-12 px-6 py-20">
        <section className="space-y-4 text-center">
          <p className="text-xs uppercase tracking-[0.32em] text-[--slate-500]">Aurora Academy</p>
          <h1 className="text-3xl font-semibold text-[--slate-900]">Central de suporte</h1>
          <p className="text-sm text-[--slate-600]">
            Precisando de ajuda com um pagamento Pix, acesso ao curso ou autorização administrativa? Estamos disponíveis 24/7.
          </p>
        </section>

        <section className="grid gap-6 rounded-[32px] border border-white/60 bg-white/90 p-10 shadow-[var(--shadow-soft)] backdrop-blur-xl">
          <div className="rounded-2xl border border-white/60 bg-white/85 p-6 text-left text-sm text-[--slate-600]">
            <p className="text-xs uppercase tracking-[0.32em] text-[--slate-500]">Canal prioritário</p>
            <h2 className="mt-2 text-xl font-semibold text-[--slate-900]">Suporte Pix</h2>
            <p className="mt-3 text-sm">
              Disponível 24 horas para estornos, reenvio de cobrança e confirmação manual.
            </p>
            <Button className="mt-4" asChild>
              <a href="mailto:support@aurora.academy?subject=Suporte%20Pix">support@aurora.academy</a>
            </Button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/60 bg-white/85 p-6 text-left text-sm text-[--slate-600]">
              <p className="text-xs uppercase tracking-[0.32em] text-[--slate-500]">Operações</p>
              <h3 className="mt-2 text-lg font-semibold text-[--slate-900]">Equipe Ops</h3>
              <p className="mt-3">Análise antifraude, chargeback e reconciliação.</p>
              <a href="tel:+551134000000" className="mt-4 inline-block text-sm font-medium text-[--slate-900]">
                +55 (11) 3400-0000
              </a>
            </div>
            <div className="rounded-2xl border border-white/60 bg-white/85 p-6 text-left text-sm text-[--slate-600]">
              <p className="text-xs uppercase tracking-[0.32em] text-[--slate-500]">Success Team</p>
              <h3 className="mt-2 text-lg font-semibold text-[--slate-900]">Atendimento alunos</h3>
              <p className="mt-3">Acesso, certificados, trilhas personalizadas e mentoria.</p>
              <a href="https://cal.com/aurora-academy/suporte" className="mt-4 inline-block text-sm font-medium text-[--slate-900]">
                Agendar consultoria
              </a>
            </div>
          </div>
        </section>

        <section className="rounded-[32px] border border-white/60 bg-white/85 p-8 text-sm text-[--slate-600] shadow-[var(--shadow-soft)]">
          <p>
            Para acessar o dashboard administrativo, faça login com sua conta corporativa. Caso já esteja autenticado, certifique-se de que o cookie
            <code className="mx-1 rounded bg-[rgba(15,23,42,0.08)] px-2 py-1 text-xs">aurora-session</code> está ativo antes de tentar novamente.
          </p>
        </section>
      </main>
    </div>
  );
}
