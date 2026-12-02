"use client";

import { useEffect, useRef, useState } from "react";

type TruckVariant = "reefer" | "produce" | "golden";

const TRIP_DURATION_MS = 5800;

function evalCubic(p0: number, p1: number, p2: number, p3: number, t: number) {
  const mt = 1 - t;
  return (
    mt * mt * mt * p0 +
    3 * mt * mt * t * p1 +
    3 * mt * t * t * p2 +
    t * t * t * p3
  );
}

function evalCubicDeriv(p0: number, p1: number, p2: number, p3: number, t: number) {
  const mt = 1 - t;
  return (
    3 * mt * mt * (p1 - p0) +
    6 * mt * t * (p2 - p1) +
    3 * t * t * (p3 - p2)
  );
}

/**
 * Đánh giá chính xác điểm (x, y) và tiếp tuyến (dx, dy) trên đường cong quy trình:
 * M 85 75 C 230 16, 350 134, 500 75 C 650 16, 770 134, 915 75 (viewBox 1000x150)
 */
function sampleProcessWave(u: number) {
  if (u <= 0.5) {
    const s = u * 2;
    return {
      x: evalCubic(85, 230, 350, 500, s),
      y: evalCubic(75, 16, 134, 75, s),
      dx: evalCubicDeriv(85, 230, 350, 500, s) * 2,
      dy: evalCubicDeriv(75, 16, 134, 75, s) * 2,
    };
  }
  const s = (u - 0.5) * 2;
  return {
    x: evalCubic(500, 650, 770, 915, s),
    y: evalCubic(75, 16, 134, 75, s),
    dx: evalCubicDeriv(500, 650, 770, 915, s) * 2,
    dy: evalCubicDeriv(75, 16, 134, 75, s) * 2,
  };
}

function pickNextVariant(tripIndex: number, prev: TruckVariant, tripsSinceGolden: number): TruckVariant {
  if (tripIndex === 0) return "reefer";
  if (tripIndex === 1) return "produce";
  // Xe Hoàng Kim hiếm (~12% tỉ lệ, không xuất hiện 2 chuyến liên tiếp, bảo đảm có thưởng sau tối đa 9 chuyến)
  if (prev !== "golden" && (tripsSinceGolden >= 8 || Math.random() < 0.12)) {
    return "golden";
  }
  if (prev === "reefer") return Math.random() < 0.72 ? "produce" : "reefer";
  if (prev === "produce") return Math.random() < 0.72 ? "reefer" : "produce";
  return Math.random() < 0.5 ? "reefer" : "produce";
}

