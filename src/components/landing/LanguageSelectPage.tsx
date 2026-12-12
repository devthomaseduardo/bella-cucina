import { ArrowUpRight, Globe2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/I18nProvider";
import type { SupportedLanguage } from "@/i18n/types";
import { cn } from "@/lib/utils";

const languages: { code: SupportedLanguage; label: string }[] = [
  { code: "pt", label: "Português" },
  { code: "en", label: "English" },
  { code: "it", label: "Italiano" },
];

export default function LanguageSelectPage() {
  const { language, setLanguage, t } = useI18n();

  return (
    <main className="grid min-h-[100svh] bg-[#f3ede2] text-[#261914] lg:grid-cols-[1fr_1fr]">
      <div className="mx-auto flex w-full max-w-[42rem] flex-col px-6 pb-10 pt-7 sm:px-12 lg:justify-center lg:py-16">
        <div role="group" aria-label={t("nav.language")} className="flex flex-wrap items-center gap-1 self-start rounded-full border border-[#d0c0b0] p-1">
          <Globe2 className="mx-2 h-4 w-4 text-[#76594b]" aria-hidden />
          {languages.map(({ code, label }) => (
            <button key={code} type="button" lang={code} aria-pressed={language === code} onClick={() => setLanguage(code)}
              className={cn("min-h-10 rounded-full px-3 text-xs font-semibold transition-colors sm:text-sm", language === code ? "bg-[#311d17] text-white" : "text-[#62493f] hover:bg-[#e6dccc]")}>
              {label}
            </button>
          ))}
        </div>

        <p className="mt-10 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#743428] sm:mt-14">
          <span className="h-px w-7 bg-current" aria-hidden />
          Trattoria · Jardins, São Paulo
        </p>
        <h1 className="mt-4 font-display text-[clamp(3.1rem,10vw,7rem)] leading-[0.95] tracking-[-0.06em]">
          Bella <span className="italic text-[#983927]">Cucina</span>
        </h1>
        <p className="mt-5 max-w-[32ch] text-base leading-relaxed text-[#62493f] sm:text-lg">{t("hero.title")}</p>

        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Button size="lg" asChild className="min-h-12 rounded-md bg-[#a33225] px-5 text-white hover:bg-[#84291e]">
            <Link to="/cardapio">{t("hero.ctaMenu")}<ArrowUpRight className="h-4 w-4" aria-hidden /></Link>
          </Button>
          <Link to="/menu#reservations" className="inline-flex min-h-12 items-center text-sm font-semibold text-[#743428] underline decoration-[#a78070] underline-offset-4 hover:decoration-current">
            {t("nav.reserve")}
          </Link>
        </div>
      </div>

      <figure className="relative min-h-52 overflow-hidden bg-[#261914] sm:min-h-72 lg:min-h-full">
        <img src={encodeURI(`${import.meta.env.BASE_URL}banner(5).png`)} alt=""
          className="absolute inset-0 h-full w-full object-cover object-center" decoding="async" />
        <figcaption className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 to-transparent px-6 pb-5 pt-14 text-xs font-semibold uppercase tracking-[0.14em] text-white sm:px-8">
          Bella Cucina / Jardins
        </figcaption>
      </figure>
    </main>
  );
}
