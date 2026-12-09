import { Text } from '@react-email/components';
import { BaseEmailLayout } from './base-layout';

interface ModerationNoticeTemplateProps {
  displayName: string;
  actionLabel: string;
  reason?: string;
}

export function ModerationNoticeTemplate({
  displayName,
  actionLabel,
  reason,
}: ModerationNoticeTemplateProps) {
  return (
    <BaseEmailLayout
      preview="Thông báo kiểm duyệt từ MovieHub"
      heading="Thông báo kiểm duyệt nội dung"
    >
      <Text style={textStyle}>Xin chào {displayName},</Text>
      <Text style={textStyle}>
        Hệ thống kiểm duyệt MovieHub đã áp dụng biện pháp: <strong>{actionLabel}</strong>.
      </Text>
      {reason ? <Text style={textStyle}>Lý do: {reason}</Text> : null}
      <Text style={mutedStyle}>
        Vui lòng tuân thủ quy tắc cộng đồng khi tham gia bình luận và thảo luận trên diễn đàn.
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

const mutedStyle = {
  color: '#71717a',
  fontSize: '12px',
  margin: '0',
};
