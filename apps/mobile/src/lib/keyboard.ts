import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

export function useKeyboardHeight() {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.visualViewport) {
      const viewport = window.visualViewport;
      const update = () => {
        const covered = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
        setHeight(covered > 80 ? covered : 0);
      };
      viewport.addEventListener('resize', update);
      viewport.addEventListener('scroll', update);
      update();
      return () => {
        viewport.removeEventListener('resize', update);
        viewport.removeEventListener('scroll', update);
      };
    }

    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', (event) => {
      setHeight(event.endCoordinates.height);
    });
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => {
      setHeight(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return height;
}

export function useTabBarHidden() {
  const keyboard = useKeyboardHeight();
  const [inputFocused, setInputFocused] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 900;
    if (!coarse) return;
    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      setInputFocused(tag === 'INPUT' || tag === 'TEXTAREA');
    };
    const onBlur = () => {
      window.setTimeout(() => {
        const active = document.activeElement as HTMLElement | null;
        const tag = active?.tagName;
        setInputFocused(tag === 'INPUT' || tag === 'TEXTAREA');
      }, 0);
    };
    window.addEventListener('focusin', onFocus);
    window.addEventListener('focusout', onBlur);
    return () => {
      window.removeEventListener('focusin', onFocus);
      window.removeEventListener('focusout', onBlur);
    };
  }, []);

  return keyboard > 0 || inputFocused;
}
