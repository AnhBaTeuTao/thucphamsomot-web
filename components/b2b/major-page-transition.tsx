"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Leaf } from "lucide-react";
import { brandAssets } from "@/lib/brand";
import { isMajorPageTransitionSuppressed } from "@/lib/category-transition-config";
import {
  FOOD_CUTOUT_POOL,
  computeTightPackedFoodLayout,
  drawPackedFoodsFrame,
  preloadAllFoodCutouts,
  type RealFoodCutout,
} from "@/lib/food-packing-engine";

export type { RealFoodCutout };
export { FOOD_CUTOUT_POOL };

export type MajorNavMeta = {
  title: string;
  subtitle: string;
  pills: [string, string, string];
  badge?: string;
};

export const MAJOR_NAV_PAGES: Record<string, MajorNavMeta> = {
  "/gioi-thieu": {
    title: "Giới Thiệu",
    subtitle: "Nguồn thực phẩm sạch từ nông trại đến gian bếp từ năm 2017",
    pills: ["Chuẩn ISO 22000 & HACCP", "100% Rõ nguồn gốc", "Bảo hiểm 5 tỷ đồng"],
  },
  "/san-pham": {
    title: "Danh Mục Hàng Hóa",
    subtitle: "Rau củ quả Đà Lạt, thịt cá tươi sống & hơn 5.000 mặt hàng sạch",
    pills: ["Rau củ tươi mỗi sáng", "Thịt cá kiểm dịch", "Đồ khô & Gia vị chính ngạch"],
  },
  "/nganh-hang": {
    title: "Ngành Hàng",
    subtitle: "Thực phẩm tươi sạch tuyển chọn cho từng loại hình bếp ăn",
    pills: ["Bếp công nghiệp & Nhà máy", "Trường học & Bệnh viện", "Nhà hàng & Chuỗi F&B"],
  },
  "/quy-trinh": {
    title: "Quy Trình Giao Nhận",
    subtitle: "Chuỗi xe lạnh chuyên dụng giữ trọn độ tươi đến tận bếp",
    pills: ["Tuyển chọn tại nguồn", "Xe lạnh chuyên dụng", "Giao đúng giờ mở bếp"],
  },
  "/blog": {
    title: "Blog & Kiến Thức",
    subtitle: "Cẩm nang an toàn thực phẩm & dinh dưỡng cho người quản lý bếp",
    pills: ["An toàn thực phẩm", "Truy xuất nguồn gốc", "Kinh nghiệm bếp tập thể"],
  },
  "/lien-he": {
    title: "Liên Hệ",
    subtitle: "Đồng hành cung ứng nguồn thực phẩm sạch & ổn định mỗi ngày",
    pills: ["Xác nhận trong 2 giờ làm việc", "Báo giá trong 24 giờ", "Hóa đơn VAT đầy đủ"],
  },
  "/en/about": {
    title: "About TPS1",
    subtitle: "Farm-to-kitchen clean food supply chain since 2017",
    pills: ["ISO 22000 & HACCP", "100% Traceable Origin", "5B VND Food Safety Insurance"],
    badge: "FRESH CLEAN FOOD NO.1 · DAILY HARVEST",
  },
  "/en/products": {
    title: "Product Catalog",
    subtitle: "Da Lat fresh produce, inspected meats & 5,000+ clean food SKUs",
    pills: ["Morning Fresh Produce", "Inspected Meats & Seafood", "Authentic Dry Goods & Spices"],
    badge: "FRESH CLEAN FOOD NO.1 · DAILY HARVEST",
  },
  "/en/ingredients": {
    title: "Industries We Serve",
    subtitle: "Fresh, traceable ingredients tailored to every commercial kitchen model",
    pills: ["Industrial & Factory Canteens", "Schools & Hospitals", "Restaurants & F&B Chains"],
    badge: "FRESH CLEAN FOOD NO.1 · DAILY HARVEST",
  },
  "/en/delivery": {
    title: "Delivery Process",
    subtitle: "Dedicated cold-chain fleet preserving peak freshness to your kitchen",
    pills: ["Selected at Source", "Dedicated Cold Trucks", "On-Time Kitchen Delivery"],
    badge: "FRESH CLEAN FOOD NO.1 · DAILY HARVEST",
  },
  "/en/news": {
    title: "Insights & Blog",
    subtitle: "Food safety handbook & nutrition insights for kitchen managers",
    pills: ["Food Safety Standards", "Full Traceability", "Industrial Kitchen Operations"],
    badge: "FRESH CLEAN FOOD NO.1 · DAILY HARVEST",
  },
  "/en/contact": {
    title: "Contact Us",
    subtitle: "Your trusted partner for clean, stable daily food supply",
    pills: ["2-Hour Confirmation", "24-Hour Quotation", "Full VAT Invoices"],
    badge: "FRESH CLEAN FOOD NO.1 · DAILY HARVEST",
  },
};

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getEffectiveZoomPercent(): number {
  if (typeof window === "undefined") return 100;
  if (window.outerWidth > 0 && window.innerWidth > 0) {
    const ratio = (window.outerWidth / window.innerWidth) * 100;
    if (ratio >= 20 && ratio <= 400 && Math.abs(ratio - 100) > 6) {
      return Math.round(ratio);
    }
  }
  if (window.innerWidth >= 2400) return 60;
  if (window.innerWidth >= 1950) return 75;
  return 100;
}

