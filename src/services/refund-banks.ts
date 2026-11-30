export type RefundBank={id:string;bankName:string;maskedAccountNumber:string;status:'PENDING'|'VERIFIED'|'REJECTED'|'REVOKED';reviewReason:string;createdAt:string;verifiedAt:string|null};
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
export function readRefundBanks(value:unknown):RefundBank[]{
  if(!Array.isArray(value)||!value.every(v=>object(v)&&['id','ownerAccountId','bankName','maskedAccountNumber','reviewReason','revision'].every(k=>typeof v[k]==='string')&&['PENDING','VERIFIED','REJECTED','REVOKED'].includes(String(v.status))&&['SHOP_WITHDRAWAL','CUSTOMER_REFUND'].includes(String(v.purpose))&&typeof v.createdAt==='string'&&Number.isFinite(Date.parse(v.createdAt))
    &&(v.purpose==='CUSTOMER_REFUND'?v.storeId===null:typeof v.storeId==='string')&&(v.status!=='VERIFIED'||typeof v.verifiedAt==='string'&&Number.isFinite(Date.parse(v.verifiedAt))&&typeof v.verificationProofId==='string'&&typeof v.verifiedByAccountId==='string')))throw new Error('Thông tin tài khoản nhận hoàn tiền không hợp lệ.');
  return value.filter(v=>v.purpose==='CUSTOMER_REFUND') as RefundBank[];
}
export function refundBankInput(id:string,bankName:string,accountNumber:string,accountHolder:string){
  bankName=bankName.trim();accountNumber=accountNumber.trim();accountHolder=accountHolder.trim();
  if(bankName.length<2||bankName.length>150||!/^[0-9]{6,34}$/.test(accountNumber)||accountHolder.length<2||accountHolder.length>150)throw new Error('Nhập đủ tên ngân hàng, số tài khoản từ 6–34 số và tên chủ tài khoản.');
  return {id,purpose:'CUSTOMER_REFUND',storeId:null,details:{bankName,accountNumber,accountHolder},reason:'Khách đăng ký tài khoản nhận hoàn tiền'};
}
export function newRefundBankId(){
  if(typeof globalThis.crypto?.randomUUID==='function')return globalThis.crypto.randomUUID();
  // This is a public idempotency ID; ownership and access are checked by the API.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const n=Math.floor(Math.random()*16);return(c==='x'?n:(n&3)|8).toString(16);});
}
export const refundBankLabels={PENDING:'Đang chờ sàn xác minh',VERIFIED:'Đã xác minh để nhận tiền',REJECTED:'Cần kiểm tra lại thông tin',REVOKED:'Đã ngừng sử dụng'};
