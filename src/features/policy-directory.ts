export const policyDirectory = [
  { slug: 'terms', title: 'Điều khoản và điều kiện sử dụng', icon: 'terms' },
  { slug: 'privacy', title: 'Chính sách bảo vệ dữ liệu cá nhân', icon: 'privacy' },
  { slug: 'shopping-payment', title: 'Chính sách mua hàng và thanh toán', icon: 'shopping' },
  { slug: 'shipping', title: 'Chính sách giao nhận hàng hóa', icon: 'shipping' },
  { slug: 'buyer-protection', title: 'Chính sách bảo vệ người mua', icon: 'protection' },
  { slug: 'returns-refunds', title: 'Chính sách trả hàng và hoàn tiền', icon: 'returns' },
  { slug: 'warranty', title: 'Chính sách bảo hành sản phẩm', icon: 'warranty' },
  { slug: 'vouchers-promotions', title: 'Chính sách voucher và khuyến mãi', icon: 'voucher' },
  { slug: 'membership-points', title: 'Chính sách thành viên và tích điểm', icon: 'membership' },
  { slug: 'referral', title: 'Chính sách giới thiệu bạn bè', icon: 'referral' },
  { slug: 'wallet-rewards', title: 'Chính sách ví và nhận thưởng', icon: 'wallet' },
  { slug: 'violations', title: 'Chính sách xử lý vi phạm', icon: 'violations' },
  { slug: 'complaints', title: 'Chính sách giải quyết khiếu nại', icon: 'complaints' },
] as const;

export function findDirectoryPolicy(slug: string) { return policyDirectory.find(item => item.slug === slug); }
