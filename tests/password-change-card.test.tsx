import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { PasswordChangeForm } from '../src/components/auth/PasswordChangeForm';
import { PasswordChangeOtp } from '../src/components/auth/PasswordChangeOtp';

const state = vi.hoisted(() => ({ width: 1280 }));
vi.mock('react-native', () => ({
  View: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  Text: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
  Image: ({ accessibilityLabel }: { accessibilityLabel: string }) => <img alt={accessibilityLabel} />,
  TextInput: ({ accessibilityLabel, secureTextEntry, editable }: { accessibilityLabel: string; secureTextEntry?: boolean; editable?: boolean }) => <input aria-label={accessibilityLabel} type={secureTextEntry ? 'password' : 'text'} disabled={editable === false} />,
  Modal: ({ visible, children }: { visible: boolean; children?: React.ReactNode }) => visible ? <div role="dialog">{children}</div> : null,
  KeyboardAvoidingView: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  ScrollView: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  Platform: { OS: 'web' }, Linking: { openURL: vi.fn() }, StyleSheet: { create: (styles: unknown) => styles, absoluteFill: {} },
  useWindowDimensions: () => ({ width: state.width }),
  Pressable: ({ children, accessibilityLabel, disabled }: { children?: React.ReactNode; accessibilityLabel?: string; disabled?: boolean }) => <button disabled={disabled} aria-label={accessibilityLabel}>{children}</button>,
}));
vi.mock('../src/services/api', () => ({ request: vi.fn(), errorMessage: (error: Error) => error.message }));
vi.mock('lucide-react-native', () => Object.fromEntries(['ArrowLeft','Eye','EyeOff','Headphones','LockKeyhole','Mail','Send','ShieldCheck','Check','Info','X'].map(name => [name, () => null])));
vi.mock('react-native-svg', () => ({ default: () => null, Defs: () => null, LinearGradient: () => null, Rect: () => null, Stop: () => null }));

it.each([320,768,1024,1440])('shows the real password policy, three secret inputs and OTP explanation at %s', width => {
  state.width=width;
  const html=renderToStaticMarkup(<PasswordChangeForm onCancel={() => {}} onComplete={async () => {}} />);
  expect(html.match(/type="password"/g)).toHaveLength(3);
  expect(html).toContain('Xác nhận mật khẩu mới'); expect(html).toContain('12 đến 128 ký tự');
  expect(html).toContain('Bạn sẽ nhận mã OTP'); expect(html).toContain('Lưu mật khẩu'); expect(html).toContain('Hủy');
  expect(html).not.toContain('role="dialog"');
});
it('keeps masked email and server errors visible in OTP dialog while busy controls are disabled', () => {
  const html=renderToStaticMarkup(<PasswordChangeOtp view={{ step:'code',busy:true,error:'Mã OTP không đúng',maskedEmail:'b***@example.test',expiresAt:new Date(Date.now()+600000).toISOString(),resendAt:Date.now()+60000 }} onClose={()=>{}} onResend={async()=>false} onConfirm={async()=>{}} />);
  expect(html).toContain('role="dialog"'); expect(html).toContain('b***@example.test'); expect(html).toContain('Mã OTP không đúng');
  expect(html).toContain('aria-label="Mã OTP"'); expect(html.match(/disabled=""/g)).toHaveLength(4);
});