function TruckSvg({ variant }: { variant: TruckVariant }) {
  if (variant === "golden") {
    // PHIÊN BẢN HIẾM: XE HOÀNG KIM ĐẶC BIỆT TPS1 (Vàng ánh kim + Xanh ngọc hoàng gia + Sao lấp lánh + Shimmer)
    return (
      <svg
        width="96"
        height="52"
        viewBox="0 0 96 52"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="tps1-truck-svg tps1-truck-svg--golden"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="tps1-gold-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff7c2" />
            <stop offset="32%" stopColor="#fbbf24" />
            <stop offset="68%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#fef08a" />
          </linearGradient>
          <linearGradient id="tps1-gold-cab" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f766e" />
            <stop offset="55%" stopColor="#065f46" />
            <stop offset="100%" stopColor="#043927" />
          </linearGradient>
          <linearGradient id="tps1-gold-beam" x1="0" y1="0.5" x2="1" y2="0.5">
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="tps1-gold-sheen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <clipPath id="tps1-gold-box-clip">
            <rect x="14" y="9" width="47" height="27" rx="4" />
          </clipPath>
        </defs>

        {/* Đuôi sao lấp lánh hoàng kim phía sau xe */}
        <g className="tps1-truck-sparkles">
          <path d="M5 18 L6.2 15.2 L7.4 18 L10.2 19.2 L7.4 20.4 L6.2 23.2 L5 20.4 L2.2 19.2 Z" fill="#f59e0b" />
          <path d="M9.5 29 L10.3 27 L11.1 29 L13.1 29.8 L11.1 30.6 L10.3 32.6 L9.5 30.6 L7.5 29.8 Z" fill="#fbbf24" />
          <circle cx="4.5" cy="27.5" r="1.3" fill="#fde047" />
          <circle cx="10.5" cy="12" r="1.4" fill="#fcd34d" />
        </g>

        {/* Bóng đổ ánh vàng mềm dưới gầm */}
        <ellipse cx="48" cy="46.5" rx="34" ry="3.2" fill="#92400e" fillOpacity="0.18" />

        {/* Luồng đèn pha vàng sang trọng */}
        <polygon points="82,27 96,21 96,38 82,34" fill="url(#tps1-gold-beam)" />

        {/* Cục lạnh nóc thùng viền vàng */}
        <rect x="44" y="5.5" width="14" height="4.5" rx="2" fill="#065f46" stroke="#fbbf24" strokeWidth="1" />
        <line x1="47" y1="7.7" x2="55" y2="7.7" stroke="#fde047" strokeWidth="1" strokeLinecap="round" />

        {/* Thùng xe Hoàng Kim ánh kim loại */}
        <rect x="14" y="9" width="47" height="27" rx="4" fill="url(#tps1-gold-body)" stroke="#b45309" strokeWidth="1.2" />
        {/* Dải xanh ngọc hoàng gia chân thùng */}
        <path d="M14.6 30 H60.4 V32 C60.4 33.9 58.9 35.4 57 35.4 H18 C16.1 35.4 14.6 33.9 14.6 32 Z" fill="#065f46" />
        <line x1="15.5" y1="29.6" x2="59.5" y2="29.6" stroke="#fef08a" strokeWidth="1.1" />

        {/* Huy hiệu 3 lá vàng-xanh + chữ TPS1 nổi bật */}
        <g transform="translate(20, 13.5)">
          <circle cx="5.5" cy="6.8" r="5" fill="#065f46" stroke="#fef08a" strokeWidth="0.9" />
          <path d="M5.5 2.7 C6.8 4.4 6.8 6.4 5.5 8.1 C4.2 6.4 4.2 4.4 5.5 2.7 Z" fill="#4ade80" />
          <path d="M2.8 4.9 C4.4 5.5 5.1 7.2 4.9 9.0 C3.2 8.2 2.4 6.7 2.8 4.9 Z" fill="#86efac" />
          <path d="M8.2 4.9 C6.6 5.5 5.9 7.2 6.1 9.0 C7.8 8.2 8.6 6.7 8.2 4.9 Z" fill="#86efac" />
        </g>
        <text
          x="33.5"
          y="23.2"
          fill="#052e16"
          fontSize="9.2"
          fontWeight="900"
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="0.4"
        >
          TPS1
        </text>
        <text
          x="33.8"
          y="27.8"
          fill="#78350f"
          fontSize="4.2"
          fontWeight="800"
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="0.8"
        >
          PRESTIGE
        </text>

        {/* Vệt ánh sáng shimmer lướt qua thùng vàng */}
        <g clipPath="url(#tps1-gold-box-clip)">
          <rect
            x="14"
            y="8"
            width="18"
            height="30"
            fill="url(#tps1-gold-sheen)"
            className="tps1-truck-shimmer"
          />
        </g>

        {/* Cabin xanh ngọc hoàng gia viền vàng */}
        <path
          d="M61 15 H72.5 C75.2 15 77.6 16.6 78.8 19 L82.6 26.2 C83.2 27.3 83.5 28.5 83.5 29.8 V35.2 C83.5 36.8 82.2 38 80.6 38 H61 V15 Z"
          fill="url(#tps1-gold-cab)"
          stroke="#fbbf24"
          strokeWidth="1.2"
        />
        {/* Kính lái ánh trời */}
        <path d="M64.5 17.6 H72.2 C74 17.6 75.6 18.6 76.5 20.2 L78.8 24.8 H64.5 V17.6 Z" fill="#cffafe" />
        <line x1="66.5" y1="23.4" x2="71.5" y2="18.6" stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.8" strokeLinecap="round" />
        {/* Đèn pha & cản trước mạ vàng */}
        <rect x="80.2" y="28.2" width="3.5" height="4.4" rx="1.4" fill="#fef08a" />
        <rect x="78" y="34.4" width="6.5" height="2.8" rx="1.2" fill="#fbbf24" />
        {/* Gầm chassis */}
        <rect x="16" y="35.6" width="63" height="3.2" rx="1.2" fill="#064e3b" />

        {/* Bánh sau mâm vàng quay */}
        <g transform="translate(27, 40)">
          <g className="tps1-truck-wheel">
            <circle r="6.2" fill="#1e293b" />
            <circle r="3.6" fill="#fbbf24" />
            <circle r="1.5" fill="#064e3b" />
            <line x1="-3" y1="0" x2="3" y2="0" stroke="#fef08a" strokeWidth="0.9" />
            <line x1="0" y1="-3" x2="0" y2="3" stroke="#fef08a" strokeWidth="0.9" />
          </g>
        </g>
        {/* Bánh trước mâm vàng quay */}
        <g transform="translate(71, 40)">
          <g className="tps1-truck-wheel">
            <circle r="6.2" fill="#1e293b" />
            <circle r="3.6" fill="#fbbf24" />
            <circle r="1.5" fill="#064e3b" />
            <line x1="-3" y1="0" x2="3" y2="0" stroke="#fef08a" strokeWidth="0.9" />
            <line x1="0" y1="-3" x2="0" y2="3" stroke="#fef08a" strokeWidth="0.9" />
          </g>
        </g>
      </svg>
    );
  }

  if (variant === "produce") {
    // XE 2: XE NÔNG SẢN TƯƠI SẠCH EXPRESS (Sọc xanh lá tươi + Cam năng động TPS1 + Dải gió tốc độ)
    return (
      <svg
        width="92"
        height="50"
        viewBox="0 0 92 50"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="tps1-truck-svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="tps1-prod-box" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#ecfdf5" />
          </linearGradient>
          <linearGradient id="tps1-prod-cab" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <linearGradient id="tps1-prod-beam" x1="0" y1="0.5" x2="1" y2="0.5">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Vệt gió tốc độ năng động phía sau */}
        <line x1="3" y1="18" x2="10" y2="18" stroke="#10b981" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
        <line x1="1" y1="24" x2="9" y2="24" stroke="#f97316" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        <line x1="4" y1="30" x2="10" y2="30" stroke="#10b981" strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />

        <ellipse cx="47" cy="45" rx="32" ry="3" fill="#0f172a" fillOpacity="0.14" />
        <polygon points="80,26 92,22 92,36 80,33" fill="url(#tps1-prod-beam)" />

        {/* Thùng xe xanh-trắng năng động */}
        <rect x="13" y="9" width="46" height="26.5" rx="4" fill="url(#tps1-prod-box)" stroke="#16a34a" strokeWidth="1.3" />
        {/* Dải sọc chéo cam & xanh lá tươi */}
        <path d="M13.6 29.5 H58.4 V32 C58.4 33.7 57 35 55.3 35 H16.7 C15 35 13.6 33.7 13.6 32 Z" fill="#16a34a" />
        <path d="M13.6 26.8 H58.4 V29.6 H13.6 Z" fill="#f97316" />

        {/* Biểu tượng 3 lá tươi + chữ TPS1 */}
        <g transform="translate(18, 12.2)">
          <path d="M5.5 0.5 C7.2 2.8 7.2 5.4 5.5 7.6 C3.8 5.4 3.8 2.8 5.5 0.5 Z" fill="#16a34a" />
          <path d="M2.2 3.2 C4.2 4.0 5.0 6.2 4.6 8.5 C2.6 7.5 1.6 5.6 2.2 3.2 Z" fill="#22c55e" />
          <path d="M8.8 3.2 C6.8 4.0 6.0 6.2 6.4 8.5 C8.4 7.5 9.4 5.6 8.8 3.2 Z" fill="#22c55e" />
          <path d="M1.2 6.8 A5.2 5.2 0 0 0 9.8 6.8" stroke="#f97316" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </g>
        <text
          x="32"
          y="22"
          fill="#0f6f4b"
          fontSize="9"
          fontWeight="900"
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="0.3"
        >
          TPS1
        </text>
        <text
          x="32.2"
          y="25.6"
          fill="#ea580c"
          fontSize="3.9"
          fontWeight="800"
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="0.5"
        >
          FRESH EXPRESS
        </text>

        {/* Cabin cam nổi bật */}
        <path
          d="M59 15 H70.5 C73.2 15 75.5 16.5 76.8 18.8 L80.5 25.8 C81.1 26.8 81.4 28 81.4 29.2 V34.8 C81.4 36.2 80.2 37.4 78.8 37.4 H59 V15 Z"
          fill="url(#tps1-prod-cab)"
          stroke="#c2410c"
          strokeWidth="1.1"
        />
        <path d="M62.5 17.5 H70 C71.8 17.5 73.3 18.5 74.2 20 L76.4 24.4 H62.5 V17.5 Z" fill="#e0f2fe" />
        <rect x="78.2" y="27.8" width="3.3" height="4.2" rx="1.2" fill="#fef08a" />
        <rect x="15" y="35.2" width="62" height="3" rx="1.2" fill="#1e293b" />

        {/* Bánh xe quay */}
        <g transform="translate(26, 39)">
          <g className="tps1-truck-wheel">
            <circle r="5.8" fill="#1e293b" />
            <circle r="3.1" fill="#e2e8f0" />
            <circle r="1.2" fill="#ea580c" />
            <line x1="-2.6" y1="0" x2="2.6" y2="0" stroke="#64748b" strokeWidth="0.9" />
            <line x1="0" y1="-2.6" x2="0" y2="2.6" stroke="#64748b" strokeWidth="0.9" />
          </g>
        </g>
        <g transform="translate(69, 39)">
          <g className="tps1-truck-wheel">
            <circle r="5.8" fill="#1e293b" />
            <circle r="3.1" fill="#e2e8f0" />
            <circle r="1.2" fill="#ea580c" />
            <line x1="-2.6" y1="0" x2="2.6" y2="0" stroke="#64748b" strokeWidth="0.9" />
            <line x1="0" y1="-2.6" x2="0" y2="2.6" stroke="#64748b" strokeWidth="0.9" />
          </g>
        </g>
      </svg>
    );
  }

  // XE 1: XE LẠNH CHUẨN THỰC PHẨM SỐ MỘT (Thùng lạnh bảo ôn trắng + Xanh ngọc TPS1 + Cục lạnh nóc xe)
  return (
    <svg
      width="92"
      height="50"
      viewBox="0 0 92 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="tps1-truck-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="tps1-reefer-cab" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#14b87a" />
          <stop offset="100%" stopColor="#0f6f4b" />
        </linearGradient>
        <linearGradient id="tps1-reefer-beam" x1="0" y1="0.5" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Hơi lạnh nhẹ bay phía sau thùng bảo ôn */}
      <circle cx="8" cy="20" r="2.2" fill="#bae6fd" fillOpacity="0.65" />
      <circle cx="4.5" cy="24.5" r="1.6" fill="#e0f2fe" fillOpacity="0.55" />
      <circle cx="8.5" cy="29" r="1.4" fill="#bae6fd" fillOpacity="0.45" />

      <ellipse cx="47" cy="45" rx="32" ry="3" fill="#0f172a" fillOpacity="0.14" />
      <polygon points="80,26 92,22 92,36 80,33" fill="url(#tps1-reefer-beam)" />

      {/* Cục máy lạnh nóc thùng xe */}
      <rect x="44" y="5.5" width="13.5" height="4.2" rx="1.8" fill="#0f6f4b" />
      <line x1="46.8" y1="7.6" x2="54.5" y2="7.6" stroke="#a7f3d0" strokeWidth="1" strokeLinecap="round" />

      {/* Thùng bảo ôn trắng tinh chuẩn xe lạnh TPS1 */}
      <rect x="13" y="9" width="46" height="26.5" rx="4" fill="#ffffff" stroke="#0f6f4b" strokeWidth="1.3" />
      {/* Dải xanh ngọc + viền cam dưới chân thùng */}
      <path d="M13.6 29.8 H58.4 V32 C58.4 33.7 57 35 55.3 35 H16.7 C15 35 13.6 33.7 13.6 32 Z" fill="#0f6f4b" />
      <line x1="14.5" y1="29.2" x2="57.5" y2="29.2" stroke="#f97316" strokeWidth="1.4" />

      {/* Logo 3 lá + chữ TPS1 */}
      <g transform="translate(18, 13)">
        <path d="M5.5 0.5 C7.2 2.8 7.2 5.4 5.5 7.6 C3.8 5.4 3.8 2.8 5.5 0.5 Z" fill="#0f6f4b" />
        <path d="M2.2 3.2 C4.2 4.0 5.0 6.2 4.6 8.5 C2.6 7.5 1.6 5.6 2.2 3.2 Z" fill="#14b87a" />
        <path d="M8.8 3.2 C6.8 4.0 6.0 6.2 6.4 8.5 C8.4 7.5 9.4 5.6 8.8 3.2 Z" fill="#14b87a" />
        <path d="M1.2 6.8 A5.2 5.2 0 0 0 9.8 6.8" stroke="#f97316" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </g>
      <text
        x="32"
        y="22.4"
        fill="#0f6f4b"
        fontSize="9"
        fontWeight="900"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="0.3"
      >
        TPS1
      </text>
      <text
        x="32.2"
        y="26.2"
        fill="#0284c7"
        fontSize="3.8"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="0.5"
      >
        COLD CHAIN
      </text>

      {/* Cabin xanh ngọc TPS1 */}
      <path
        d="M59 15 H70.5 C73.2 15 75.5 16.5 76.8 18.8 L80.5 25.8 C81.1 26.8 81.4 28 81.4 29.2 V34.8 C81.4 36.2 80.2 37.4 78.8 37.4 H59 V15 Z"
        fill="url(#tps1-reefer-cab)"
        stroke="#065f46"
        strokeWidth="1.1"
      />
      <path d="M62.5 17.5 H70 C71.8 17.5 73.3 18.5 74.2 20 L76.4 24.4 H62.5 V17.5 Z" fill="#e0f2fe" />
      <rect x="78.2" y="27.8" width="3.3" height="4.2" rx="1.2" fill="#fef08a" />
      <rect x="15" y="35.2" width="62" height="3" rx="1.2" fill="#1e293b" />

      {/* Bánh xe quay */}
      <g transform="translate(26, 39)">
        <g className="tps1-truck-wheel">
          <circle r="5.8" fill="#1e293b" />
          <circle r="3.1" fill="#e2e8f0" />
          <circle r="1.2" fill="#0f6f4b" />
          <line x1="-2.6" y1="0" x2="2.6" y2="0" stroke="#64748b" strokeWidth="0.9" />
          <line x1="0" y1="-2.6" x2="0" y2="2.6" stroke="#64748b" strokeWidth="0.9" />
        </g>
      </g>
      <g transform="translate(69, 39)">
        <g className="tps1-truck-wheel">
          <circle r="5.8" fill="#1e293b" />
          <circle r="3.1" fill="#e2e8f0" />
          <circle r="1.2" fill="#0f6f4b" />
          <line x1="-2.6" y1="0" x2="2.6" y2="0" stroke="#64748b" strokeWidth="0.9" />
          <line x1="0" y1="-2.6" x2="0" y2="2.6" stroke="#64748b" strokeWidth="0.9" />
        </g>
      </g>
    </svg>
  );
}

