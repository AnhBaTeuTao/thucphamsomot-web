import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Beef,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Fish,
  HeartPulse,
  Home,
  Leaf,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  ReceiptText,
  ShieldCheck,
  Snowflake,
  Sprout,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import { FaqJsonLd } from "@/components/faq-json-ld";
import { productGroups, serviceAreas, type SegmentLandingConfig } from "@/lib/segment-landing-content";
import { siteConfig } from "@/lib/site";

function bindViCompounds(text: string): string {
  return text
    .replace(/Đồng Nai/g, "Đồng\u00A0Nai")
    .replace(/Biên Hòa/g, "Biên\u00A0Hòa")
    .replace(/Bình Dương/g, "Bình\u00A0Dương")
    .replace(/Long Thành/g, "Long\u00A0Thành")
    .replace(/Nhơn Trạch/g, "Nhơn\u00A0Trạch")
    .replace(/Trảng Bom/g, "Trảng\u00A0Bom")
    .replace(/Vĩnh Cửu/g, "Vĩnh\u00A0Cửu")
    .replace(/cơ quan/g, "cơ\u00A0quan")
    .replace(/nhà máy/g, "nhà\u00A0máy")
    .replace(/trường học/g, "trường\u00A0học")
    .replace(/bệnh viện/g, "bệnh\u00A0viện")
    .replace(/chất lượng/g, "chất\u00A0lượng")
    .replace(/chi tiết/g, "chi\u00A0tiết")
    .replace(/chứng nhận/g, "chứng\u00A0nhận")
    .replace(/doanh nghiệp/g, "doanh\u00A0nghiệp")
    .replace(/Doanh nghiệp/g, "Doanh\u00A0nghiệp")
    .replace(/đúng hẹn/g, "đúng\u00A0hẹn")
    .replace(/quyết toán/g, "quyết\u00A0toán");
}

function getTrustIcon(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes("vat") || lower.includes("hóa đơn")) return ReceiptText;
  if (lower.includes("iso") || lower.includes("haccp")) return Award;
  if (lower.includes("bảo hiểm")) return ShieldCheck;
  if (lower.includes("giao") || lower.includes("hẹn")) return Truck;
  if (lower.includes("khách hàng")) return Building2;
  return CheckCircle2;
}

type TrustTone = "amber" | "emerald" | "sky" | "orange";
function getTrustTone(title: string): TrustTone {
  const lower = title.toLowerCase();
  if (lower.includes("vat") || lower.includes("hóa đơn")) return "amber";
  if (lower.includes("iso") || lower.includes("haccp")) return "emerald";
  if (lower.includes("bảo hiểm") || lower.includes("5.000") || lower.includes("mặt hàng")) return "sky";
  if (lower.includes("giao") || lower.includes("hẹn")) return "orange";
  if (lower.includes("khách hàng")) return "sky";
  return "emerald";
}

type CategoryTone = "garden" | "coral" | "ocean" | "arctic" | "spice" | "herb";
function getCategoryTone(title: string): CategoryTone {
  const lower = title.toLowerCase();
  if (lower.includes("rau") || lower.includes("củ")) return "garden";
  if (lower.includes("thịt") || lower.includes("gia cầm") || lower.includes("bò") || lower.includes("heo")) return "coral";
  if (lower.includes("hải sản") || lower.includes("cá") || lower.includes("tôm")) return "ocean";
  if (lower.includes("đông lạnh") || lower.includes("cấp đông")) return "arctic";
  if (lower.includes("gia vị") || lower.includes("đồ khô")) return "spice";
  return "herb";
}

const audienceIcons = [Building2, Briefcase, HeartPulse, Home];
const audienceTones = ["emerald", "sky", "coral", "amber"] as const;
const pillarIcons = [ClipboardCheck, Clock, ShieldCheck];
const pillarTones = ["emerald", "orange", "sky"] as const;
const categoryIcons = [Leaf, Beef, Fish, Snowflake, UtensilsCrossed, Sprout];
const stepTitles = [
  "Gửi danh mục & lịch bếp",
  "Xác nhận & báo giá 24 giờ",
  "Giao định kỳ đúng quy cách",
];

