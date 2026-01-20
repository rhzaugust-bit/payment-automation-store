import { formatCurrencyBRL } from '@/lib/utils';
import sales from '@/data/sales.json';
import { courses } from '@/lib/courses';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateTime, formatDistance } from '@/utils/date';
import { Course } from '@/types/course';

interface Sale {
  id: string;
  courseId: string;
  buyerName: string;
  buyerCompany: string;
  status: 'confirmed' | 'pending' | 'failed';
  amount: number;
  paymentId: string;
  createdAt: string;
}

const salesData = sales as Sale[];

export default function DashboardPage() {
  const totalRevenue = salesData
    .filter((sale) => sale.status === 'confirmed')
    .reduce((acc, sale) => acc + sale.amount, 0);

  const confirmed = salesData.filter((sale) => sale.status === 'confirmed');
  const pending = salesData.filter((sale) => sale.status === 'pending');

  const conversionRate = sales.length
    ? Math.round((confirmed.length / sales.length) * 100)
    : 0;

  const bestSeller = confirmed.reduce((map, sale) => {
    const course = courses.find((item) => item.id === sale.courseId);
    if (!course) return map;
    const current = map.get(course.id) ?? { total: 0, course };
    current.total += sale.amount;
    map.set(course.id, current);
    return map;
  }, new Map<string, { total: number; course: Course }>());

  const bestSellerCourse = Array.from(bestSeller.values()).sort((a, b) => b.total - a.total)[0]?.course;

  return (
    <div className="min-h-screen bg-[--slate-50]">
      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-16">
        <section className="space-y-4">
          <p className="text-xs uppercase tracking-[0.32em] text-[--slate-500]">Aurora Academy</p>
          <h1 className="text-3xl font-semibold text-[--slate-900]">Painel em tempo real</h1>
          <p className="text-sm text-[--slate-600]">
            Monitoramos conversão Pix, vendas confirmadas e sinais de atenção em um só lugar.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Card className="bg-white/90 shadow-[var(--shadow-soft)] backdrop-blur-xl">
            <CardHeader>
              <CardDescription>Receita confirmada (30 dias)</CardDescription>
              <CardTitle className="text-2xl text-[--slate-900]">
                {formatCurrencyBRL(totalRevenue)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-[--slate-500]">
                {confirmed.length} pagamentos confirmados.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/90 shadow-[var(--shadow-soft)] backdrop-blur-xl">
            <CardHeader>
              <CardDescription>Conversão Pix</CardDescription>
              <CardTitle className="text-2xl text-[--slate-900]">{conversionRate}%</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-[--slate-500]">{pending.length} pagamentos aguardando confirmação.</p>
            </CardContent>
          </Card>

          <Card className="bg-white/90 shadow-[var(--shadow-soft)] backdrop-blur-xl">
            <CardHeader>
              <CardDescription>Ticket médio</CardDescription>
              <CardTitle className="text-2xl text-[--slate-900]">
                {formatCurrencyBRL(totalRevenue / Math.max(confirmed.length, 1))}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-[--slate-500]">Baseado em vendas confirmadas.</p>
            </CardContent>
          </Card>

          <Card className="bg-white/90 shadow-[var(--shadow-soft)] backdrop-blur-xl">
            <CardHeader>
              <CardDescription>Curso destaque</CardDescription>
              <CardTitle className="text-lg text-[--slate-900]">
                {bestSellerCourse?.title ?? '—'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-[--slate-500]">Maior receita acumulada no período.</p>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="bg-white/90 shadow-[var(--shadow-strong)] backdrop-blur-xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Fluxo de vendas Pix</CardTitle>
                <CardDescription>Volume irrestrito por dia (últimos 14 dias)</CardDescription>
              </div>
              <span className="text-xs uppercase tracking-[0.32em] text-[--slate-500]">online</span>
            </CardHeader>
            <CardContent>
              <div className="h-48 rounded-3xl bg-gradient-to-b from-white to-[rgba(148,163,184,0.18)] p-4">
                <div className="relative h-full rounded-2xl bg-white">
                  <div className="absolute inset-4 rounded-2xl bg-gradient-to-br from-[rgba(15,23,42,0.08)] to-transparent" />
                  <svg viewBox="0 0 400 160" className="absolute inset-4">
                    <defs>
                      <linearGradient id="dash" x1="0" x2="1" y1="0" y2="0">
                        <stop offset="0%" stopColor="#0f172a" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="line" x1="0" x2="1" y1="0" y2="1">
                        <stop offset="0%" stopColor="#38bdf8" />
                        <stop offset="100%" stopColor="#0ea5e9" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 120 C 40 100 80 80 120 110 C 160 130 200 60 240 70 C 280 82 320 40 360 65 L 400 80"
                      fill="none"
                      stroke="url(#line)"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    <path d="M0 140 L 400 140" stroke="url(#dash)" strokeWidth="1" strokeDasharray="4 4" />
                    <path d="M0 100 L 400 100" stroke="url(#dash)" strokeWidth="1" strokeDasharray="4 4" />
                  </svg>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/90 shadow-[var(--shadow-strong)] backdrop-blur-xl">
            <CardHeader>
              <CardTitle>Alertas críticos</CardTitle>
              <CardDescription>Itens que demandam atenção imediata</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm text-[--slate-600]">
                <li className="rounded-2xl border border-[#f87171]/30 bg-[#fee2e2]/60 px-4 py-3 text-[#b91c1c]">
                  2 cobranças Pix expiradas nas últimas 24h.
                </li>
                <li className="rounded-2xl border border-[rgba(148,163,184,0.35)] bg-white/80 px-4 py-3">
                  1 cliente solicitou reenvio de nota fiscal.
                </li>
                <li className="rounded-2xl border border-[rgba(148,163,184,0.35)] bg-white/80 px-4 py-3">
                  Integração ERP agendada para revisão amanhã.
                </li>
              </ul>
            </CardContent>
          </Card>
        </section>

        <section className="rounded-[32px] border border-white/60 bg-white/85 p-8 shadow-[var(--shadow-soft)] backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-[--slate-900]">Últimas vendas</h2>
              <p className="text-sm text-[--slate-600]">Atualizado em tempo real via WebSocket Pix.</p>
            </div>
            <a href="/admin" className="text-sm font-medium text-[--slate-700] hover:text-[--slate-900]">
              Ver tudo
            </a>
          </div>
          <div className="mt-6 divide-y divide-white/40 text-sm text-[--slate-700]">
            {salesData.slice(0, 6).map((sale) => {
              const course = courses.find((item) => item.id === sale.courseId);
              return (
                <div key={sale.id} className="flex items-center justify-between py-4">
                  <div>
                    <p className="font-medium text-[--slate-900]">{sale.buyerName}</p>
                    <p className="text-xs uppercase tracking-[0.28em] text-[--slate-500]">
                      {sale.buyerCompany}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-[--slate-900]">{course?.title ?? sale.courseId}</p>
                    <p className="text-xs text-[--slate-500]">
                      {formatDateTime(sale.createdAt, 'dd MMM — HH:mm')} ({formatDistance(sale.createdAt)})
                    </p>
                  </div>
                  <span className="font-semibold text-[--slate-900]">{formatCurrencyBRL(sale.amount)}</span>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
