import { Button, Text } from '@react-email/components';
import { BaseEmailLayout } from './base-layout';

interface ResetPasswordTemplateProps {
  displayName: string;
  resetUrl: string;
}

export function ResetPasswordTemplate({ displayName, resetUrl }: ResetPasswordTemplateProps) {
  return (
    <BaseEmailLayout
      preview="Yêu cầu đặt lại mật khẩu MovieHub"
      heading="Đặt lại mật khẩu"
    >
      <Text style={textStyle}>Xin chào {displayName},</Text>
      <Text style={textStyle}>
        Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Nhấn vào nút bên dưới
        để tạo mật khẩu mới:
      </Text>
      <Button href={resetUrl} style={buttonStyle}>
        Đặt lại mật khẩu
      </Button>
      <Text style={mutedStyle}>
        Liên kết chỉ sử dụng một lần và hết hạn sau 1 giờ. Nếu bạn không yêu cầu, hãy bỏ qua
        email này.
      </Text>
    </BaseEmailLayout>
  );
}

const textStyle = {
  color: '#27272a',
  fontSize: '14px',
  lineHeight: '22px',
  margin: '0 0 12px',
};

const buttonStyle = {
  backgroundColor: '#18181b',
  borderRadius: '6px',
  color: '#ffffff',
  display: 'inline-block',
  fontSize: '14px',
  fontWeight: '600',
  padding: '12px 20px',
  textDecoration: 'none',
  margin: '8px 0 16px',
};

const mutedStyle = {
  color: '#71717a',
  fontSize: '12px',
  margin: '0',
};
