import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/I18nProvider";

const categories = ["all", "appetizers", "pasta", "pizza", "main-courses", "sides", "desserts", "drinks", "sandwiches", "specials"];

interface MenuCategoryFilterProps {
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
}

export default function MenuCategoryFilter({ activeCategory, onCategoryChange }: MenuCategoryFilterProps) {
  const { t } = useI18n();
  return (
    <div role="group" aria-label={t("menu.categoriesLabel")} className="-mx-1 flex min-w-0 gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-color:#8c6b4e_transparent] [scrollbar-width:thin] sm:flex-wrap">
      {categories.map((id) => (
        <button key={id} type="button" aria-pressed={activeCategory === id} onClick={() => onCategoryChange(id)}
          className={cn("min-h-11 shrink-0 rounded-full border px-3.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
            activeCategory === id ? "border-[#ebbd85] bg-[#ebbd85] font-semibold text-[#2a1b14]" : "border-white/15 text-muted-foreground hover:border-white/40 hover:text-foreground")}>
          {t(`menu.category.${id}`)}
        </button>
      ))}
    </div>
  );
}
