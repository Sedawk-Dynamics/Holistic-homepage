import Link from "next/link";
import { SHOP_ROUTES, type ScrapedProduct } from "@/lib/shop";
import { EssencePicker } from "./AddToCart";

export function EssenceCard({ essence }: { essence: ScrapedProduct }) {
  const href = SHOP_ROUTES.product(essence.slug);
  return (
    <article className="hh-card hh-prod">
      <Link href={href} className="hh-prod-img hh-shelf">
        <img src={essence.image} alt={`${essence.name} Bach flower essence, 10 ml and 30 ml bottles`} loading="lazy" />
      </Link>
      <div className="hh-prod-body">
        <h3>
          <Link href={href}>{essence.name}</Link>
        </h3>
        <p>{essence.description[0]}</p>
        <Link href={href} className="hh-link">
          Read more
        </Link>
        <EssencePicker essence={essence} compact />
      </div>
    </article>
  );
}
