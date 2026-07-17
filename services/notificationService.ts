import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { savePushToken } from './profileService';

// ── Configuration du comportement des notifs ────────────────────
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// ── Demander la permission et enregistrer le token ──────────────
export async function registerForPushNotifications(
  userId: string
): Promise<string | null> {
  if (!Device.isDevice) {
    console.log('Les notifications push nécessitent un vrai appareil.');
    return null;
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Permission notifications refusée.');
    return null;
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data;

  await savePushToken(userId, token);

  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'Plume Relais',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  return token;
}

// ── Envoyer une notification locale (test / timer) ──────────────
export async function scheduleLocalNotification(payload: {
  title: string;
  body: string;
  secondsFromNow: number;
}): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: { title: payload.title, body: payload.body, sound: true },
    trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: payload.secondsFromNow
    },
  });
}

export async function sendPushNotification(
  expoPushToken: string,
  title: string,
  body: string
): Promise<void> {
  await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: expoPushToken,
      sound: 'default',
      title,
      body,
    }),
  });
}