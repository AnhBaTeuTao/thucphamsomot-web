import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Clock,
  HeartHandshake,
  MessageCircle,
  PackageCheck,
  Phone,
  Truck,
} from "lucide-react";
import { SeoJsonLd } from "@/components/seo-json-ld";
import type { LocalLandingPageConfig } from "@/lib/local-landing-content";
import { brandAssets } from "@/lib/brand";
import { siteConfig } from "@/lib/site";
import { QuoteAddButton } from "@/components/quote-add-button";
import { FaqJsonLd } from "@/components/faq-json-ld";

type LocalLandingPageProps = {
  config: LocalLandingPageConfig;
};

function bindViCompounds(text: string): string {
  return text
    .replace(/Đồng Nai/g, "Đồng\u00A0Nai")
    .replace(/Biên Hòa/g, "Biên\u00A0Hòa")
    .replace(/Bình Dương/g, "Bình\u00A0Dương")
    .replace(/Bình Phước/g, "Bình\u00A0Phước")
    .replace(/Bà Rịa/g, "Bà\u00A0Rịa")
    .replace(/Vũng Tàu/g, "Vũng\u00A0Tàu")
    .replace(/Long Thành/g, "Long\u00A0Thành")
    .replace(/Nhơn Trạch/g, "Nhơn\u00A0Trạch")
    .replace(/Trảng Bom/g, "Trảng\u00A0Bom")
    .replace(/Vĩnh Cửu/g, "Vĩnh\u00A0Cửu")
    .replace(/đúng hẹn/g, "đúng\u00A0hẹn")
    .replace(/đã hẹn/g, "đã\u00A0hẹn");
}

const regionHeroImages: Record<string, string> = {
  "Đồng Nai": brandAssets.warehouseWide,
  "Biên Hòa": brandAssets.warehouseWide,
  "Bình Dương": brandAssets.deliveryLoading,
  "TP.HCM": brandAssets.warehousePeople,
  "Bà Rịa - Vũng Tàu": brandAssets.coverFood,
  "Nhơn Trạch": brandAssets.kitchen,
  "Phú Mỹ": brandAssets.quality,
  "Hố Nai": brandAssets.sourceFarm,
  "Tam Phước": brandAssets.team,
  "Vĩnh Cửu": brandAssets.vegetables,
  "KCN Amata": brandAssets.warehouseWide,
  "Trảng Bom": brandAssets.deliveryTruck,
  "Long Thành": brandAssets.kitchen,
  "Bình Phước": brandAssets.warehouseWide,
};

const localSectionIcons = [HeartHandshake, Clock, CheckCircle2];
const localPillarTones = ["emerald", "orange", "sky"] as const;

