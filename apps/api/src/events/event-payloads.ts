import { ModerationAction, ReactionType, ReportStatus, ReportTargetType } from '@moviehub/shared';

export interface UserRegisteredEvent {
  userId: string;
  email: string;
  displayName: string;
  verificationUrl: string;
}

export interface PasswordResetRequestedEvent {
  userId: string;
  email: string;
  displayName: string;
  resetUrl: string;
}

export interface MovieCommentCreatedEvent {
  commentId: string;
  authorId: string;
  parentAuthorId?: string;
  movieId?: string;
  episodeId?: string;
}

export interface ForumPostCreatedEvent {
  postId: string;
  threadId: string;
  authorId: string;
  threadAuthorId: string;
  parentAuthorId?: string;
}

export interface ReactionAddedEvent {
  actorId: string;
  recipientId: string;
  targetType: 'MOVIE_COMMENT' | 'FORUM_THREAD' | 'FORUM_POST';
  targetId: string;
  reactionType: ReactionType;
}

export interface MessageSentEvent {
  messageId: string;
  conversationId: string;
  senderId: string;
  recipientUserIds: string[];
  preview: string;
}

export interface ReportResolvedEvent {
  reportId: string;
  reporterId: string;
  reporterEmail: string;
  status: ReportStatus;
  resolutionNote?: string;
}

export interface ContentModeratedEvent {
  targetType: ReportTargetType;
  targetId: string;
  targetUserId: string;
  targetUserEmail: string;
  targetUserName: string;
  action: ModerationAction;
  reason?: string;
}
