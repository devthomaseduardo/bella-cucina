import * as React from "react";
import { useLocation } from "react-router-dom";
import { QrCode, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import MenuCategoryFilter from "./MenuCategoryFilter";
import MenuItem from "./MenuItem";
import { useI18n } from "@/i18n/I18nProvider";
import { ITALIAN_MENU_ITEMS } from "@/data/italian-menu";
import type { MenuCategoryId, MenuItemRecord } from "@/types/menu-item";
import { supabase } from "@/lib/supabase";
import { getTableToken, hasSupabaseConfig } from "@/lib/table-session";

const items = ITALIAN_MENU_ITEMS;

function searchKey(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR");
}

export default function MenuSection() {
  const { t } = useI18n();

  const [activeCategory, setActiveCategory] = React.useState("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [dbItems, setDbItems] = React.useState<MenuItemRecord[]>(items);
  const [loading, setLoading] = React.useState(hasSupabaseConfig);
  const { search } = useLocation();
  const [tableToken, setTableToken] = React.useState<string | null>(null);
  React.useEffect(() => { setTableToken(getTableToken()); }, [search]);

  React.useEffect(() => {
    let active = true;

    async function loadMenu() {
      if (!hasSupabaseConfig) {
        if (active) {
          setDbItems(items);
          setLoading(false);
        }
        return;
      }

      try {
        const { data, error } = await supabase
          .from("menu_items")
          .select("*, menu_categories(slug)")
          .eq("available", true)
          .order("order", { ascending: true });

        if (error) throw error;
        if (!active) return;

        if (data?.length) {
          setDbItems(
            data.map((row) => ({
              // The slug is shared with the static data (details, allergens) and place_order.
              id: row.slug ?? row.id,
              name: row.name_pt || row.name_en,
              description: row.description_pt || row.description_en || "",
              price: Number(row.price),
              image:
                row.image_url ||
                "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80",
              category: (row.menu_categories?.slug || "specials") as MenuCategoryId,
              featured: Boolean(row.popular),
            })),
          );
        } else {
          setDbItems(items);
        }
      } catch (error) {
        console.error("Falha ao carregar o cardápio", error);
        if (active) setDbItems(items);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMenu();

    return () => {
      active = false;
    };
  }, []);


  const filteredItems = React.useMemo(() => {
    const query = searchKey(searchQuery.trim());
    return dbItems.filter((item) =>
      (activeCategory === "all" || item.category === activeCategory) &&
      searchKey(`${item.name} ${item.description}`).includes(query),
    );
  }, [activeCategory, searchQuery, dbItems]);
  const filtersActive = activeCategory !== "all" || Boolean(searchQuery.trim());
  const clearFilters = () => {
    setSearchQuery("");
    setActiveCategory("all");
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-7xl px-4 pb-12 pt-4 sm:px-6 sm:pb-20 lg:px-8">
      <header className="relative grid gap-4 border-b border-white/10 pb-5 sm:grid-cols-[1fr_minmax(0,18rem)] sm:items-end sm:gap-8 sm:pb-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#e9b878]">Bella Cucina · Jardins</p>
          <h1 className="mt-2 font-display text-4xl leading-none tracking-tight text-foreground sm:text-6xl">{t("menu.sectionTitle")}</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">{t("menu.introShort")}</p>
        </div>
        <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#1a1410] p-3 text-sm text-muted-foreground sm:p-4">
          <QrCode className="h-5 w-5 shrink-0 text-[#e9b878]" aria-hidden />
          <span>{t(!hasSupabaseConfig ? "menu.demoHint" : tableToken ? "menu.tableLinkHint" : "menu.scanHint")}</span>
        </div>
      </header>

      <div className="sticky top-16 z-30 min-w-0 border-b border-white/10 bg-background py-3 lg:top-20">
        <div className="relative mb-2 w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input type="text" inputMode="search" aria-label={t("menu.searchLabel")} placeholder={t("menu.searchPlaceholder")} value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="h-11 rounded-lg border-white/20 bg-[#1e1611] pl-10 pr-12 text-base placeholder:text-muted-foreground focus-visible:ring-[#e9b878]" />
          {searchQuery && (
            <button type="button" aria-label={t("menu.clearSearch")} onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-lg text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
        <MenuCategoryFilter activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
      </div>

      <div className="mb-4 mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground" role="status">
          {loading ? t("menu.loadingList") : `${filteredItems.length} ${t(filteredItems.length === 1 ? "menu.oneDish" : "menu.manyDishes")}`}
        </p>
        {filtersActive && <button type="button" onClick={clearFilters} className="min-h-11 px-1 text-sm font-medium text-[#e9b878] underline underline-offset-4">{t("menu.clearFilters")}</button>}
      </div>

      {loading ? (
        <div aria-hidden className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-40 rounded-xl bg-muted/45 motion-safe:animate-pulse sm:h-72" />)}
        </div>
      ) : filteredItems.length ? (
        <div className="grid min-w-0 gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
          {filteredItems.map((item) => <MenuItem key={item.id} {...item} />)}
        </div>
      ) : (
        <p className="rounded-xl border border-white/10 p-8 text-center text-muted-foreground">{t("menu.noDishes")}</p>
      )}
    </div>
  );
}