export function LocalLandingPage({ config }: LocalLandingPageProps) {
  const heroImage = regionHeroImages[config.eyebrow] || brandAssets.coverFood;
  const phoneHref = `tel:${siteConfig.phone.replace(/\s+/g, "")}`;

  return (
    <main className="seg-page">
      <SeoJsonLd includeWebsite={false} />
      <FaqJsonLd faqs={config.faqs} />

      {/* 1. Framed Editorial Hero + 3-Column Trust Strip */}
      <section className="seg-band seg-band--hero">
        <div className="seg-shell">
          <div className="seg-hero">
            <div className="seg-hero__bg">
              <Image src={heroImage} alt={config.eyebrow} fill sizes="(max-width: 1200px) 100vw, 1200px" priority />
            </div>
            <div className="seg-hero__scrim" />
            <div className="seg-hero__content">
              <nav className="seg-breadcrumb" aria-label="Breadcrumb">
                <Link href="/">Trang chủ</Link>
                <span aria-hidden="true">/</span>
                <span>Khu vực {config.eyebrow}</span>
              </nav>
              <div>
                <span className="seg-hero__pill">{config.eyebrow}</span>
              </div>
              <h1 className="seg-hero__title">{bindViCompounds(config.title)}</h1>
              <p className="seg-hero__desc">{bindViCompounds(config.intro)}</p>
              <div className="seg-hero__actions">
                <Link href="/bao-gia" className="seg-btn-primary">
                  {config.ctaLabel} <ArrowRight size={17} />
                </Link>
                <QuoteAddButton
                  product={{ slug: config.quoteSlug, title: config.quoteTitle, summary: config.quoteSummary }}
                  label="Thêm vào danh sách"
                />
                <a href={phoneHref} className="seg-btn-glass">
                  <Phone size={16} /> Gọi {siteConfig.phone}
                </a>
              </div>
            </div>
          </div>

          <div className="seg-trust-grid seg-trust-grid--3" aria-label="Cam kết giao hàng">
            <div className="seg-trust-card" data-tone="orange">
              <div className="seg-trust-card__icon" aria-hidden="true">
                <Truck size={22} strokeWidth={2} />
              </div>
              <div className="seg-trust-card__body">
                <strong>99,8% đơn hàng giao đúng hẹn</strong>
                <span>Lịch giao thống nhất theo khung giờ của từng gian bếp.</span>
              </div>
            </div>
            <div className="seg-trust-card" data-tone="emerald">
              <div className="seg-trust-card__icon" aria-hidden="true">
                <Award size={22} strokeWidth={2} />
              </div>
              <div className="seg-trust-card__body">
                <strong>Đạt chuẩn ISO 22000 &amp; HACCP</strong>
                <span>Kiểm soát chất lượng từ khâu nhập hàng đến khi giao.</span>
              </div>
            </div>
            <div className="seg-trust-card" data-tone="sky">
              <div className="seg-trust-card__icon" aria-hidden="true">
                <PackageCheck size={22} strokeWidth={2} />
              </div>
              <div className="seg-trust-card__body">
                <strong>Hơn 5.000 mặt hàng</strong>
                <span>Rau củ, thịt cá, hàng đông lạnh, đồ khô và gia vị ở một đầu mối.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Photo Split + Symmetric 2-Col Value Pillars */}
      <section className="seg-band seg-band--tint">
        <div className="seg-shell">
          <div className="seg-head">
            <div className="seg-eyebrow">Năng lực cung ứng tại {config.eyebrow}</div>
            <h2 className="seg-title">Giao hàng ổn định, rõ nguồn gốc và hỗ trợ chứng từ đầy đủ</h2>
          </div>

          <div className="seg-local-bento">
            {config.sections.map((section, idx) => {
              const Icon = localSectionIcons[idx % localSectionIcons.length];
              const tone = localPillarTones[idx % localPillarTones.length];
              if (idx === 0) {
                return (
                  <article key={section.heading} className="seg-local-featured" data-tone="emerald">
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      <div className="seg-pillar-card__top">
                        <span className="seg-pillar-card__icon" aria-hidden="true">
                          <Icon size={22} strokeWidth={2} />
                        </span>
                        <span className="seg-pillar-card__num">01</span>
                      </div>
                      <h3 style={{ margin: "0 0 12px", fontSize: 22, fontWeight: 800, lineHeight: 1.3, color: "#0b241a" }}>
                        {bindViCompounds(section.heading)}
                      </h3>
                      <p style={{ margin: 0, fontSize: 15, lineHeight: 1.65, color: "#425b50" }}>
                        {bindViCompounds(section.body)}
                      </p>
                      {section.items && section.items.length > 0 && (
                        <ul className="seg-pillar-card__list">
                          {section.items.map((item) => (
                            <li key={item}>
                              <CheckCircle2 size={16} strokeWidth={2.2} aria-hidden="true" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="seg-local-featured__media">
                      <Image
                        src={brandAssets.team}
                        alt={`Đội ngũ TPS1 phục vụ tại ${config.eyebrow}`}
                        fill
                        sizes="(max-width: 1024px) 100vw, 480px"
                        style={{ objectFit: "cover" }}
                      />
                      <span className="seg-local-featured__caption">
                        Kho lạnh &amp; đội ngũ TPS1 · {config.eyebrow}
                      </span>
                    </div>
                  </article>
                );
              }

              return (
                <article key={section.heading} className="seg-pillar-card" data-tone={tone}>
                  <div className="seg-pillar-card__top">
                    <span className="seg-pillar-card__icon" aria-hidden="true">
                      <Icon size={21} strokeWidth={2} />
                    </span>
                    <span className="seg-pillar-card__num">0{idx + 1}</span>
                  </div>
                  <h3>{bindViCompounds(section.heading)}</h3>
                  <p>{bindViCompounds(section.body)}</p>
                  {section.items && section.items.length > 0 && (
                    <ul className="seg-pillar-card__list">
                      {section.items.map((item) => (
                        <li key={item}>
                          <CheckCircle2 size={16} strokeWidth={2.2} aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Custom Studio FAQ Split */}
      {config.faqs && config.faqs.length > 0 && (
        <section className="seg-band">
          <div className="seg-shell">
            <div className="seg-faq-layout">
              <div className="seg-faq-aside">
                <div className="seg-eyebrow">Hỏi đáp khu vực</div>
                <h2 className="seg-title">Câu hỏi thường gặp</h2>
                <p className="seg-desc">
                  Giải đáp nhanh về lịch giao, quy cách hàng hóa và báo giá sỉ tại {bindViCompounds(config.eyebrow)}.
                </p>
                <div className="seg-faq-helper">
                  <strong>Cần báo giá nhanh theo danh mục bếp?</strong>
                  <p>Gửi danh sách nguyên liệu qua Zalo hoặc Hotline, TPS1 xác nhận trong 2 giờ làm việc.</p>
                  <a href={phoneHref}>
                    <Phone size={15} /> Gọi ngay {siteConfig.phone}
                  </a>
                </div>
              </div>

              <div className="seg-faq-list">
                {config.faqs.map((faq, idx) => (
                  <details key={faq.question} className="seg-faq-item" open={idx === 0}>
                    <summary>
                      <span>{faq.question}</span>
                      <span className="seg-faq-item__chev" aria-hidden="true">
                        <ChevronDown size={16} strokeWidth={2.4} />
                      </span>
                    </summary>
                    <p className="seg-faq-item__ans">{bindViCompounds(faq.answer)}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. Split Bottom CTA + Uniform Related Links */}
      <section className="seg-band seg-band--warm seg-band--compact">
        <div className="seg-shell" style={{ display: "flex", flexDirection: "column", gap: 44 }}>
          <div className="seg-cta-banner">
            <div className="seg-cta-banner__copy">
              <h2>Nhận báo giá sỉ tại {bindViCompounds(config.eyebrow)} trong 24 giờ</h2>
              <p>Gửi danh sách thực phẩm cần mua qua form, Zalo hoặc gọi trực tiếp để được tư vấn quy cách và lịch giao phù hợp.</p>
            </div>
            <div className="seg-cta-banner__actions">
              <Link href="/bao-gia" className="seg-btn-primary">
                Gửi yêu cầu báo giá <ArrowRight size={17} />
              </Link>
              <a
                href={`https://zalo.me/${siteConfig.zalo}`}
                className="seg-btn-glass"
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={16} /> Nhắn Zalo
              </a>
              <a href={phoneHref} className="seg-btn-glass">
                <Phone size={16} /> {siteConfig.phone}
              </a>
            </div>
          </div>

          {config.relatedLinks.length > 0 && (
            <div>
              <div className="seg-head" style={{ marginBottom: 18 }}>
                <div className="seg-eyebrow">Trang liên quan</div>
                <h2 className="seg-title" style={{ fontSize: "clamp(20px, 2vw, 24px)" }}>
                  Khu vực và ngành hàng liên quan
                </h2>
              </div>
              <ul className="seg-related-grid">
                {config.relatedLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="seg-related-card">
                      <span>{item.label}</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
