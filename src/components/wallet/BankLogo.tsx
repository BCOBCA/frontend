import { useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { Building2 } from 'lucide-react-native';
import { findBank } from '../../services/bank-directory';

export function BankLogo({ name }: { name: string }) {
  const bank = findBank(name);
  return <Logo key={bank?.code ?? name} name={bank?.shortName ?? name} uri={bank?.logo} />;
}
function Logo({ name, uri }: { name: string; uri?: string }) {
  const [failed, setFailed] = useState(false);
  return <View style={{ width: 44, height: 34, borderRadius: 7, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#ECEEF3', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
    {uri && !failed ? <Image source={{ uri }} accessibilityLabel={`Logo ${name}`} contentFit="contain" style={{ width: 38, height: 28 }} onError={() => setFailed(true)} /> : <Building2 size={21} color="#858C9D" />}
  </View>;
}