export function SegmentLandingPage({ config }: { config: SegmentLandingConfig }) {
  const phoneHref = `tel:${siteConfig.phone.replace(/\s+/g, "")}`;
  const pageUrl = `${siteConfig.url}${config.path}`;

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: config.title,
    serviceType: config.serviceType,
    description: config.metaDescription,
    url: pageUrl,
    provider: {
      "@type": "LocalBusiness",
      name: siteConfig.name,
      url: siteConfig.url,
      telephone: `+84${siteConfig.zalo.slice(1)}`,
    },
    areaServed: serviceAreas.map((area) => ({ "@type": "Place", name: area.label })),
    audience: { "@type": "BusinessAudience", audienceType: config.audience },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: config.breadcrumbName, item: pageUrl },
    ],
  };

  return (
    <main className="seg-page">
      <FaqJsonLd faqs={config.faqs} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      {/* 1. Framed Editorial Hero + Semantic Trust Strip */}
      <section className="seg-band seg-band--hero">
        <div className="seg-shell">
          <div className="seg-hero">
            <div className="seg-hero__bg">
              <Image src={config.heroImage} alt={config.heroImageAlt} fill sizes="(max-width: 1200px) 100vw, 1200px" priority />
            </div>
            <div className="seg-hero__scrim" />
            <div className="seg-hero__content">
              <nav className="seg-breadcrumb" aria-label="Breadcrumb">
                <Link href="/">Trang chủ</Link>
                <span aria-hidden="true">/</span>
                <span>{config.breadcrumbName}</span>
              </nav>
              <div>
                <span className="seg-hero__pill">{bindViCompounds(config.eyebrow)}</span>
              </div>
              <h1 className="seg-hero__title">{bindViCompounds(config.title)}</h1>
              <p className="seg-hero__desc">{bindViCompounds(config.intro)}</p>
              <div className="seg-hero__actions">
                <Link href="/bao-gia" className="seg-btn-primary">
                  Gửi yêu cầu báo giá <ArrowRight size={17} />
                </Link>
                <a href={phoneHref} className="seg-btn-glass">
                  <Phone size={16} /> Gọi {siteConfig.phone}
                </a>
              </div>
            </div>
          </div>

          <div className="seg-trust-grid" aria-label="Cam kết của TPS1">
            {config.trust.map((item) => {
              const Icon = getTrustIcon(item.title);
              const tone = getTrustTone(item.title);
              return (
                <div key={item.title} className="seg-trust-card" data-tone={tone}>
                  <div className="seg-trust-card__icon" aria-hidden="true">
                    <Icon size={22} strokeWidth={2} />
                  </div>
                  <div className="seg-trust-card__body">
                    <strong>{item.title}</strong>
                    <span>{bindViCompounds(item.text)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Target Audience (Exact 4x1 Grid — ZERO 3+1 orphan) */}
      <section className="seg-band">
        <div className="seg-shell">
          <div className="seg-head">
            <div className="seg-eyebrow">Đối tượng phục vụ</div>
            <h2 className="seg-title">{config.targetsHeading}</h2>
          </div>
          <ul className="seg-audience-grid">
            {config.targets.map((target, idx) => {
              const Icon = audienceIcons[idx % audienceIcons.length];
              return (
                <li key={target} className="seg-audience-card" data-tone={audienceTones[idx % audienceTones.length]}>
                  <span className="seg-audience-card__icon" aria-hidden="true">
                    <Icon size={18} strokeWidth={2} />
                  </span>
                  <span>{target}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 3. 3 Core Value Pillars (Symmetric 3-Column Editorial Grid — ZERO 50%-empty box) */}
      <section className="seg-band seg-band--tint">
        <div className="seg-shell">
          <div className="seg-head">
            <div className="seg-eyebrow">Lợi thế vận hành</div>
            <h2 className="seg-title">{bindViCompounds("Chuẩn hóa hồ sơ, lịch giao và kiểm soát chất lượng")}</h2>
          </div>
          <div className="seg-pillars-grid">
            {config.sections.map((section, index) => {
              const Icon = pillarIcons[index % pillarIcons.length];
              return (
                <article key={section.heading} className="seg-pillar-card" data-tone={pillarTones[index % pillarTones.length]}>
                  <div className="seg-pillar-card__top">
                    <span className="seg-pillar-card__icon" aria-hidden="true">
                      <Icon size={21} strokeWidth={2} />
                    </span>
                    <span className="seg-pillar-card__num">0{index + 1}</span>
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

      {/* 4. Food Categories (Exact 3x2 Grid for 6 items — ZERO 5+1 orphan) */}
      <section className="seg-band">
        <div className="seg-shell">
          <div className="seg-head">
            <div className="seg-eyebrow">Danh mục cung ứng</div>
            <h2 className="seg-title">{config.productsHeading}</h2>
            <p className="seg-desc">{config.productsIntro}</p>
          </div>
          <div className="seg-cat-grid">
            {productGroups.map((group, idx) => {
              const Icon = categoryIcons[idx % categoryIcons.length];
              const catTone = getCategoryTone(group.label);
              return (
                <Link key={group.href} href={group.href} className="seg-cat-card" data-cat={catTone}>
                  <div>
                    <div className="seg-cat-card__head">
                      <span className="seg-cat-card__icon" aria-hidden="true">
                        <Icon size={20} strokeWidth={2} />
                      </span>
                      <h3>{group.label}</h3>
                    </div>
                    <p>{group.text}</p>
                  </div>
                  <span className="seg-cat-card__cta">
                    Xem danh mục <ArrowRight size={15} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Connected 3-Step Workflow */}
      <section className="seg-band seg-band--warm">
        <div className="seg-shell">
          <div className="seg-head">
            <div className="seg-eyebrow">Quy trình hợp tác</div>
            <h2 className="seg-title">{config.stepsHeading}</h2>
          </div>
          <ol className="seg-steps">
            {config.steps.map((step, index) => (
              <li key={step} className="seg-step-card" data-step={index + 1}>
                <span className="seg-step-card__badge">0{index + 1}</span>
                <h3 className="seg-step-card__title">{stepTitles[index] ?? `Bước ${index + 1}`}</h3>
                <p>{bindViCompounds(step)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Optional Customers Band (if configured on factory/school) */}
      {config.customers && (
        <section className="seg-band">
          <div className="seg-shell">
            <div className="seg-head">
              <div className="seg-eyebrow">Đơn vị đồng hành</div>
              <h2 className="seg-title">{config.customers.heading}</h2>
              <p className="seg-desc">{config.customers.intro}</p>
            </div>
            <ul className="seg-audience-grid">
              {config.customers.names.map((name, idx) => (
                <li key={name} className="seg-audience-card" data-tone={audienceTones[idx % audienceTones.length]}>
                  <span className="seg-audience-card__icon" aria-hidden="true">
                    <PackageCheck size={18} strokeWidth={2} />
                  </span>
                  <span>{name}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 6. Delivery Coverage (Exact 5x2 Matrix — ZERO 8+2 orphan) */}
      <section className={`seg-band ${config.customers ? "seg-band--tint" : ""}`}>
        <div className="seg-shell">
          <div className="seg-head">
            <div className="seg-eyebrow">Mạng lưới giao hàng</div>
            <h2 className="seg-title">{config.areasHeading}</h2>
            <p className="seg-desc">{bindViCompounds(config.areasIntro)}</p>
          </div>
          <div className="seg-areas-panel">
            <div className="seg-areas-hub">
              <div className="seg-areas-hub__left">
                <span className="seg-areas-hub__icon" aria-hidden="true">
                  <Truck size={18} strokeWidth={2.2} />
                </span>
                <div className="seg-areas-hub__copy">
                  <span className="seg-areas-hub__tag">
                    <span className="seg-areas-hub__dot" aria-hidden="true" />
                    Kho trung tâm Tam Hiệp, Biên&nbsp;Hòa
                  </span>
                  <span className="seg-areas-hub__sub">Điều phối trực tiếp khu vực Đông Nam Bộ</span>
                </div>
              </div>
              <span className="seg-areas-hub__sla">Xe lạnh chuyên dụng · Giao theo ca, ngày hoặc tuần</span>
            </div>
            <ul className="seg-areas-grid">
              {serviceAreas.map((area) => (
                <li key={area.href}>
                  <Link href={area.href} className="seg-area-tile">
                    <span className="seg-area-tile__left">
                      <MapPin size={15} aria-hidden="true" />
                      <span>{area.label}</span>
                    </span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 7. Custom Studio FAQ Split (ZERO raw browser triangles) */}
      <section className={`seg-band ${config.customers ? "" : "seg-band--tint"}`}>
        <div className="seg-shell">
          <div className="seg-faq-layout">
            <div className="seg-faq-aside">
              <div className="seg-eyebrow">Hỏi đáp B2B</div>
              <h2 className="seg-title">Câu hỏi thường gặp</h2>
              <p className="seg-desc">
                Tổng hợp nhanh các thông tin về hồ sơ năng lực, hóa đơn VAT, đặt hàng trực tuyến và phạm vi giao hàng.
              </p>
              <div className="seg-faq-helper">
                <strong>Cần tư vấn trực tiếp cho bếp ăn?</strong>
                <p>Đội kinh doanh B2B hỗ trợ rà danh mục hàng và gửi báo giá chi tiết trong 24 giờ.</p>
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

      {/* 8. Balanced Split CTA Banner + Uniform Related Links */}
      <section className="seg-band seg-band--compact">
        <div className="seg-shell" style={{ display: "flex", flexDirection: "column", gap: 48 }}>
          <div className="seg-cta-banner">
            <div className="seg-cta-banner__copy">
              <h2>{bindViCompounds(config.ctaTitle)}</h2>
              <p>{bindViCompounds(config.ctaText)}</p>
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

          <div>
            <div className="seg-head" style={{ marginBottom: 18 }}>
              <div className="seg-eyebrow">Tài liệu &amp; liên kết</div>
              <h2 className="seg-title" style={{ fontSize: "clamp(20px, 2vw, 24px)" }}>
                Xem thêm
              </h2>
            </div>
            <ul className="seg-related-grid">
              {config.relatedLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="seg-related-card">
                    <span>{link.label}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
