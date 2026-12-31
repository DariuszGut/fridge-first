import * as Notifications from 'expo-notifications';
import { planMorning } from './reminders';

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  setNotificationChannelAsync: jest.fn(async () => null),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => undefined),
  scheduleNotificationAsync: jest.fn(async () => 'id'),
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  AndroidImportance: { DEFAULT: 5 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
}));

const schedule = jest.mocked(Notifications.scheduleNotificationAsync);
const cancel = jest.mocked(Notifications.cancelAllScheduledNotificationsAsync);
const permission = jest.mocked(Notifications.getPermissionsAsync);
const at = (day: string) => ({ day, title: 't', body: 'b' });

beforeEach(() => jest.clearAllMocks());

it('replaces the old plan, skips mornings already gone and uses local time', async () => {
  await planMorning([at('2020-01-01'), at('2099-03-29')], 8 * 60 + 30, 'Morning');
  expect(cancel).toHaveBeenCalledTimes(1);
  expect(schedule).toHaveBeenCalledTimes(1);
  expect(schedule.mock.calls[0][0].trigger).toMatchObject({ type: 'date', date: new Date(2099, 2, 29, 8, 30) });
});

it('only clears when there is nothing to plan or no permission', async () => {
  await planMorning([], 480, 'Morning');
  permission.mockResolvedValueOnce({ granted: false } as Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>);
  await planMorning([at('2099-01-01')], 480, 'Morning');
  expect(cancel).toHaveBeenCalledTimes(2);
  expect(schedule).not.toHaveBeenCalled();
});

it('never mixes two plans made at the same time', async () => {
  const order: string[] = [];
  cancel.mockImplementation(async () => void order.push('clear'));
  schedule.mockImplementation(async (r) => (order.push(String(r.content.title)), 'id'));
  await Promise.all([planMorning([{ ...at('2099-01-01'), title: 'old' }], 480, 'M'), planMorning([{ ...at('2099-01-01'), title: 'new' }], 480, 'M')]);
  expect(order).toEqual(['clear', 'old', 'clear', 'new']);
});
