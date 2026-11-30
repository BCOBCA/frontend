import { useLocalSearchParams } from 'expo-router';
import { LoginNotice, Page } from '../../src/components/common/ui';
import { BuyerAfterSales } from '../../src/components/orders/BuyerAfterSales';
import { useAuth } from '../../src/stores/auth';

export default function RefundRequest() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAuth(state => state.user);
  return <Page title="Trả hàng & khiếu nại" back>{user ? <BuyerAfterSales key={`${user.id}/${id}`} orderId={id} /> : <LoginNotice />}</Page>;
}
