import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ClipboardCheck,
  FileText,
  ShieldCheck,
  Snowflake,
  Truck,
  Utensils,
} from "lucide-react";
import { makeMetadata } from "@/lib/seo";

export const metadata = makeMetadata({
  title: "Quy trình giao nhận thực phẩm theo ISO 22000",
  description: "Sáu bước giao nhận của TPS1 theo ISO 22000 và HACCP: lên kế hoạch, thu mua và kiểm dịch, sơ chế, lưu kho lạnh, vận chuyển xe lạnh, bàn giao tại bếp.",
  path: "/quy-trinh",
});

const PROCESS_STEPS = [
  {
    title: "Tiếp nhận đơn và lên kế hoạch",
    rawTitle: "Tiếp nhận đơn và lên kế hoạch",
    desc: "Nhận PO (đơn đặt hàng) từ đối tác qua hệ thống đặt hàng trực tuyến. Bộ phận điều phối lên kế hoạch thu mua và phân bổ nhân sự sản xuất, đảm bảo khớp với lịch giao nhận của từng nhà máy.",
    icon: FileText,
    image: "/images/process/step1.jpg",
  },
  {
    title: "Thu mua và kiểm tra đầu vào",
    rawTitle: "Thu mua và kiểm tra đầu vào",
    desc: "Nguồn hàng từ các nông trại chuẩn VietGAP được vận chuyển về kho trong đêm. Đội ngũ QA/QC tiến hành kiểm tra giấy chứng nhận thú y, test nhanh dư lượng bảo vệ thực vật trước khi nhập kho.",
    icon: ShieldCheck,
    image: "/images/process/step%202.png",
  },
  {
    title: "Sơ chế và đóng gói",
    rawTitle: "Sơ chế và đóng gói",
    desc: "Thực hiện sơ chế (làm sạch, cắt thái) theo yêu cầu định lượng riêng của từng bếp. Sản phẩm được hút chân không và dán tem nhãn truy xuất nguồn gốc rõ ràng trong phòng lạnh đạt chuẩn ISO 22000.",
    icon: Utensils,
    image: "/images/process/step3.png",
  },
  {
    title: "Bảo quản trong kho lạnh",
    rawTitle: "Bảo quản trong kho lạnh",
    desc: "Sau sơ chế, thực phẩm được chuyển vào kho mát hoặc kho đông ở nhiệt độ phù hợp với từng loại hàng. Hàng được phân loại theo tuyến để chuẩn bị giao.",
    icon: Snowflake,
    image: "/images/process/step4.png",
  },
  {
    title: "Vận chuyển bằng xe lạnh",
    rawTitle: "Vận chuyển bằng xe lạnh",
    desc: "Thực phẩm được chuyển từ kho lên xe tải lạnh chuyên dụng để giao đến bếp. Hệ thống GPS và cảm biến nhiệt độ giúp theo dõi lộ trình, nhiệt độ trong suốt quá trình vận chuyển.",
    icon: Truck,
    image: "/images/process/step5.png",
  },
  {
    title: "Bàn giao và kiểm tra",
    rawTitle: "Bàn giao và kiểm tra",
    desc: "Khi nhận hàng, quản lý bếp cùng nhân viên TPS1 cân, đối chiếu số lượng, kiểm tra độ tươi và nhiệt độ lõi của thực phẩm. Sau khi kiểm tra, người nhận ký xác nhận qua ứng dụng di động.",
    icon: ClipboardCheck,
    image: "/images/process/step6.png",
  },
];

