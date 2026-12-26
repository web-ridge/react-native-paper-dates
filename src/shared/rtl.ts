import { I18nManager, Platform } from 'react-native'
import { useLocale } from 'react-native-paper'

export function chevronIcon(direction: 'next' | 'previous', rtl: boolean) {
  return (direction === 'previous') === rtl ? 'chevron-right' : 'chevron-left'
}

export function useDialogProps(label: string) {
  const { direction } = useLocale()
  return Platform.OS === 'web'
    ? { 'aria-label': label, 'dir': direction }
    : null
}

export function useIsRtl() {
  const { direction } = useLocale()
  return Platform.OS === 'web' ? direction === 'rtl' : I18nManager.isRTL
}
