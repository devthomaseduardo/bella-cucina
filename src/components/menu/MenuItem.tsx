import { useState } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import AddToCartModal from "./AddToCartModal";
import { useI18n } from "@/i18n/I18nProvider";
import { getMenuItemDetails } from "@/data/menu-item-details";
import { formatPrice } from "@/lib/format";

interface MenuItemProps {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
}

const MenuItem = ({ id, name, description, price, image, category }: MenuItemProps) => {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [brokenImage, setBrokenImage] = useState<string | null>(null);
  const { allergens } = getMenuItemDetails(id);

  return (
    <article className="group grid h-full grid-cols-[4.75rem_minmax(0,1fr)] gap-3 rounded-xl border border-white/10 bg-[#1a1410] p-3.5 sm:flex sm:flex-col sm:gap-0 sm:overflow-hidden sm:p-0">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-[#352319] sm:aspect-[16/9] sm:rounded-none">
        {image && image !== brokenImage ? (
          <img src={image} alt="" loading="lazy" decoding="async" onError={() => setBrokenImage(image)}
            className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.035]" />
        ) : (
          <span aria-hidden className="grid h-full w-full place-items-center font-display text-3xl italic text-[#e9b878]">BC</span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col sm:p-5">
        <p className="text-xs font-semibold text-[#e9b878]">{t(`menu.category.${category}`)}</p>
        <h2 className="mt-1 font-display text-xl leading-tight text-foreground sm:text-2xl">{name}</h2>
        <p className="mt-2 line-clamp-2 text-sm leading-5 text-muted-foreground">{description}</p>
        {allergens.length > 0 && (
          <p className="mt-2 line-clamp-1 text-xs text-[#e1bb92]">
            {t("menu.contains")} {allergens.slice(0, 2).join(", ")}{allergens.length > 2 ? "…" : ""}
          </p>
        )}
      </div>
      <div className="col-span-2 flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 sm:px-5 sm:pb-3">
        <span className="font-display text-lg font-semibold tabular-nums text-foreground">{formatPrice(price)}</span>
        <Button variant="ghost" className="ml-auto h-11 gap-1 px-2 text-muted-foreground hover:text-white" onClick={() => setOpen(true)} aria-label={`${t("menu.detailsAction")}: ${name}`}>
          {t("menu.detailsAction")} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Button>
        <Button className="h-11 gap-1 rounded-md bg-[#a33225] px-2.5 text-white hover:bg-[#84291e]" onClick={() => setOpen(true)} aria-label={`${t("menu.addToOrder")}: ${name}`}>
          <Plus className="h-4 w-4" aria-hidden />{t("menu.addShort")}
        </Button>
      </div>
      <AddToCartModal open={open} onOpenChange={setOpen} item={{ id, name, description, price, image, category }} />
    </article>
  );
};

export default MenuItem;
