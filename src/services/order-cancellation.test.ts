import {describe,expect,it} from 'vitest';
import {canCancelOrder} from './order-cancellation';

describe('pending order cancellation visibility',()=>{
  it('includes paid pending orders whose refund obligation is handled by the server',()=>{
    expect(canCancelOrder({status:'PENDING',paymentStatus:'UNPAID'})).toBe(true);
    expect(canCancelOrder({status:'PENDING',paymentStatus:'PAID'})).toBe(true);
    for(const status of ['CONFIRMED','SHIPPING','COMPLETED','CANCELLED'])expect(canCancelOrder({status,paymentStatus:'PAID'})).toBe(false);
    expect(canCancelOrder({status:'PENDING',paymentStatus:'PARTIALLY_REFUNDED'})).toBe(false);expect(canCancelOrder(null)).toBe(false);
  });
});
