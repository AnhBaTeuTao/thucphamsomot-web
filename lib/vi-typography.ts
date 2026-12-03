/**
 * Binds Vietnamese proper names and 2-word B2B compounds with invisible
 * non-breaking spaces (\u00A0) so mobile line wrapping never orphans
 * syllables or splits geographic/domain terms across lines.
 *
 * Pure typography helper: preserves 100% of visible characters, casing,
 * and punctuation.
 */
const VI_COMPOUND_REPLACEMENTS: ReadonlyArray<readonly [RegExp, string]> = [
  // Multi-word locations (longest phrases first to avoid partial matches)
  [/TP\.\s*Hồ Chí Minh/g, "TP.\u00A0Hồ\u00A0Chí\u00A0Minh"],
  [/TP\.\s*Biên Hòa/g, "TP.\u00A0Biên\u00A0Hòa"],
  [/Bà Rịa – Vũng Tàu/g, "Bà\u00A0Rịa\u00A0–\u00A0Vũng\u00A0Tàu"],
  [/Bà Rịa - Vũng Tàu/g, "Bà\u00A0Rịa\u00A0-\u00A0Vũng\u00A0Tàu"],
  [/Vũng Tàu cũ/g, "Vũng\u00A0Tàu\u00A0cũ"],
  [/Bình Phước cũ/g, "Bình\u00A0Phước\u00A0cũ"],
  [/tại Đồng Nai/g, "tại\u00A0Đồng\u00A0Nai"],
  [/Đồng Nai/g, "Đồng\u00A0Nai"],
  [/Biên Hòa/g, "Biên\u00A0Hòa"],
  [/Bình Dương/g, "Bình\u00A0Dương"],
  [/Bình Phước/g, "Bình\u00A0Phước"],
  [/Bà Rịa/g, "Bà\u00A0Rịa"],
  [/Vũng Tàu/g, "Vũng\u00A0Tàu"],
  [/Long Thành/g, "Long\u00A0Thành"],
  [/Nhơn Trạch/g, "Nhơn\u00A0Trạch"],
  [/Trảng Bom/g, "Trảng\u00A0Bom"],
  [/Vĩnh Cửu/g, "Vĩnh\u00A0Cửu"],
  [/Tam Hiệp/g, "Tam\u00A0Hiệp"],
  [/Tam Phước/g, "Tam\u00A0Phước"],
  [/Hố Nai/g, "Hố\u00A0Nai"],
  [/KCN Amata/g, "KCN\u00A0Amata"],
  [/Phú Mỹ/g, "Phú\u00A0Mỹ"],

  // B2B compounds (longest phrases first, preserving exact original casing)
  [/chứng nhận ATTP/g, "chứng\u00A0nhận\u00A0ATTP"],
  [/Chứng nhận ATTP/g, "Chứng\u00A0nhận\u00A0ATTP"],
  [/năng lực/g, "năng\u00A0lực"],
  [/Năng lực/g, "Năng\u00A0lực"],
  [/thực phẩm/g, "thực\u00A0phẩm"],
  [/Thực phẩm/g, "Thực\u00A0phẩm"],
  [/bếp ăn/g, "bếp\u00A0ăn"],
  [/Bếp ăn/g, "Bếp\u00A0ăn"],
  [/công nghiệp/g, "công\u00A0nghiệp"],
  [/Công nghiệp/g, "Công\u00A0nghiệp"],
  [/trường học/g, "trường\u00A0học"],
  [/Trường học/g, "Trường\u00A0học"],
  [/bệnh viện/g, "bệnh\u00A0viện"],
  [/Bệnh viện/g, "Bệnh\u00A0viện"],
  [/cơ quan/g, "cơ\u00A0quan"],
  [/Cơ quan/g, "Cơ\u00A0quan"],
  [/nhà máy/g, "nhà\u00A0máy"],
  [/Nhà máy/g, "Nhà\u00A0máy"],
  [/xí nghiệp/g, "xí\u00A0nghiệp"],
  [/Xí nghiệp/g, "Xí\u00A0nghiệp"],
  [/doanh nghiệp/g, "doanh\u00A0nghiệp"],
  [/Doanh nghiệp/g, "Doanh\u00A0nghiệp"],
  [/nhà hàng/g, "nhà\u00A0hàng"],
  [/Nhà hàng/g, "Nhà\u00A0hàng"],
  [/quán ăn/g, "quán\u00A0ăn"],
  [/Quán ăn/g, "Quán\u00A0ăn"],
  [/khách sạn/g, "khách\u00A0sạn"],
  [/Khách sạn/g, "Khách\u00A0sạn"],
  [/suất ăn/g, "suất\u00A0ăn"],
  [/Suất ăn/g, "Suất\u00A0ăn"],
  [/chất lượng/g, "chất\u00A0lượng"],
  [/Chất lượng/g, "Chất\u00A0lượng"],
  [/chứng nhận/g, "chứng\u00A0nhận"],
  [/Chứng nhận/g, "Chứng\u00A0nhận"],
  [/chi tiết/g, "chi\u00A0tiết"],
  [/Chi tiết/g, "Chi\u00A0tiết"],
  [/quyết toán/g, "quyết\u00A0toán"],
  [/Quyết toán/g, "Quyết\u00A0toán"],
  [/đúng hẹn/g, "đúng\u00A0hẹn"],
  [/Đúng hẹn/g, "Đúng\u00A0hẹn"],
  [/đã hẹn/g, "đã\u00A0hẹn"],
  [/Đã hẹn/g, "Đã\u00A0hẹn"],
  [/báo giá/g, "báo\u00A0giá"],
  [/Báo giá/g, "Báo\u00A0giá"],
  [/nguồn hàng/g, "nguồn\u00A0hàng"],
  [/Nguồn hàng/g, "Nguồn\u00A0hàng"],
  [/đặt hàng/g, "đặt\u00A0hàng"],
  [/Đặt hàng/g, "Đặt\u00A0hàng"],
  [/cho TPS1/g, "cho\u00A0TPS1"],
  [/đông lạnh/g, "đông\u00A0lạnh"],
  [/Đông lạnh/g, "Đông\u00A0lạnh"],
  [/củ quả/g, "củ\u00A0quả"],
  [/Củ quả/g, "Củ\u00A0quả"],
  [/dụng cụ/g, "dụng\u00A0cụ"],
  [/Dụng cụ/g, "Dụng\u00A0cụ"],
];

export function bindViCompounds(text: string): string {
  let result = text;
  for (const [pattern, replacement] of VI_COMPOUND_REPLACEMENTS) {
    result = result.replace(pattern, replacement);
  }
  return result;
}
