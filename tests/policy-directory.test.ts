import { expect, it } from 'vitest';
import { policyDirectory, findDirectoryPolicy } from '../src/features/policy-directory';

it('lists the thirteen policy categories in reference order with distinct routes', () => {
  expect(policyDirectory.map(item => item.title)).toEqual([
    'Điều khoản và điều kiện sử dụng', 'Chính sách bảo vệ dữ liệu cá nhân', 'Chính sách mua hàng và thanh toán',
    'Chính sách giao nhận hàng hóa', 'Chính sách bảo vệ người mua', 'Chính sách trả hàng và hoàn tiền',
    'Chính sách bảo hành sản phẩm', 'Chính sách voucher và khuyến mãi', 'Chính sách thành viên và tích điểm',
    'Chính sách giới thiệu bạn bè', 'Chính sách ví và nhận thưởng', 'Chính sách xử lý vi phạm', 'Chính sách giải quyết khiếu nại',
  ]);
  expect(new Set(policyDirectory.map(item => item.slug)).size).toBe(13);
  expect(findDirectoryPolicy('referral')?.title).toBe('Chính sách giới thiệu bạn bè');
  expect(findDirectoryPolicy('unknown')).toBeUndefined();
});