export function ProcessDeliveryTruck() {
  const trackRef = useRef<HTMLDivElement>(null);
  const truckRef = useRef<HTMLDivElement>(null);
  const [variant, setVariant] = useState<TruckVariant>("reefer");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forced = params.get("truck") as TruckVariant | null;
    const validForced =
      forced === "reefer" || forced === "produce" || forced === "golden" ? forced : null;
    if (validForced) {
      setVariant(validForced);
    }

    const startWall = performance.now();
    let lastTrip = -1;
    let currentVariant: TruckVariant = validForced ?? "reefer";
    let tripsSinceGolden = 0;
    let rafId = 0;

    const tick = () => {
      const track = trackRef.current;
      const truck = truckRef.current;
      if (track && truck) {
        const w = track.clientWidth;
        const h = track.clientHeight || 150;
        if (w > 40) {
          const elapsed = performance.now() - startWall;
          const tripIndex = Math.floor(elapsed / TRIP_DURATION_MS);
          const u = (elapsed % TRIP_DURATION_MS) / TRIP_DURATION_MS;

          if (tripIndex !== lastTrip) {
            lastTrip = tripIndex;
            if (!validForced) {
              const next = pickNextVariant(tripIndex, currentVariant, tripsSinceGolden);
              currentVariant = next;
              tripsSinceGolden = next === "golden" ? 0 : tripsSinceGolden + 1;
              setVariant(next);
            }
          }

          const pt = sampleProcessWave(u);
          const px = (pt.x / 1000) * w;
          const py = (pt.y / 150) * h;
          const tx = (pt.dx / 1000) * w;
          const ty = (pt.dy / 150) * h;
          const angleDeg = Math.atan2(ty, tx) * (180 / Math.PI);
          // Rung giảm xóc cực nhẹ tạo cảm giác xe đang chạy thật trên đường
          const bounceY = Math.sin(elapsed * 0.022) * 1.1;

          // Fade êm ở 2 đầu trạm 01 và trạm 03
          const fadeIn = Math.min(1, u / 0.055);
          const fadeOut = Math.min(1, (1 - u) / 0.055);
          const opacity = Math.min(fadeIn, fadeOut);

          truck.style.opacity = opacity.toFixed(3);
          truck.style.transform = `translate3d(${(px - 46).toFixed(2)}px, ${(py - 41 + bounceY).toFixed(2)}px, 0) rotate(${angleDeg.toFixed(2)}deg)`;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div ref={trackRef} className="tps1-wave-trucks" aria-hidden="true">
      <div ref={truckRef} className="tps1-wave-truck-actor">
        <TruckSvg variant={variant} />
      </div>
    </div>
  );
}
