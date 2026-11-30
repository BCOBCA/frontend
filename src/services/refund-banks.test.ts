import {describe,expect,it} from 'vitest';
import {readRefundBanks,refundBankInput} from './refund-banks';

describe('customer refund bank profile',()=>{
  it('validates account details and leaves ownership/verification to the server',()=>{
    expect(refundBankInput('bank-request','Test Bank','123456789012','CUSTOMER')).toEqual({id:'bank-request',purpose:'CUSTOMER_REFUND',storeId:null,details:{bankName:'Test Bank',accountNumber:'123456789012',accountHolder:'CUSTOMER'},reason:'Khách đăng ký tài khoản nhận hoàn tiền'});
    expect(()=>refundBankInput('id','B','123','X')).toThrow();
  });
  it('rejects a fake verified label without verification facts and hides store-purpose accounts',()=>{
    const b={id:'id',ownerAccountId:'owner',storeId:null,purpose:'CUSTOMER_REFUND',bankName:'Test Bank',maskedAccountNumber:'****9012',status:'PENDING',reviewReason:'Requested',createdAt:'2026-11-30T09:00:00Z',verifiedAt:null,revision:'revision',verificationProofId:null,verifiedByAccountId:null};
    expect(readRefundBanks([b])).toHaveLength(1);expect(()=>readRefundBanks([{...b,status:'VERIFIED'}])).toThrow();
    expect(readRefundBanks([{...b,purpose:'SHOP_WITHDRAWAL',storeId:'shop'}])).toHaveLength(0);
  });
});
