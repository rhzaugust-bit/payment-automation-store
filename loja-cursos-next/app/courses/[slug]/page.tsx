import { notFound } from 'next/navigation';
import Image from 'next/image';
import { courses } from '@/lib/courses';
import { formatCurrencyBRL } from '@/lib/utils';
import { CourseCard } from '@/components/CourseCard';
import { PaymentModal } from '@/components/PaymentModal';
import { getCourseContent } from '@/lib/content';
import { formatDateTime } from '@/utils/date';

interface CoursePageProps {
  params: { slug: string };
}

export function generateStaticParams() {
  return courses.map((course) => ({ slug: course.slug }));
}

export default async function CoursePage({ params }: CoursePageProps) {
  const course = courses.find((item) => item.slug === params.slug);
  if (!course) {
    notFound();
  }

  const content = await getCourseContent(course.slug);
  const related = courses.filter((item) => item.slug !== params.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-[--slate-50]">
      <main className="mx-auto flex max-w-5xl flex-col gap-16 px-6 py-16">
        <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <span className="text-xs uppercase tracking-[0.32em] text-[--slate-500]">{course.category}</span>
            <h1 className="text-4xl font-semibold tracking-tight text-[--slate-900]">{course.title}</h1>
            <p className="text-lg text-[--slate-600]">{course.description}</p>

            <Image
              src={course.thumbnail}
              alt={course.title}
              width={960}
              height={620}
              className="rounded-[32px] border border-white/60 object-cover shadow-[var(--shadow-soft)]"
            />

            {content && (
              <article className="prose prose-slate mt-8 max-w-none text-[--slate-700] prose-headings:text-[--slate-900]">
                <div className="mb-4 text-xs uppercase tracking-[0.32em] text-[--slate-500]">
                  Atualizado em {formatDateTime(content.updatedAt, "dd 'de' MMMM 'de' yyyy")}
                </div>
                <div dangerouslySetInnerHTML={{ __html: content.html }} />
              </article>
            )}
          </div>

          <aside className="space-y-6">
            <div className="rounded-[28px] border border-white/60 bg-white/90 p-8 shadow-[var(--shadow-strong)] backdrop-blur-xl">
              <p className="text-sm uppercase tracking-[0.32em] text-[--slate-500]">Investimento</p>
              <p className="mt-3 text-3xl font-semibold text-[--slate-900]">{formatCurrencyBRL(course.price)}</p>
              <p className="mt-2 text-sm text-[--slate-600]">Pagamento único via Pix com confirmação instantânea.</p>
              <div className="mt-6 flex items-center gap-3">
                <PaymentModal course={course} />
                <a href={`/checkout?course=${course.slug}`} className="rounded-xl bg-[--slate-900] px-5 py-3 text-sm font-medium text-white">
                  Checkout completo
                </a>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/60 bg-white/80 p-8">
              <h3 className="text-sm font-semibold uppercase tracking-[0.32em] text-[--slate-500]">Detalhes</h3>
              <dl className="mt-4 space-y-3 text-sm text-[--slate-600]">
                <div className="flex items-center justify-between">
                  <dt>Nível</dt>
                  <dd>{course.level}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Carga horária</dt>
                  <dd>{course.duration}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Acesso</dt>
                  <dd>Vitalício</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Certificação</dt>
                  <dd>Emitida ao concluir</dd>
                </div>
              </dl>
            </div>
          </aside>
        </section>

        <section className="space-y-8">
          <h2 className="text-2xl font-semibold text-[--slate-900]">Você também pode gostar</h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {related.map((item) => (
              <CourseCard key={item.id} course={item} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
