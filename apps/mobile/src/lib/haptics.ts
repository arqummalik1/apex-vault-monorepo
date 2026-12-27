import * as Haptics from 'expo-haptics';

function webVibrate(pattern: number | number[]) {
  try {
    if (typeof navigator !== 'undefined') navigator.vibrate?.(pattern);
  } catch {
    // Vibration is optional on web, desktop, and unsupported browsers.
  }
}

async function runNative(action: () => Promise<void>, fallback: number | number[]) {
  try {
    await action();
  } catch {
    webVibrate(fallback);
  }
}

export function hapticSelection() {
  return runNative(() => Haptics.selectionAsync(), 8);
}

export function hapticImpact(style: 'light' | 'medium' = 'light') {
  const native =
    style === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light;
  return runNative(() => Haptics.impactAsync(native), style === 'medium' ? 16 : 10);
}

export function hapticSuccess() {
  return runNative(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), [12, 40, 18]);
}

export function hapticError() {
  return runNative(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error), [24, 40, 24]);
}
