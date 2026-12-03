"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, MoveUpRight, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { siteConfig, type Locale } from "@/lib/site";

const profileText = {
  vi: {
    aria: "Hồ sơ năng lực",
    badge: "Company Profile",
    title: "Hồ sơ năng lực TPS1",
    copy: "Xem nhanh hồ sơ công ty, năng lực cung ứng và cách TPS1 làm việc với khách B2B.",
    close: "Đóng hồ sơ",
  },
  en: {
    aria: "Company profile",
    badge: "Company Profile",
    title: "TPS1 Capability Profile",
    copy: "A quick view of TPS1 company profile, supply capability, and B2B working process.",
    close: "Close profile",
  },
} satisfies Record<Locale, Record<string, string>>;

export function CompanyProfileWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const locale: Locale = pathname.startsWith("/en") ? "en" : "vi";
  const text = profileText[locale];

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className={`company-profile-fab${isOpen ? " is-open" : ""}`}
      aria-label={text.aria}
    >
      <button
        type="button"
        className="company-profile-fab__trigger"
        aria-expanded={isOpen}
        aria-controls="company-profile-fab-panel"
        aria-label={isOpen ? text.close : text.aria}
        onClick={() => setIsOpen((value) => !value)}
      >
        <span className="company-profile-fab__icon" aria-hidden="true">
          {isOpen ? <X size={16} /> : <FileText size={16} />}
        </span>
        <span className="company-profile-fab__sr-only">{isOpen ? text.close : text.badge}</span>
      </button>

      <div id="company-profile-fab-panel" className="company-profile-fab__panel" aria-hidden={!isOpen}>
        <div className="company-profile-fab__head">
          <div className="company-profile-fab__badge">
            <FileText size={14} />
            {text.badge}
          </div>
          <button
            type="button"
            className="company-profile-fab__close"
            aria-label={text.close}
            onClick={() => setIsOpen(false)}
          >
            <X size={15} />
          </button>
        </div>
        <h2>{text.title}</h2>
        <p>{text.copy}</p>
        <div className="company-profile-fab__actions">
          <a
            href={siteConfig.profilePdfUrl}
            target="_blank"
            rel="noreferrer"
            className="company-profile-fab__button"
            onClick={() => setIsOpen(false)}
          >
            {locale === "en" ? "Download company profile" : "Tải HSNL"} <MoveUpRight size={16} />
          </a>
        </div>
      </div>
    </div>
  );
}
