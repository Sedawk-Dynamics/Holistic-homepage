import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShopShell } from "@/components/shop/ShopShell";
import { AddToCartButton, EssencePicker } from "@/components/shop/AddToCart";
import {
  CREAM,
  CREAM_IMAGE,
  CREAM_ITEM,
  ESSENCES,
  findEssence,
  formatINR,
  PRICES,
  SET_DESCRIPTION,
  SET_IMAGES,
  SET_VALUE,
  SETS,
  SHOP_ROUTES,
} from "@/lib/shop";
import { SET_SLUG } from "@/components/shop/sections";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return [...ESSENCES.map((e) => ({ slug: e.slug })), { slug: CREAM.slug }, { slug: SET_SLUG }];
}

function describe(slug: string) {
  if (slug === CREAM.slug) return { name: "5 Flower Cream 30g", text: CREAM.description[0] };
  if (slug === SET_SLUG) return { name: "Bach Flower Essences Set (40 bottles)", text: SET_DESCRIPTION[0] };
  const e = findEssence(slug);
  return e ? { name: `${e.name} Bach Flower Essence`, text: e.description[0] } : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const d = describe(slug);
  if (!d) return {};
  return {
    title: `${d.name} | Healingherbs | Holistic Healing Pathways Foundation`,
    description: d.text.slice(0, 160),
  };
}

function Crumbs({ name }: { name: string }) {
  return (
    <nav className="hh-crumbs" aria-label="Breadcrumb">
      <Link href="/">Home</Link> / <Link href={SHOP_ROUTES.shop}>Shop</Link> / <span>{name}</span>
    </nav>
  );
}

const NOTE = (
  <p className="hh-detail-note">
    Original Healingherbs Ltd product, made in England. Prices in Indian rupees. Orders are
    confirmed after registration and payment.
  </p>
);

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;

  if (slug === SET_SLUG) {
    return (
      <ShopShell>
        <div className="hh-wrap">
          <Crumbs name="Bach Flower Essences Set" />
          <div className="hh-detail">
            <div className="hh-card hh-detail-img">
              <img src={SET_IMAGES["10ml"]} alt="Healingherbs 10 ml set of 40 Bach flower essences" />
              <img src={SET_IMAGES["30ml"]} alt="Healingherbs 30 ml set of 40 Bach flower essences" style={{ marginTop: 18 }} />
            </div>
            <div>
              <span className="hh-eyebrow">Healingherbs · Combo Offer</span>
              <h1>Bach Flower Essences Set</h1>
              <div className="hh-detail-copy">
                {SET_DESCRIPTION.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <div className="hh-picker" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <div>
                  <div className="hh-detail-price" style={{ fontSize: 24, marginBottom: 8 }}>
                    10 ml · {formatINR(PRICES.set10)}
                  </div>
                  <p className="hh-save">
                    <s>{formatINR(SET_VALUE["10ml"].single)}</s> · Save {formatINR(SET_VALUE["10ml"].save)}
                  </p>
                  <AddToCartButton item={SETS["10ml"]} className="hh-btn hh-btn-plum hh-btn-block" />
                </div>
                <div>
                  <div className="hh-detail-price" style={{ fontSize: 24, marginBottom: 8 }}>
                    30 ml · {formatINR(PRICES.set30)}
                  </div>
                  <p className="hh-save">
                    <s>{formatINR(SET_VALUE["30ml"].single)}</s> · Save {formatINR(SET_VALUE["30ml"].save)}
                  </p>
                  <AddToCartButton item={SETS["30ml"]} className="hh-btn hh-btn-plum hh-btn-block" />
                </div>
              </div>
              {NOTE}
            </div>
          </div>
        </div>
      </ShopShell>
    );
  }

  if (slug === CREAM.slug) {
    return (
      <ShopShell>
        <div className="hh-wrap">
          <Crumbs name="5 Flower Cream 30g" />
          <div className="hh-detail">
            <div className="hh-card hh-detail-img">
              <img src={CREAM_IMAGE} alt="Healingherbs 5 Flower Cream, 30 g tube" />
            </div>
            <div>
              <span className="hh-eyebrow">Healingherbs · 5 Flower</span>
              <h1>5 Flower Cream 30g</h1>
              <div className="hh-detail-price">{formatINR(PRICES.cream30)}</div>
              <div className="hh-detail-copy">
                {CREAM.description.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <div style={{ margin: "22px 0 18px" }}>
                <AddToCartButton item={CREAM_ITEM} className="hh-btn hh-btn-plum" />
              </div>
              {NOTE}
            </div>
          </div>
        </div>
      </ShopShell>
    );
  }

  const essence = findEssence(slug);
  if (!essence) notFound();

  return (
    <ShopShell>
      <div className="hh-wrap">
        <Crumbs name={essence.name} />
        <div className="hh-detail">
          <div className="hh-card hh-detail-img hh-shelf">
            <img src={essence.image} alt={`${essence.name} Bach flower essence, 10 ml and 30 ml bottles`} />
          </div>
          <div>
            <span className="hh-eyebrow">Healingherbs · Bach Flower Essence</span>
            <h1>{essence.name}</h1>
            <div className="hh-detail-price">
              {formatINR(PRICES.single10)} – {formatINR(PRICES.single30)}
            </div>
            <div className="hh-detail-copy">
              {essence.description.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <EssencePicker essence={essence} />
            {NOTE}
          </div>
        </div>
      </div>
    </ShopShell>
  );
}