export function pickUniqueRandomFoods(count = 12): RealFoodCutout[] {
  return shuffle(FOOD_CUTOUT_POOL).slice(0, Math.min(count, FOOD_CUTOUT_POOL.length));
}

export function normalizeMajorPath(rawHref: string): string {
  const withoutHash = rawHref.split("#")[0] || "/";
  const withoutQuery = withoutHash.split("?")[0] || "/";
  const trimmed = withoutQuery.replace(/\/+$/, "");
  return trimmed || "/";
}

export function dispatchMajorPageTransition(rawHref: string, currentPathname: string) {
  if (typeof window === "undefined") return;
  const target = normalizeMajorPath(rawHref);
  const current = normalizeMajorPath(currentPathname);
  if (target === current) return;
  if (!Object.prototype.hasOwnProperty.call(MAJOR_NAV_PAGES, target)) return;

  window.dispatchEvent(
    new CustomEvent("tps1:major-page-transition", {
      detail: { href: target },
    })
  );
}

type TransitionPhase = "pack" | "disperse";

type TransitionRun = {
  id: number;
  href: string;
  phase: TransitionPhase;
  zoomPct: number;
  title: string;
  subtitle: string;
  pills: [string, string, string];
  badge: string;
};

const DEFAULT_BADGE = "THỰC PHẨM SẠCH SỐ 1 · TƯƠI MỚI MỖI NGÀY";
const PACK_STAGE_MS = 860;
const DISPERSE_DURATION_MS = 640;
const MAX_HOLD_FOR_ROUTE_MS = 6500;

