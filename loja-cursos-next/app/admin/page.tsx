import users from '@/data/users.json';
import sales from '@/data/sales.json';
import { courses } from '@/lib/courses';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrencyBRL } from '@/lib/utils';
import { formatDateTime } from '@/utils/date';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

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

const usersData = users as User[];
const salesData = sales as Sale[];

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-[--slate-50]">
      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-16">
        <header className="space-y-3">
          <p className="text-xs uppercase tracking-[0.32em] text-[--slate-500]">Aurora Academy</p>
          <h1 className="text-3xl font-semibold text-[--slate-900]">Centro de Operações</h1>
          <p className="text-sm text-[--slate-600]">Gerencie equipe, vendas e automações Pix em um painel único.</p>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <Card className="bg-white/90 shadow-[var(--shadow-strong)] backdrop-blur-xl">
            <CardHeader>
              <CardTitle>Equipe principal</CardTitle>
              <CardDescription>Responsáveis pelas áreas críticas do negócio</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4 text-sm text-[--slate-700]">
                {usersData.map((user) => (
                  <li key={user.id} className="flex items-center justify-between rounded-2xl border border-white/60 bg-white/85 px-4 py-3">
                    <div>
                      <p className="font-medium text-[--slate-900]">{user.name}</p>
                      <p className="text-xs uppercase tracking-[0.28em] text-[--slate-500]">{user.role}</p>
                    </div>
                    <Button variant="ghost" size="sm">
                      Entrar em contato
                    </Button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-white/90 shadow-[var(--shadow-strong)] backdrop-blur-xl">
            <CardHeader>
              <CardTitle>Fila de automações</CardTitle>
              <CardDescription>Eventos do Pix monitorados em tempo real</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm text-[--slate-700]">
                {salesData.slice(0, 5).map((sale) => {
                  const course = courses.find((course) => course.id === sale.courseId);
                  return (
                    <li key={sale.id} className="rounded-2xl border border-white/60 bg-white/85 px-4 py-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-[--slate-900]">{course?.title ?? sale.courseId}</p>
                          <p className="text-xs text-[--slate-500]">{formatDateTime(sale.createdAt, 'dd MMM yyyy — HH:mm')}</p>
                        </div>
                        <span className="font-semibold text-[--slate-900]">{formatCurrencyBRL(sale.amount)}</span>
                      </div>
                      <p className="mt-2 text-xs uppercase tracking-[0.28em] text-[--slate-500]">
                        {sale.status === 'confirmed' ? 'Confirmado' : sale.status === 'pending' ? 'Aguardando Pix' : 'Falhou'}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="bg-white/90 shadow-[var(--shadow-soft)] backdrop-blur-xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Playbooks automáticos</CardTitle>
                <CardDescription>Sequências que mantêm o checkout rodando 24/7</CardDescription>
              </div>
              <Button size="sm" variant="secondary">
                Novo playbook
              </Button>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-3 text-sm text-[--slate-700]">
                <li className="rounded-2xl border border-white/60 bg-white/85 px-4 py-3">
                  <p className="font-medium text-[--slate-900]">Reenvio automático de Pix expirado</p>
                  <p className="text-xs text-[--slate-500]">Executa após 3 minutos sem confirmação — integra com WhatsApp Business e Pipedrive.</p>
                </li>
                <li className="rounded-2xl border border-white/60 bg-white/85 px-4 py-3">
                  <p className="font-medium text-[--slate-900]">Escalonamento de chargeback</p>
                  <p className="text-xs text-[--slate-500]">Aciona jurídico, suporte e auditoria automaticamente.</p>
                </li>
                <li className="rounded-2xl border border-white/60 bg-white/85 px-4 py-3">
                  <p className="font-medium text-[--slate-900]">Conciliação diária Pix</p>
                  <p className="text-xs text-[--slate-500]">Extrai relatórios CSV e envia para o ERP às 07h.</p>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-white/90 shadow-[var(--shadow-soft)] backdrop-blur-xl">
            <CardHeader>
              <CardTitle>Checklist operacional</CardTitle>
              <CardDescription>Itinerário de rotina para o time</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm text-[--slate-700]">
                <li className="rounded-2xl border border-white/60 bg-white/85 px-4 py-3">
                  Validar webhook Pix → status "200" nas últimas 24h.
                </li>
                <li className="rounded-2xl border border-white/60 bg-white/85 px-4 py-3">
                  Revisar logs de erro no Grafana + Loki.
                </li>
                <li className="rounded-2xl border border-white/60 bg-white/85 px-4 py-3">
                  Aprovar descontos pendentes no CRM.
                </li>
                <li className="rounded-2xl border border-white/60 bg-white/85 px-4 py-3">
                  Atualizar trilhas do Next.js Avançado com lição semanal.
                </li>
              </ul>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
