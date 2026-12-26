import { ArrowUpRight, Calendar, ShieldCheck, TrendingUp } from 'lucide-react';
import type { CurrencyCode, NewProject } from '../types';
import { formatCurrency } from '../utils/format';

interface NewProjectsSectionProps {
  projects: NewProject[];
  currency: CurrencyCode;
  onInquireProject: (name: string, city: string) => void;
}

export function NewProjectsSection({ projects, currency, onInquireProject }: NewProjectsSectionProps) {
  return (
    <section id="projects" className="bg-[#0d1915] py-16 text-[#f7f6f2] lg:py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/12 pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d8a962]">
              New Developments
            </p>
            <h2 className="mt-1 font-editorial text-[36px] leading-tight sm:text-[42px]">
              Escrow-backed landmark launches
            </h2>
            <p className="mt-1.5 max-w-xl text-[14px] text-[#b2beb8]">
              Every off-plan project undergoes authority NOC review, milestone escrow linking, and independent yield modeling.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#d8a962]/40 bg-[#d8a962]/10 px-3.5 py-1.5 text-[12px] font-semibold text-[#e6c48a]">
            <ShieldCheck className="h-4 w-4" />
            100% NOC-Verified Showcase
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#14251f] transition-all hover:border-[#d8a962]/60"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={project.image}
                  alt={project.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d1915] via-transparent to-transparent" />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-[#091310]/85 px-3 py-1 font-mono text-[10px] font-semibold text-[#e6c48a] backdrop-blur-sm">
                  {project.badge}
                </span>
                <div className="absolute bottom-3 left-3.5 right-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#b7c5bf]">
                    {project.location}, {project.city}
                  </p>
                  <h3 className="font-editorial text-[26px] leading-tight text-white">
                    {project.name}
                  </h3>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <p className="text-[13px] leading-relaxed text-[#b8c4be]">{project.description}</p>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-white/[0.04] p-3.5">
                  <div>
                    <span className="block font-mono text-[10px] uppercase text-[#95a49e]">Starting From</span>
                    <span className="text-[16px] font-extrabold text-[#f7f6f2] tabular-nums">
                      {formatCurrency(project.startingPricePkr, currency)}
                    </span>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] uppercase text-[#95a49e]">Monthly Plan</span>
                    <span className="text-[16px] font-extrabold text-[#e6c48a] tabular-nums">
                      {formatCurrency(project.installmentMonthlyPkr, currency)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-[12px] text-[#aeb9b4]">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#d8a962]" />
                    Handover {project.completion}
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[#6fd4ae]">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {project.projectedYieldPct}% yield
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onInquireProject(project.name, project.city)}
                  className="mt-5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/8 py-2.5 text-[12px] font-bold text-white transition-colors hover:border-[#d8a962] hover:bg-[#d8a962] hover:text-[#0d1915]"
                >
                  Request Payment Dossier
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
