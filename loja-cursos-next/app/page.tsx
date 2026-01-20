import { Hero } from '@/components/Hero';
import { CourseCard } from '@/components/CourseCard';
import { courses } from '@/lib/courses';
import { Navbar } from '@/components/Navbar';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <div className="min-h-screen bg-[--slate-50]">
      <Navbar />
      <main className="mx-auto flex max-w-6xl flex-col gap-16 pb-24">
        <Hero />

        <section id="cursos" className="px-6">
          <header className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-[--slate-900]">Cursos em destaque</h2>
              <p className="text-sm text-[--slate-500]">Selecionados para empresas e criadores exigentes.</p>
            </div>
            <a
              href="/courses/all"
              className="hidden text-sm font-medium text-[--slate-600] transition-colors hover:text-[--slate-900] md:inline-flex"
            >
              Ver todos
            </a>
          </header>
          <motion.div
            className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
            initial="hidden"
            animate="visible"
          >
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </motion.div>
        </section>

        <section className="px-6">
          <div className="rounded-[32px] border border-white/60 bg-white/80 p-10 text-center shadow-[var(--shadow-soft)] backdrop-blur-xl">
            <h3 className="mb-3 text-2xl font-semibold text-[--slate-900]">Pronto para transformar sua operação?</h3>
            <p className="mx-auto mb-6 max-w-2xl text-sm text-[--slate-600]">
              Pagamentos Pix com confirmação instantânea, dashboard em tempo real e suporte dedicado para integrar o conhecimento ao seu negócio.
            </p>
            <a
              href="/checkout"
              className="inline-flex items-center justify-center rounded-xl bg-[--slate-900] px-8 py-3 text-sm font-medium text-[--white] transition-transform duration-300 hover:scale-[1.01]"
            >
              Acessar checkout Pix
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/60 bg-white/80 py-8 text-center text-xs text-[--slate-500] backdrop-blur-sm">
        © {new Date().getFullYear()} Aurora Academy. Todos os direitos reservados.
      </footer>
    </div>
  );
}
