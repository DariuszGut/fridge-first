import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Reminder } from '@/domain/reminder';

export type ReminderAccess = 'granted' | 'ask' | 'blocked' | 'unsupported';

const CHANNEL = 'morning';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

function accessOf(p: Notifications.NotificationPermissionsStatus): ReminderAccess {
  if (p.granted || p.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) return 'granted';
  return p.canAskAgain ? 'ask' : 'blocked';
}

export async function reminderAccess(): Promise<ReminderAccess> {
  return accessOf(await Notifications.getPermissionsAsync());
}

export async function askForReminders(channelName: string): Promise<ReminderAccess> {
  await prepareChannel(channelName);
  return accessOf(await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } }));
}

async function prepareChannel(name: string) {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, { name, importance: Notifications.AndroidImportance.DEFAULT });
}

let queue: Promise<unknown> = Promise.resolve();

/** Replaces every planned reminder. Calls run one after another, so an older plan can never win. */
export function planMorning(reminders: Reminder[], minutes: number, channelName: string): Promise<void> {
  const run = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!reminders.length || (await reminderAccess()) !== 'granted') return;
    await prepareChannel(channelName);
    for (const r of reminders) {
      const [y, m, d] = r.day.split('-').map(Number);
      const date = new Date(y, m - 1, d, Math.floor(minutes / 60), minutes % 60);
      if (date.getTime() <= Date.now()) continue;
      await Notifications.scheduleNotificationAsync({
        content: { title: r.title, body: r.body, data: { url: '/soon' } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL },
      });
    }
  };
  const next = queue.then(run, run);
  queue = next.catch(() => undefined);
  return next;
}

/** Calls `open` when the person taps a reminder, also when that tap started the app. */
export function onReminderTap(open: () => void): () => void {
  const last = Notifications.getLastNotificationResponse();
  if (last?.notification.request.content.data?.url === '/soon') {
    Notifications.clearLastNotificationResponse();
    open();
  }
  const sub = Notifications.addNotificationResponseReceivedListener((r) => {
    if (r.notification.request.content.data?.url === '/soon') open();
  });
  return () => sub.remove();
}
