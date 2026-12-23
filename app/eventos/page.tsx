import Link from "next/link";
import Header from "../components/Header";

export default function EventosPage() {
  return (
    <div className="min-h-svh bg-[#F4F3EF] text-[#161513]">
      <Header />
      <main className="mx-auto flex min-h-svh w-full max-w-3xl flex-col items-center justify-center px-5 pt-28 pb-16 text-center sm:px-8">
        <p className="mb-4 text-[11px] font-light uppercase tracking-[0.28em] text-[#55514B]">
          03 · Programação · Maringá
        </p>

        <h1 className="font-[family-name:var(--font-jost)] text-[clamp(2.25rem,7vw,4rem)] font-light uppercase leading-[1.08] tracking-[0.12em] text-[#161513]">
          Eventos
        </h1>

        <span
          aria-hidden="true"
          className="my-7 h-px w-12 bg-[#161513]/20"
        />

        <p className="max-w-lg text-sm font-light leading-relaxed text-[#55514B] text-pretty sm:text-base">
          Nossa agenda de vernissages, visitas guiadas e encontros com artistas
          está em curadoria. Enquanto as próximas datas são anunciadas, o acervo
          segue aberto à consulta e visitas privadas podem ser agendadas.
        </p>

        <div className="mt-10 flex w-full flex-wrap items-center justify-center gap-3 sm:gap-4">
          <Link
            href="/acervo"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#161513] px-6 text-sm font-normal tracking-[0.04em] text-[#F4F3EF] transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#161513]"
          >
            Explorar o acervo
          </Link>
          <Link
            href="/contato"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#161513]/25 bg-transparent px-6 text-sm font-normal tracking-[0.04em] text-[#161513] transition-colors duration-200 hover:border-[#161513] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#161513]"
          >
            Agendar visita
          </Link>
        </div>
      </main>
    </div>
  );
}
