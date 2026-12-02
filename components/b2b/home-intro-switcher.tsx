"use client";

import { useCallback, useEffect, useState } from "react";
import { HomeIntroLoader } from "@/components/b2b/home-intro-loader";
import { HomeIntro3D } from "@/components/b2b/home-intro-3d";

export type HomeIntroMode = "3d" | "2d";

/**
 * Bộ chuyển đổi tách bạch 2 bản Intro cho trang chủ Thực Phẩm Số Một (TPS1):
 * - "3d": Bản Intro 3D Rừng mưa nhiệt đới WebGL (mặc định).
 * - "2d": Bản Intro 2D gốc của thucphamsomot-web (bảo lưu nguyên vẹn 100% tại home-intro-loader.tsx).
 *
 * Quy tắc hiển thị:
 * - CHỈ chạy đúng 1 lần khi tải mới / F5 trực tiếp tại trang chủ (`/`).
 * - Khi bấm logo quay về trang chủ từ các trang khác (hoặc sau khi F5 ở `/gioi-thieu`, `/san-pham`, `/blog`...),
 *   intro KHÔNG xuất hiện lại.
 */
const DEFAULT_INTRO_MODE: HomeIntroMode =
  process.env.NEXT_PUBLIC_HOME_INTRO_MODE === "2d" ||
  process.env.NEXT_PUBLIC_HOME_INTRO_MODE === "legacy"
    ? "2d"
    : "3d";

let hasPlayedInCurrentSpaSession = false;

type Tps1BootWindow = Window & {
  __tps1InitialPath?: string;
};

function resolveIntroConfig(): { mode: HomeIntroMode; debugTime?: number } | null {
  const params = new URLSearchParams(window.location.search);
  const rawMode = (params.get("intro") || "").trim().toLowerCase();
  const rawDebugT = params.get("introT");
  const parsedT = rawDebugT !== null ? Number.parseFloat(rawDebugT) : NaN;
  const debugTime = Number.isFinite(parsedT) ? parsedT : undefined;

  // Chế độ kiểm duyệt khung hình (?introT=...) luôn cho phép chạy
  if (debugTime !== undefined) {
    return { mode: "3d", debugTime };
  }

  // Chỉ chạy đúng 1 lần khi tải trang / F5 trực tiếp ở trang chủ "/"
  const initialPath = (window as Tps1BootWindow).__tps1InitialPath;
  const loadedDirectlyOnHome = initialPath === undefined ? window.location.pathname === "/" : initialPath === "/";
  if (!loadedDirectlyOnHome || hasPlayedInCurrentSpaSession) {
    return null;
  }

  if (rawMode === "2d" || rawMode === "legacy" || rawMode === "old") {
    return { mode: "2d" };
  }
  if (rawMode === "3d") {
    return { mode: "3d" };
  }
  return { mode: DEFAULT_INTRO_MODE };
}

export function HomeIntroSwitcher() {
  const [config, setConfig] = useState<{ mode: HomeIntroMode; debugTime?: number } | null>(null);

  const markPlayed = useCallback(() => {
    hasPlayedInCurrentSpaSession = true;
    document.documentElement.classList.remove("tps1-3d-boot");
    const curtain = document.getElementById("tps1-intro-boot-curtain");
    if (curtain) curtain.remove();
  }, []);

  useEffect(() => {
    const resolved = resolveIntroConfig();
    setConfig(resolved);
    if (!resolved || resolved.mode === "2d") {
      document.documentElement.classList.remove("tps1-3d-boot");
      const curtain = document.getElementById("tps1-intro-boot-curtain");
      if (curtain) curtain.remove();
    }
    return () => {
      // Nếu người dùng rời khỏi trang chủ sang trang khác (SPA navigation), đánh dấu đã qua intro để quay lại không hiện nữa
      if (typeof window !== "undefined" && window.location.pathname !== "/") {
        hasPlayedInCurrentSpaSession = true;
      }
    };
  }, []);

  if (!config) return null;

  if (config.mode === "2d") {
    return <HomeIntroLoader />;
  }

  return (
    <HomeIntro3D
      targetLogoSelector=".site-header .site-brand__mark img"
      debugTime={config.debugTime}
      onComplete={markPlayed}
    />
  );
}
