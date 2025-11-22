import * as Notifications from 'expo-notifications';

export async function initNotifications() {
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    const req = await Notifications.requestPermissionsAsync();
    if (req.status !== 'granted') return false;
  }
  return true;
}

export async function scheduleDailyReminder(hour = 8) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'ElevateOS: Daily Quests',
      body: 'Tap to complete your quests and grow your rank!',
    },
    trigger: { hour, minute: 0, repeats: true },
  });
}