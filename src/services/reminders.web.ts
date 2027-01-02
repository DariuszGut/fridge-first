import type { Reminder } from '@/domain/reminder';

/** Browsers cannot plan local notifications, so the web preview has no reminders. */
export type ReminderAccess = 'granted' | 'ask' | 'blocked' | 'unsupported';
export const reminderAccess = async (): Promise<ReminderAccess> => 'unsupported';
export const askForReminders = async (_channelName: string): Promise<ReminderAccess> => 'unsupported';
export const planMorning = async (_reminders: Reminder[], _minutes: number, _channelName: string): Promise<void> => {};
export const onReminderTap = (_open: () => void) => () => {};
