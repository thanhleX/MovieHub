export const EventNames = {
  USER_REGISTERED: 'user.registered',
  EMAIL_VERIFICATION_RESENT: 'user.email_verification_resent',
  PASSWORD_RESET_REQUESTED: 'user.password_reset_requested',
  MOVIE_COMMENT_CREATED: 'movie_comment.created',
  MOVIE_COMMENT_REACTION_ADDED: 'movie_comment.reaction_added',
  FORUM_POST_CREATED: 'forum_post.created',
  FORUM_REACTION_ADDED: 'forum.reaction_added',
  MESSAGE_SENT: 'messenger.message_sent',
  REPORT_RESOLVED: 'report.resolved',
  CONTENT_MODERATED: 'content.moderated',
} as const;
