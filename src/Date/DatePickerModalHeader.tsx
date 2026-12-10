import { StyleSheet, View } from 'react-native'
import { Button, IconButton, useTheme } from 'react-native-paper'

import { sharedStyles } from '../shared/styles'
import { displayCase, useHeaderTextColor } from '../shared/utils'
import { getTranslation } from '../translations/utils'
import type { DisableWeekDaysType } from './types'
import {
  alignIconToFirstWeekday,
  alignTextToLastWeekday,
  compactTextButtonPadding,
  iconButtonPadding,
} from './weekdayColumns'

interface DatePickerModalHeaderProps {
  closeIcon?: string
  contentInset?: number
  disableWeekDays?: DisableWeekDaysType
  locale: string | undefined
  onDismiss: () => void
  onSave: () => void
  saveLabel?: string
  saveLabelDisabled?: boolean
  uppercase?: boolean
}

export default function DatePickerModalHeader(
  props: DatePickerModalHeaderProps
) {
  const color = useHeaderTextColor()
  const theme = useTheme()

  const { closeIcon = 'close', contentInset, disableWeekDays, locale } = props
  const saveLabel = props.saveLabel || getTranslation(locale, 'save')

  return (
    <View style={styles.headerBar}>
      <IconButton
        accessibilityLabel={getTranslation(locale, 'close')}
        icon={closeIcon}
        iconColor={color}
        onPress={props.onDismiss}
        style={[
          styles.closeButton,
          contentInset === undefined
            ? alignIconToFirstWeekday(disableWeekDays)
            : { marginStart: contentInset - iconButtonPadding },
        ]}
        testID="react-native-paper-dates-close"
      />
      <View style={sharedStyles.root} />
      <View
        style={
          contentInset === undefined
            ? alignTextToLastWeekday(disableWeekDays)
            : { marginEnd: contentInset - compactTextButtonPadding }
        }
      >
        <Button
          disabled={props.saveLabelDisabled ?? false}
          mode="text"
          onPress={props.onSave}
          style={styles.saveButton}
          testID="react-native-paper-dates-save"
          textColor={theme.colors.primary}
        >
          {displayCase(saveLabel, props.uppercase ?? true)}
        </Button>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  closeButton: {
    marginBottom: 0,
    marginEnd: 0,
    marginTop: 0,
  },
  headerBar: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingTop: 12,
    width: '100%',
  },
  saveButton: {
    marginEnd: 0,
    marginVertical: 0,
  },
})
