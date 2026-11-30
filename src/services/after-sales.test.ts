import { describe, expect, it } from 'vitest';
import { protectionWindowRemaining, returnWindowRemaining } from './order-returns';
import { readReturnable, returnSelection } from './after-sales';

describe('server return quantities',()=>{
  const items=[{id:'one',productName:'Sản phẩm',sku:'TEST-SKU',variantName:'Mẫu',quantity:3,returnableQuantity:2,originalPaidAmount:90000}];
  it('uses remaining quantity, including earlier partial returns',()=>expect(returnSelection(readReturnable(items),{one:'2'})).toEqual([{orderItemId:'one',quantity:2}]));
  it.each(['3','-1','1.5','NaN','9007199254740992'])('rejects invalid quantities %s',quantity=>expect(()=>returnSelection(items,{one:quantity})).toThrow());
  it('rejects no selection',()=>expect(()=>returnSelection(items,{})).toThrow());
  it('rejects server quantities larger than original purchase',()=>expect(()=>readReturnable([{...items[0],returnableQuantity:4}])).toThrow());
});

it('complaint protection remains open when payment verification blocks a new refund',()=>{const value={orderId:'order',deliveredAt:'2026-11-20T10:00:00Z',returnDeadline:'2026-11-27T10:00:00Z',serverTime:'2026-11-26T10:00:00Z',canRequestReturn:false,hasReturnRequest:false,holdDays:7};expect(returnWindowRemaining(value)).toBe(0);expect(protectionWindowRemaining(value)).toBe(86400000);});
