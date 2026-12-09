import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components';
import type { ReactNode } from 'react';

interface BaseEmailLayoutProps {
  preview: string;
  heading: string;
  children: ReactNode;
}

export function BaseEmailLayout({ preview, heading, children }: BaseEmailLayoutProps) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Text style={brandStyle}>MovieHub</Text>
          <Heading style={headingStyle}>{heading}</Heading>
          <Section>{children}</Section>
          <Hr style={hrStyle} />
          <Text style={footerStyle}>
            Email được gửi tự động từ hệ thống MovieHub. Vui lòng không trả lời email này.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const bodyStyle = {
  backgroundColor: '#f4f4f5',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  padding: '24px 0',
};

const containerStyle = {
  backgroundColor: '#ffffff',
  borderRadius: '8px',
  margin: '0 auto',
  maxWidth: '560px',
  padding: '32px',
};

const brandStyle = {
  color: '#e11d48',
  fontSize: '18px',
  fontWeight: '700',
  margin: '0 0 12px',
};

const headingStyle = {
  color: '#18181b',
  fontSize: '20px',
  fontWeight: '600',
  margin: '0 0 16px',
};

const hrStyle = {
  borderColor: '#e4e4e7',
  margin: '24px 0 16px',
};

const footerStyle = {
  color: '#71717a',
  fontSize: '12px',
  margin: '0',
};