export function MajorPageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [transition, setTransition] = useState<TransitionRun | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootMptRef = useRef<HTMLDivElement>(null);
  const currentPathRef = useRef<string>(normalizeMajorPath(pathname || "/"));
  const prevPathRef = useRef<string>(normalizeMajorPath(pathname || "/"));
  const pendingNavRef = useRef<{ href: string; runId: number; startedAt: number } | null>(null);
  const releaseDisperseRef = useRef<(() => void) | null>(null);
  const lastTriggerRef = useRef<{ href: string; time: number }>({ href: "", time: 0 });
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number>(0);
  const seqRef = useRef(0);

  // Defer preloading & baking 27 food cutouts until AFTER the homepage Logo Intro finishes
  // so 27 canvas shadowBlur bakes never compete with the Phase 1 Logo Intro animation on page load!
  useEffect(() => {
    let timerId = 0;
    const startPreload = () => {
      window.clearTimeout(timerId);
      preloadAllFoodCutouts();
    };

    if (
      document.documentElement.classList.contains("tps1-intro-docking") ||
      document.documentElement.classList.contains("tps1-3d-boot") ||
      window.location.pathname === "/"
    ) {
      window.addEventListener("tps1-intro-finished", startPreload, { once: true });
      timerId = window.setTimeout(startPreload, 9500);
      return () => {
        window.removeEventListener("tps1-intro-finished", startPreload);
        window.clearTimeout(timerId);
      };
    }

    timerId = window.setTimeout(startPreload, 400);
    return () => window.clearTimeout(timerId);
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const runTransition = useCallback(
    (rawHref: string, fromPathnameChange = false) => {
      const cleanPath = normalizeMajorPath(rawHref);
      if (isMajorPageTransitionSuppressed(cleanPath)) return;
      const meta = MAJOR_NAV_PAGES[cleanPath];
      if (!meta) return;

      const now = Date.now();
      if (lastTriggerRef.current.href === cleanPath && now - lastTriggerRef.current.time < 1200) {
        return;
      }

      lastTriggerRef.current = { href: cleanPath, time: now };
      clearTimers();
      releaseDisperseRef.current = null;
      seqRef.current += 1;
      const runId = seqRef.current;

      // Ghi nhận đích đang chuyển tới để khi pathname thực sự đổi xong -> MỞ MÀN LUÔN, tuyệt đối KHÔNG chạy lại lần 2!
      pendingNavRef.current = fromPathnameChange
        ? null
        : { href: cleanPath, runId, startedAt: now };

      setTransition({
        id: runId,
        href: cleanPath,
        phase: "pack",
        zoomPct: getEffectiveZoomPercent(),
        title: meta.title,
        subtitle: meta.subtitle,
        pills: meta.pills,
        badge: meta.badge ?? DEFAULT_BADGE,
      });

      // Failsafe unmount (kể cả khi mạng/compile chậm tối đa MAX_HOLD_FOR_ROUTE_MS)
      const safetyTimer = window.setTimeout(() => {
        if (pendingNavRef.current?.runId === runId) {
          pendingNavRef.current = null;
        }
        releaseDisperseRef.current = null;
        setTransition((prev) => (prev && prev.id === runId ? null : prev));
      }, MAX_HOLD_FOR_ROUTE_MS + DISPERSE_DURATION_MS + 650);
      timersRef.current.push(safetyTimer);
    },
    [clearTimers]
  );

  const activeRunId = transition?.id ?? null;
  const activeRunHref = transition?.href ?? "";
  const activeZoomPct = transition?.zoomPct ?? 100;

  // Phase 1 (0ms -> 860ms): Full-viewport 3-Tier Tight Packing Elastic Pop-In -> Phase 2 (860ms -> 1500ms): Card exits first, then In-Place Circular Wave Reveal
  useEffect(() => {
    if (activeRunId === null) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const runId = activeRunId;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Cap DPR cleanly (1.25 Desktop / 1.5 Mobile) to eliminate redundant fill-rate overdraw on large screens
    const dpr = Math.min(window.devicePixelRatio || 1, vw >= 1024 ? 1.25 : 1.5);

    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);

    const pieces = computeTightPackedFoodLayout(vw, vh, activeZoomPct);
    const startMs = performance.now();
    let dispersed = false;
    let frozenStaticFrame = false;

    if (rootMptRef.current) {
      rootMptRef.current.dataset.mptPieces = String(pieces.length);
      rootMptRef.current.dataset.mptDrawn = "0";
    }

    const triggerDisperse = () => {
      if (dispersed) return;
      dispersed = true;

      if (!frozenStaticFrame) {
        drawPackedFoodsFrame(ctx, vw, vh, dpr, pieces, PACK_STAGE_MS, { instantReveal: true });
      }

      setTransition((prev) => (prev && prev.id === runId ? { ...prev, phase: "disperse" } : prev));

      // Hẹn giờ nền để pha disperse vẫn tự kết thúc đúng hạn ngay cả khi tab đang bị ẩn (rAF tạm dừng)
      const bgDisperseDoneTimer = window.setTimeout(() => {
        setTransition((prev) => (prev && prev.id === runId ? null : prev));
      }, DISPERSE_DURATION_MS + 60);
      timersRef.current.push(bgDisperseDoneTimer);

      const disperseStartMs = performance.now();
      const tickDisperse = (nowMs: number) => {
        const dispElapsed = nowMs - disperseStartMs;
        const res = drawPackedFoodsFrame(ctx, vw, vh, dpr, pieces, PACK_STAGE_MS, {
          mode: "disperse",
          disperseElapsedMs: dispElapsed,
        });
        if (rootMptRef.current) {
          rootMptRef.current.dataset.mptDrawn = String(res.visibleCount);
        }
        if (dispElapsed >= DISPERSE_DURATION_MS || res.allSettled) {
          setTransition((prev) => (prev && prev.id === runId ? null : prev));
          return;
        }
        rafRef.current = window.requestAnimationFrame(tickDisperse);
      };
      rafRef.current = window.requestAnimationFrame(tickDisperse);
    };

    let packReady = false;
    const tryDisperseWhenRouteReady = () => {
      if (dispersed) return;
      packReady = true;
      // Chỉ mở màn khi trang đích đã thực sự mount (pathname === activeRunHref) hoặc đã quá thời gian chờ an toàn!
      if (currentPathRef.current === activeRunHref || !pendingNavRef.current) {
        triggerDisperse();
      } else {
        // Giữ màn đóng êm cho tới khi useEffect([pathname]) gọi releaseDisperseRef.current()!
        releaseDisperseRef.current = () => {
          if (packReady && !dispersed) {
            triggerDisperse();
          }
        };
        const maxHoldTimer = window.setTimeout(() => {
          if (!dispersed) {
            if (pendingNavRef.current?.runId === runId) {
              pendingNavRef.current = null;
            }
            triggerDisperse();
          }
        }, MAX_HOLD_FOR_ROUTE_MS);
        timersRef.current.push(maxHoldTimer);
      }
    };

    const tick = (nowMs: number) => {
      const elapsed = nowMs - startMs;

      if (elapsed >= PACK_STAGE_MS) {
        tryDisperseWhenRouteReady();
        return;
      }

      if (!frozenStaticFrame) {
        const res = drawPackedFoodsFrame(ctx, vw, vh, dpr, pieces, elapsed);
        if (rootMptRef.current) {
          rootMptRef.current.dataset.mptDrawn = String(res.visibleCount);
        }
        if (res.allSettled && res.visibleCount === pieces.length) {
          frozenStaticFrame = true;
          rafRef.current = 0;
          const remaining = Math.max(0, PACK_STAGE_MS - elapsed);
          const waitTimer = window.setTimeout(tryDisperseWhenRouteReady, remaining);
          timersRef.current.push(waitTimer);
          return;
        }
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    // Hẹn giờ nền song song với rAF để pha pack vẫn hoàn tất đúng 860ms kể cả khi người dùng chuyển sang tab khác!
    const bgPackTimer = window.setTimeout(tryDisperseWhenRouteReady, PACK_STAGE_MS);
    timersRef.current.push(bgPackTimer);

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      releaseDisperseRef.current = null;
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [activeRunId, activeRunHref, activeZoomPct]);

  useEffect(() => {
    const handleCustomEvent = (ev: Event) => {
      const customEv = ev as CustomEvent<{ href?: string }>;
      if (customEv.detail?.href) {
        runTransition(customEv.detail.href, false);
      }
    };
    window.addEventListener("tps1:major-page-transition", handleCustomEvent);
    return () => {
      window.removeEventListener("tps1:major-page-transition", handleCustomEvent);
    };
  }, [runTransition]);

  useEffect(() => {
    const nextPath = normalizeMajorPath(pathname || "/");
    currentPathRef.current = nextPath;
    const prevPath = prevPathRef.current;
    prevPathRef.current = nextPath;

    if (nextPath === prevPath) return;

    // Nếu trang mới vừa tải xong khớp với đích đang mở màn chuyển trang -> MỞ MÀN NGAY (KHÔNG bao giờ chạy lại hoạt ảnh lần 2!)
    if (pendingNavRef.current && pendingNavRef.current.href === nextPath) {
      pendingNavRef.current = null;
      const release = releaseDisperseRef.current;
      releaseDisperseRef.current = null;
      if (release) {
        const id = window.requestAnimationFrame(() => release());
        return () => window.cancelAnimationFrame(id);
      }
      return;
    }

    if (!Object.prototype.hasOwnProperty.call(MAJOR_NAV_PAGES, nextPath)) return;

    const id = window.requestAnimationFrame(() => {
      runTransition(nextPath, true);
    });
    return () => window.cancelAnimationFrame(id);
  }, [pathname, runTransition]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return (
    <>
      {transition && (
        <div
          ref={rootMptRef}
          key={transition.id}
          className="tps1-mpt"
          data-major-transition-href={transition.href}
          data-mpt-phase={transition.phase}
          data-zoom-pct={transition.zoomPct}
          aria-hidden="true"
        >
          <div className={`tps1-mpt__stage${transition.phase === "disperse" ? " is-dispersing" : ""}`}>
            {/* Deep Forest Emerald Backdrop Curtain (z-index: 1) */}
            <div className="tps1-mpt__curtain" />

            {/* 60fps Retina 2D Tightly-Packed Food Pop-In & Circular Dispersal Canvas Layer (z-index: 4) */}
            <canvas ref={canvasRef} className="tps1-mpt__physics-canvas" />

            {/* Centerpiece TPS1 Target Card floating cleanly on Top (z-index: 6) */}
            <div className="tps1-mpt__center-stage">
              <div className="tps1-mpt__center">
                <div className="tps1-mpt__brand-row">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={brandAssets.logoTransparent}
                    alt="Thực Phẩm Số Một"
                    className="tps1-mpt__logo"
                    width={126}
                    height={40}
                    decoding="sync"
                    fetchPriority="high"
                  />

                  <div className="tps1-mpt__badge">
                    <span className="tps1-mpt__emblem">
                      <span className="tps1-mpt__emblem-ring" />
                      <Leaf size={13} strokeWidth={2.4} />
                    </span>
                    <span>{transition.badge}</span>
                  </div>
                </div>

                <div className="tps1-mpt__title">{transition.title}</div>
                <div className="tps1-mpt__subtitle">{transition.subtitle}</div>

                <div className="tps1-mpt__pills">
                  {transition.pills.map((pill, idx) => (
                    <span key={pill} className={`tps1-mpt__pill tps1-mpt__pill--${idx + 1}`}>
                      <span className="tps1-mpt__pill-dot" />
                      <span>{pill}</span>
                    </span>
                  ))}
                </div>

                <div className="tps1-mpt__dew-bar">
                  <span className="tps1-mpt__dew-bar-fill" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {children}
    </>
  );
}
