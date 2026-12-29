export type NotificationTarget = {
  hash: string;
  icon: string;
  nickname: string;
  /** Calls a member who is not connected. Rejects with a message to show. */
  callOffline?: () => Promise<void>;
};
