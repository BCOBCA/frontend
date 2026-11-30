import { useRef,useState } from 'react';
import { Text,View } from 'react-native';
import { useMutation,useQuery } from '@tanstack/react-query';
import { Button,Field,LoginNotice,Page,Status } from '../src/components/common/ui';
import { newRefundBankId,readRefundBanks,refundBankInput,refundBankLabels } from '../src/services/refund-banks';
import { request } from '../src/services/api';
import { useAuth } from '../src/stores/auth';
import { colors,dateTime,styles as s } from '../src/theme';

export default function RefundBankAccount(){
  const user=useAuth(v=>v.user),[bank,setBank]=useState(''),[number,setNumber]=useState(''),[holder,setHolder]=useState(''),[notice,setNotice]=useState('');const id=useRef(newRefundBankId());
  const accounts=useQuery({queryKey:['refund-bank-accounts',user?.id],queryFn:()=>request<unknown>('GET','/marketplace/bank-accounts').then(readRefundBanks),enabled:!!user,refetchInterval:30000});
  const save=useMutation({mutationFn:()=>request('POST','/marketplace/bank-accounts',refundBankInput(id.current,bank,number,holder)),onSuccess:()=>{setBank('');setNumber('');setHolder('');id.current=newRefundBankId();setNotice('Đã đăng ký tài khoản. Sàn sẽ kiểm tra thông tin trước khi chuyển tiền hoàn.');void accounts.refetch();}});
  const change=(set:(v:string)=>void)=>(value:string)=>{set(value);id.current=newRefundBankId();save.reset();setNotice('');};
  return <Page title="Tài khoản nhận hoàn tiền" back><View style={{width:'100%',maxWidth:720,alignSelf:'center',padding:16,gap:18}}>
    {!user?<LoginNotice/>:<><View style={{backgroundColor:colors.surface,borderRadius:12,padding:18,gap:14,borderWidth:1,borderColor:colors.border}}><Text style={[s.body,{fontWeight:'700'}]}>Thông tin để sàn hoàn tiền cho bạn</Text><Text style={s.muted}>Đăng ký tài khoản thuộc quyền sở hữu của bạn. Việc đăng ký và xác minh tài khoản chưa có nghĩa tiền đã được hoàn.</Text>
      <Field label="Ngân hàng nhận hoàn tiền" value={bank} onChangeText={change(setBank)} maxLength={150} editable={!save.isPending}/><Field label="Số tài khoản nhận hoàn tiền" value={number} onChangeText={change(setNumber)} keyboardType="numeric" maxLength={34} editable={!save.isPending}/><Field label="Tên chủ tài khoản nhận hoàn tiền" value={holder} onChangeText={change(setHolder)} autoCapitalize="characters" maxLength={150} editable={!save.isPending}/>
      <Status error={save.error}/>{!!notice&&<Text accessibilityLiveRegion="polite" style={s.body}>{notice}</Text>}<Button title={save.isPending?'Đang đăng ký…':'Đăng ký tài khoản nhận tiền'} disabled={save.isPending} onPress={()=>save.mutate()}/>
    </View><Status loading={accounts.isLoading} error={accounts.error} retry={()=>void accounts.refetch()}/>
      {accounts.data?.map(account=><View key={account.id} style={{backgroundColor:colors.surface,borderRadius:10,borderWidth:1,borderColor:colors.border,padding:16,gap:8}}><Text style={[s.body,{fontWeight:'700'}]}>{account.bankName} · {account.maskedAccountNumber}</Text><Text style={s.body}>{refundBankLabels[account.status]}</Text>{!!account.reviewReason&&<Text style={s.muted}>{account.reviewReason}</Text>}<Text style={s.muted}>Đăng ký: {dateTime(account.createdAt)}</Text>{account.verifiedAt&&<Text style={s.muted}>Xác minh: {dateTime(account.verifiedAt)}</Text>}</View>)}
    </>}
  </View></Page>;
}
