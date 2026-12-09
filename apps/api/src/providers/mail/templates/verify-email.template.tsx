import { Button, Text } from '@react-email/components';
import { BaseEmailLayout } from './base-layout';

interface VerifyEmailTemplateProps {
  displayName: string;
  verificationUrl: string;
}

export function VerifyEmailTemplate({ displayName, verificationUrl }: VerifyEmailTemplateProps) {
  return (
    <BaseEmailLayout
      preview="Xác thực địa chỉ email tài khoản MovieHub của bạn"
      heading="Xác thực email của bạn"
    >
      <Text style={textStyle}>Xin chào {displayName},</Text>
      <Text style={textStyle}>
        Cảm ơn bạn đã đăng ký tài khoản MovieHub. Nhấn vào nút bên dưới để xác thực email và mở
        khóa đầy đủ tính năng bình luận, diễn đàn và nhắn tin:
      </Text>
      <Button href={verificationUrl} style={buttonStyle}>
        Xác thực email
      </Button>
      <Text style={mutedStyle}>Liên kết có hiệu lực trong 24 giờ.</Text>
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
  backgroundColor: '#e11d48',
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