export default function ProcessPage() {
  return (
    <main className="b2b-process-page">
      {/* 1. HERO SECTION */}
      <section className="b2b-process-hero">
        <Image
          src="/images/about/hero_v2.jpg"
          alt="Quy trình giao nhận B2B Thực Phẩm Số Một"
          fill
          className="object-cover b2b-about-hero__bg"
          priority
          sizes="100vw"
        />
        <div className="b2b-about-hero__overlay" />
        <div className="container-shell position-relative z-10 text-center">
          <div className="b2b-about-hero__content" style={{ margin: "0 auto" }}>
            <div className="section-label" style={{ color: "#4ade80", justifyContent: "center" }}>
              Vận hành khép kín
            </div>
            <h1 className="b2b-process-hero__title">
              Quy trình giao nhận<br />
              <span style={{ color: "#4ade80" }}>chuẩn mực B2B</span>
            </h1>
            <p className="b2b-process-hero__desc">
              Từ khâu kiểm duyệt đầu vào đến khi giao hàng tận bếp, mọi bước đi đều được kiểm soát nghiêm ngặt theo tiêu chuẩn ISO 22000 và HACCP.
            </p>
          </div>
        </div>
      </section>

      {/* 2. TIMELINE SECTION */}
      <section className="b2b-process-timeline-section">
        <div className="container-shell">
          <div className="b2b-timeline">
            {PROCESS_STEPS.map((step, index) => {
              const isEven = index % 2 === 0;
              return (
                <div
                  key={index}
                  className={`b2b-timeline__item b2b-timeline__item--step-${index + 1} ${isEven ? "is-left" : "is-right"}`}
                >
                  {/* Cột Nội Dung */}
                  <div className="b2b-timeline__content-col">
                    <div className="b2b-timeline__step-header">
                      <div className="b2b-timeline__step-num">Bước 0{index + 1}</div>
                      <div className="b2b-timeline__mobile-icon">
                        <step.icon size={20} />
                      </div>
                    </div>
                    <h3 className="b2b-timeline__title">{step.title}</h3>
                    <p className="b2b-timeline__desc">{step.desc}</p>
                  </div>

                  {/* Trục Giữa */}
                  <div className="b2b-timeline__center">
                    <div className="b2b-timeline__dot">
                      <step.icon size={24} className="b2b-timeline__icon" />
                    </div>
                    {index !== PROCESS_STEPS.length - 1 && <div className="b2b-timeline__line"></div>}
                  </div>

                  {/* Cột Hình Ảnh */}
                  <div className="b2b-timeline__image-col">
                    <div className="b2b-timeline__image-wrap">
                      <Image
                        src={step.image}
                        alt={step.rawTitle}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. CHÍNH SÁCH ĐỔI TRẢ & BỒI THƯỜNG */}
      <section className="b2b-policy-section">
        <div className="container-shell">
          <div className="b2b-policy-box">
            <div className="b2b-policy-header">
              <AlertTriangle size={32} className="b2b-policy-icon" />
              <div>
                <h2 className="b2b-policy-title section-title" style={{ margin: "0 0 10px" }}>
                  Chính sách xử lý sự cố & Đổi trả
                </h2>
                <p className="b2b-policy-subtitle">
                  Hàng giao thiếu, sai quy cách hoặc không đạt chất lượng có thể ảnh hưởng đến cả ca nấu. TPS1 có phương án đổi trả, giao bổ sung và xử lý công nợ cho từng trường hợp dưới đây.
                </p>
              </div>
            </div>

            <div className="b2b-policy-grid">
              <div className="b2b-policy-card">
                <h4 className="b2b-policy-card__title">Phát hiện ngay lúc giao (Tại cửa bếp)</h4>
                <p className="b2b-policy-card__desc">
                  Nếu hàng hóa sai quy cách, không đạt độ tươi hoặc thiếu hụt định lượng khi bếp trưởng kiểm tra:
                  <strong> TPS1 đổi trả 1-1 và lập tức điều động xe tải nhỏ (van lạnh) giao bổ sung trong vòng 1-2 tiếng</strong> để không ảnh hưởng ca nấu.
                </p>
              </div>
              <div className="b2b-policy-card">
                <h4 className="b2b-policy-card__title">Phát hiện khi đang sơ chế</h4>
                <p className="b2b-policy-card__desc">
                  Trong trường hợp lỗi ngầm (hỏng bên trong củ quả, thịt) chỉ phát hiện khi thái cắt:
                  <strong> Bếp chỉ cần chụp ảnh lại. Chúng tôi sẽ tự động cấn trừ 100% giá trị hàng hỏng vào công nợ</strong> hoặc giao bù ngay vào sáng hôm sau.
                </p>
              </div>
              <div className="b2b-policy-card">
                <h4 className="b2b-policy-card__title">Rủi ro an toàn thực phẩm</h4>
                <p className="b2b-policy-card__desc">
                  Trong trường hợp hi hữu xảy ra sự cố ngộ độc do nguồn hàng đã được kết luận từ cơ quan chức năng:
                  <strong> TPS1 chịu trách nhiệm pháp lý và bồi thường thông qua Quỹ bảo hiểm VietinBank hạn mức 5 Tỷ VNĐ</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CTA */}
      <section className="b2b-cta-band">
        <div className="container-shell position-relative z-10" style={{ textAlign: "center" }}>
          <h2 className="section-title-light">
            Trao đổi lịch giao hàng với TPS1
          </h2>
          <p className="section-desc" style={{ color: "rgba(255,255,255,0.7)", margin: "0 auto 32px" }}>
            Gửi nhu cầu mua hàng để TPS1 tư vấn quy cách, số lượng và lịch giao phù hợp với bếp.
          </p>
          <Link href="/bao-gia" className="btn-hero-primary" style={{ display: "inline-flex" }}>
            Gửi yêu cầu báo giá <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
