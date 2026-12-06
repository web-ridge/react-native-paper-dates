import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import {
  BackHandler,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  useWindowDimensions,
  View,
} from 'react-native'
import {
  Button,
  Chip,
  Dialog,
  Divider,
  Icon,
  IconButton,
  RadioButton,
  Searchbar,
  Switch,
  TouchableRipple,
  useTheme,
} from 'react-native-paper'
import {
  DatePickerInput,
  DatePickerModal,
  DatePickerModalInput,
  TimePicker,
  TimePickerModal,
} from 'react-native-paper-dates'
import 'react-native-paper-dates/translations/ar'
import 'react-native-paper-dates/translations/ca'
import 'react-native-paper-dates/translations/cs'
import 'react-native-paper-dates/translations/da'
import 'react-native-paper-dates/translations/de'
import 'react-native-paper-dates/translations/el'
import 'react-native-paper-dates/translations/enGB'
import 'react-native-paper-dates/translations/es'
import 'react-native-paper-dates/translations/fi'
import 'react-native-paper-dates/translations/fr'
import 'react-native-paper-dates/translations/he'
import 'react-native-paper-dates/translations/hi'
import 'react-native-paper-dates/translations/id'
import 'react-native-paper-dates/translations/it'
import 'react-native-paper-dates/translations/ja'
import 'react-native-paper-dates/translations/ko'
import 'react-native-paper-dates/translations/nl'
import 'react-native-paper-dates/translations/noNO'
import 'react-native-paper-dates/translations/pl'
import 'react-native-paper-dates/translations/pt'
import 'react-native-paper-dates/translations/ro'
import 'react-native-paper-dates/translations/ru'
import 'react-native-paper-dates/translations/sv'
import 'react-native-paper-dates/translations/th'
import 'react-native-paper-dates/translations/tr'
import 'react-native-paper-dates/translations/ukUA'
import 'react-native-paper-dates/translations/zh'
import 'react-native-paper-dates/translations/zhTW'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import {
  AppText,
  docsBase,
  docsUrl,
  ExternalLink,
  githubUrl,
  SiteFooter,
  useAppStyles,
  wideBreakpoint,
} from './site'

const libraryVersion = '__LIBRARY_VERSION__'

type ComponentId =
  | 'dateInput'
  | 'docked'
  | 'modalInput'
  | 'modalInputRange'
  | 'multi'
  | 'range'
  | 'scrollTime'
  | 'single'
  | 'time'

type ComponentSpec = {
  code: string
  description: string
  docsUrl: string
  group: 'dialog' | 'inline'
  guidelineUrl: string | undefined
  id: ComponentId
  kind: 'date' | 'time'
  label: string
}

type DateRange = {
  endDate: Date | undefined
  startDate: Date | undefined
}

type Options = {
  disabledDate: boolean
  hour24: boolean
  monday: boolean
  validRange: boolean
}

type OptionSpec = {
  hint: string
  key: keyof Options
  kind: 'date' | 'time'
  label: string
}

type PreviewContent = {
  control?: ReactNode
  detail?: string
  value: string
}

const materialDateGuidelinesUrl =
  'https://m3.material.io/components/date-pickers/guidelines'

const materialTimeGuidelinesUrl =
  'https://m3.material.io/components/time-pickers/guidelines'

const componentSpecs: ComponentSpec[] = [
  {
    code: 'DatePickerInput',
    description: 'Text field with a calendar button',
    docsUrl: `${docsBase}/guide/date-picker/input-date-picker`,
    group: 'inline',
    guidelineUrl: materialDateGuidelinesUrl,
    id: 'dateInput',
    kind: 'date',
    label: 'Date input',
  },
  {
    code: 'DatePickerInput · presentation="docked"',
    description: 'Calendar drops down under the field',
    docsUrl: `${docsBase}/guide/date-picker/docked-date-picker`,
    group: 'inline',
    guidelineUrl: materialDateGuidelinesUrl,
    id: 'docked',
    kind: 'date',
    label: 'Docked date',
  },
  {
    code: 'TimePicker · inputType="scroll"',
    description: 'Hour and minute wheels',
    docsUrl: `${docsBase}/guide/time-picker`,
    group: 'inline',
    guidelineUrl: materialTimeGuidelinesUrl,
    id: 'scrollTime',
    kind: 'time',
    label: 'Scroll time',
  },
  {
    code: 'DatePickerModal · mode="single"',
    description: 'Pick one day',
    docsUrl: `${docsBase}/guide/date-picker/single-date-picker`,
    group: 'dialog',
    guidelineUrl: materialDateGuidelinesUrl,
    id: 'single',
    kind: 'date',
    label: 'Single date',
  },
  {
    code: 'DatePickerModal · mode="range"',
    description: 'Pick a start and end day',
    docsUrl: `${docsBase}/guide/date-picker/range-date-picker`,
    group: 'dialog',
    guidelineUrl: materialDateGuidelinesUrl,
    id: 'range',
    kind: 'date',
    label: 'Date range',
  },
  {
    code: 'DatePickerModal · mode="multiple"',
    description: 'Pick several days',
    docsUrl: `${docsBase}/guide/date-picker/multiple-dates-picker`,
    group: 'dialog',
    guidelineUrl: undefined,
    id: 'multi',
    kind: 'date',
    label: 'Multiple dates',
  },
  {
    code: 'DatePickerModalInput · mode="single"',
    description: 'Type one date in a dialog',
    docsUrl: `${docsBase}/guide/date-picker/single-date-input`,
    group: 'dialog',
    guidelineUrl: materialDateGuidelinesUrl,
    id: 'modalInput',
    kind: 'date',
    label: 'Single date input',
  },
  {
    code: 'DatePickerModalInput · mode="range"',
    description: 'Type a start and end date',
    docsUrl: `${docsBase}/guide/date-picker/range-date-input`,
    group: 'dialog',
    guidelineUrl: materialDateGuidelinesUrl,
    id: 'modalInputRange',
    kind: 'date',
    label: 'Date range input',
  },
  {
    code: 'TimePickerModal',
    description: 'Clock dial for hours and minutes',
    docsUrl: `${docsBase}/guide/time-picker`,
    group: 'dialog',
    guidelineUrl: materialTimeGuidelinesUrl,
    id: 'time',
    kind: 'time',
    label: 'Dial time',
  },
]

const optionSpecs: OptionSpec[] = [
  {
    hint: '5 days back to 30 days ahead',
    key: 'validRange',
    kind: 'date',
    label: 'Valid range',
  },
  {
    hint: 'Blocks the day 5 days from today',
    key: 'disabledDate',
    kind: 'date',
    label: 'Disabled date',
  },
  {
    hint: 'Calendars only',
    key: 'monday',
    kind: 'date',
    label: 'Start week on Monday',
  },
  {
    hint: 'Off follows the locale',
    key: 'hour24',
    kind: 'time',
    label: '24-hour clock',
  },
]

function daysFromToday(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date
}

function dayCount({ endDate, startDate }: DateRange) {
  if (!startDate || !endDate) {
    return undefined
  }
  const days = Math.round((endDate.getTime() - startDate.getTime()) / 864e5) + 1
  return `${days} ${days === 1 ? 'day' : 'days'}`
}

function HeaderActions({ onToggleTheme }: { onToggleTheme: () => void }) {
  const styles = useAppStyles()
  const theme = useTheme()

  return (
    <View style={styles.headerActions}>
      <IconButton
        accessibilityLabel="GitHub"
        icon="github"
        iconColor={theme.colors.primary}
        mode="outlined"
        onPress={() => Linking.openURL(githubUrl)}
        style={styles.themeToggle}
      />
      <IconButton
        accessibilityLabel={
          theme.dark ? 'Switch to light theme' : 'Switch to dark theme'
        }
        icon={theme.dark ? 'weather-sunny' : 'weather-night'}
        iconColor={theme.colors.primary}
        mode="outlined"
        onPress={onToggleTheme}
        style={styles.themeToggle}
      />
    </View>
  )
}

function LocaleField({
  expanded,
  locale,
  onPress,
}: {
  expanded: boolean
  locale: string
  onPress: () => void
}) {
  const styles = useAppStyles()
  const theme = useTheme()

  return (
    <Pressable
      accessibilityHint="Opens a list of locales"
      accessibilityLabel={`Locale ${localeLabel(locale)}`}
      accessibilityRole="button"
      accessibilityState={{ expanded }}
      onPress={onPress}
      style={styles.localeTrigger}
    >
      <Icon color={theme.colors.primary} size={18} source="web" />
      <View style={styles.localeValueBlock}>
        <AppText style={styles.localeOverline}>Locale</AppText>
        <AppText
          ellipsizeMode="tail"
          numberOfLines={1}
          style={styles.localeValue}
        >
          {localeCompactLabel(locale)}
        </AppText>
      </View>
      <Icon color={theme.colors.onSurface} size={18} source="chevron-down" />
    </Pressable>
  )
}

function PreviewCard({
  content,
  onOpen,
  spec,
}: {
  content: PreviewContent
  onOpen: () => void
  spec: ComponentSpec
}) {
  const styles = useAppStyles()

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardCopy}>
          <AppText style={styles.cardTitle} variant="titleMedium">
            {spec.label}
          </AppText>
          <AppText style={styles.cardCode}>{spec.code}</AppText>
        </View>
      </View>
      <View style={styles.valueBox}>
        <AppText style={styles.valueLabel}>Selected</AppText>
        <AppText style={styles.valueText}>{content.value}</AppText>
        {content.detail ? (
          <AppText style={styles.valueDetail}>{content.detail}</AppText>
        ) : null}
      </View>
      {spec.group === 'inline' ? (
        content.control
      ) : (
        <Button mode="filled" onPress={onOpen} style={styles.actionButton}>
          Open picker
        </Button>
      )}
      <View style={styles.cardLinks}>
        <ExternalLink
          accessibilityLabel={`Documentation for ${spec.label}`}
          label="Docs"
          url={spec.docsUrl}
        />
        {spec.guidelineUrl ? (
          <ExternalLink
            accessibilityLabel={`Material guidelines for ${spec.label}`}
            label="Material guidelines"
            url={spec.guidelineUrl}
          />
        ) : (
          <AppText style={styles.cardCode}>Unique to this library</AppText>
        )}
      </View>
    </View>
  )
}

export default function Example({
  onToggleTheme,
}: {
  onToggleTheme: () => void
}) {
  const [component, setComponent] = useState<ComponentId>('docked')
  const [date, setDate] = useState<Date | undefined>(undefined)
  const [dates, setDates] = useState<Date[] | undefined>()
  const [dialog, setDialog] = useState<ComponentId | 'locale' | null>(null)
  const [dockedDate, setDockedDate] = useState<Date | undefined>(undefined)
  const { height, width } = useWindowDimensions()
  const [inputDate, setInputDate] = useState<Date | undefined>(undefined)
  const insets = useSafeAreaInsets()
  const [locale, setLocale] = useState('en')
  const [localeQuery, setLocaleQuery] = useState('')
  const [modalInputDate, setModalInputDate] = useState<Date | undefined>(
    undefined
  )
  const [modalInputRange, setModalInputRange] = useState<DateRange>({
    endDate: undefined,
    startDate: undefined,
  })
  const listOffset = useRef(0)
  const listRef = useRef<ScrollViewInstance>(null)
  const [options, setOptions] = useState<Options>({
    disabledDate: false,
    hour24: false,
    monday: false,
    validRange: false,
  })
  const [phoneScreen, setPhoneScreen] = useState<'detail' | 'list'>('list')
  const [range, setRange] = useState<DateRange>({
    endDate: undefined,
    startDate: undefined,
  })
  const [scrollFocused, setScrollFocused] = useState<'hours' | 'minutes'>(
    'hours'
  )
  const [scrollTime, setScrollTime] = useState({ hours: 9, minutes: 45 })
  const [time, setTime] = useState<TimeValue>({
    hours: undefined,
    minutes: undefined,
  })
  const styles = useAppStyles()
  const theme = useTheme()
  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    [locale]
  )
  const timeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        hour12: locale === 'en' && !options.hour24,
        minute: '2-digit',
      }),
    [locale, options.hour24]
  )
  const validRange = useMemo(
    () =>
      options.disabledDate || options.validRange
        ? {
            disabledDates: options.disabledDate
              ? [daysFromToday(5)]
              : undefined,
            endDate: options.validRange ? daysFromToday(30) : undefined,
            startDate: options.validRange ? daysFromToday(-5) : undefined,
          }
        : undefined,
    [options.disabledDate, options.validRange]
  )
  const filteredLocales = useMemo(() => {
    const query = localeQuery.trim().toLowerCase()
    if (!query) {
      return localeCatalog
    }
    return localeCatalog.filter(({ code }) =>
      localeLabel(code).toLowerCase().includes(query)
    )
  }, [localeQuery])
  const formatDate = (value: Date | undefined) =>
    value ? dateFormatter.format(value) : 'No date selected.'
  const formatRange = (value: DateRange) =>
    value.startDate || value.endDate
      ? `${value.startDate ? dateFormatter.format(value.startDate) : ''} – ${value.endDate ? dateFormatter.format(value.endDate) : ''}`
      : 'No dates selected.'
  const closeDialog = () => {
    setDialog(null)
    setLocaleQuery('')
  }
  const toggleOption = (key: keyof Options) =>
    setOptions((previous) => ({ ...previous, [key]: !previous[key] }))
  const inputIconColor =
    typeof theme.colors.onSurfaceVariant === 'string'
      ? theme.colors.onSurfaceVariant
      : undefined
  const localeListMaxHeight = Math.min(
    420,
    Math.max(120, height - insets.top - insets.bottom - 248)
  )
  const wide = width >= wideBreakpoint
  const spec = componentSpecs.find(({ id }) => id === component)!
  const calendarProps = {
    locale,
    startWeekOnMonday: options.monday,
    validRange,
  }

  const previews: Record<ComponentId, () => PreviewContent> = {
    dateInput: () => ({
      control: (
        <DatePickerInput
          {...calendarProps}
          autoComplete="birthdate-full"
          iconColor={inputIconColor}
          inputMode="start"
          onChange={setInputDate}
          style={styles.dateInput}
          theme={{ colors: { background: theme.colors.surface } }}
          value={inputDate}
          variant="outlined"
        />
      ),
      value: formatDate(inputDate),
    }),
    docked: () => ({
      control: (
        <DatePickerInput
          {...calendarProps}
          iconColor={inputIconColor}
          inputMode="start"
          onChange={setDockedDate}
          presentation="docked"
          style={styles.dateInput}
          theme={{ colors: { background: theme.colors.surface } }}
          value={dockedDate}
          variant="outlined"
        />
      ),
      value: formatDate(dockedDate),
    }),
    modalInput: () => ({ value: formatDate(modalInputDate) }),
    modalInputRange: () => ({
      detail: dayCount(modalInputRange),
      value: formatRange(modalInputRange),
    }),
    multi: () => ({
      detail: dates?.length ? `${dates.length} dates` : undefined,
      value: dates?.length
        ? dates.map((value) => dateFormatter.format(value)).join(', ')
        : 'No dates selected.',
    }),
    range: () => ({ detail: dayCount(range), value: formatRange(range) }),
    scrollTime: () => ({
      control: (
        <TimePicker
          focused={scrollFocused}
          hours={scrollTime.hours}
          inputType="scroll"
          locale={locale}
          minutes={scrollTime.minutes}
          onChange={({ focused, hours, minutes }) => {
            if (focused) setScrollFocused(focused)
            setScrollTime({ hours, minutes })
          }}
          onFocusInput={setScrollFocused}
          use24HourClock={options.hour24 || undefined}
        />
      ),
      value: formatTime(scrollTime, timeFormatter),
    }),
    single: () => ({ value: formatDate(date) }),
    time: () => ({ value: formatTime(time, timeFormatter) }),
  }
  const card = (
    <PreviewCard
      content={previews[component]()}
      onOpen={() => setDialog(component)}
      spec={spec}
    />
  )
  const specsFor = (group: ComponentSpec['group']) =>
    componentSpecs.filter((item) => item.group === group)
  const optionDisabled = (option: OptionSpec) => option.kind !== spec.kind
  const openComponent = (id: ComponentId) => {
    setComponent(id)
    setPhoneScreen('detail')
    if (Platform.OS === 'web') {
      window.history.pushState({ component: id }, '')
    }
  }
  const closeComponent = () => {
    if (Platform.OS === 'web' && window.history.state?.component) {
      window.history.back()
      return
    }
    setPhoneScreen('list')
  }
  const optionRow = (option: OptionSpec) => (
    <View key={option.key} style={styles.optionRow}>
      <View style={styles.optionCopy}>
        <AppText style={styles.optionLabel}>{option.label}</AppText>
        <AppText style={styles.optionHint}>{option.hint}</AppText>
      </View>
      <Switch
        aria-label={option.label}
        disabled={optionDisabled(option)}
        onValueChange={() => toggleOption(option.key)}
        value={options[option.key]}
      />
    </View>
  )
  const showDetail = !wide && phoneScreen === 'detail'

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return
    }
    const onPopState = (event: PopStateEvent) => {
      const id: ComponentId | undefined = event.state?.component
      if (id) {
        setComponent(id)
      }
      setPhoneScreen(id ? 'detail' : 'list')
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    if (Platform.OS === 'web' || !showDetail) {
      return
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        setPhoneScreen('list')
        return true
      }
    )
    return () => subscription.remove()
  }, [showDetail])

  return (
    <View
      style={[
        styles.screen,
        !wide && {
          paddingLeft: insets.left,
          paddingRight: insets.right,
          paddingTop: insets.top,
        },
      ]}
    >
      {wide ? (
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            styles.scrollContentWide,
            { paddingBottom: insets.bottom + 28, paddingTop: insets.top + 20 },
          ]}
        >
          <View style={[styles.page, styles.pageWide]}>
            <View style={styles.header}>
              <View style={styles.headerTop}>
                <View style={styles.brandRow}>
                  <Image
                    source={require('../favicon.png')}
                    style={styles.logo}
                  />
                  <View style={styles.brandCopy}>
                    <AppText
                      accessibilityHint="Opens the documentation"
                      accessibilityRole="link"
                      onPress={() => Linking.openURL(docsUrl)}
                      style={[styles.title, styles.titleWide]}
                    >
                      react-native-paper-dates
                    </AppText>
                    <AppText style={styles.version}>v{libraryVersion}</AppText>
                  </View>
                </View>
                <HeaderActions onToggleTheme={onToggleTheme} />
              </View>
              <AppText style={styles.description}>
                Cross-platform Material Design{' '}
                <AppText
                  accessibilityRole="link"
                  onPress={() =>
                    Linking.openURL(
                      materialDateGuidelinesUrl.replace(
                        'guidelines',
                        'overview'
                      )
                    )
                  }
                  style={styles.descriptionLink}
                >
                  date pickers
                </AppText>{' '}
                and{' '}
                <AppText
                  accessibilityRole="link"
                  onPress={() =>
                    Linking.openURL(
                      materialTimeGuidelinesUrl.replace(
                        'guidelines',
                        'overview'
                      )
                    )
                  }
                  style={styles.descriptionLink}
                >
                  time pickers
                </AppText>{' '}
                for React Native Paper.
              </AppText>
            </View>
            <View style={styles.panes}>
              <View style={styles.controls}>
                {(['inline', 'dialog'] as const).map((group) => (
                  <View key={group} style={styles.controlsGroup}>
                    <AppText style={styles.controlsLabel}>
                      {group === 'inline' ? 'Inline' : 'Dialog'}
                    </AppText>
                    <View style={styles.chipRow}>
                      {specsFor(group).map((item) => (
                        <Chip
                          key={item.id}
                          mode="outlined"
                          onPress={() => setComponent(item.id)}
                          selected={item.id === component}
                          showSelectedCheck
                        >
                          {item.label}
                        </Chip>
                      ))}
                    </View>
                  </View>
                ))}
                <AppText style={styles.controlsLabel}>Locale</AppText>
                <LocaleField
                  expanded={dialog === 'locale'}
                  locale={locale}
                  onPress={() => setDialog('locale')}
                />
                <AppText style={styles.controlsLabel}>Options</AppText>
                {optionSpecs.map(optionRow)}
              </View>
              <View style={[styles.panel, styles.panelWide]}>{card}</View>
            </View>
            <Divider style={styles.divider} />
            <SiteFooter wide />
          </View>
        </ScrollView>
      ) : showDetail ? (
        <>
          <View style={styles.bar}>
            <IconButton
              accessibilityLabel="Back to components"
              icon="arrow-left"
              onPress={closeComponent}
              style={styles.backButton}
            />
            <AppText
              accessibilityRole="header"
              numberOfLines={1}
              style={[styles.barCopy, styles.barTitle]}
            >
              {spec.label}
            </AppText>
            <HeaderActions onToggleTheme={onToggleTheme} />
          </View>
          <ScrollView
            contentContainerStyle={{ paddingBottom: insets.bottom + 12 }}
            keyboardShouldPersistTaps="handled"
          >
            <View style={[styles.panel, styles.panelNarrow]}>{card}</View>
            <View style={styles.phoneSection}>
              <AppText style={styles.controlsLabel}>Locale</AppText>
              <LocaleField
                expanded={dialog === 'locale'}
                locale={locale}
                onPress={() => setDialog('locale')}
              />
              <AppText style={styles.controlsLabel}>Options</AppText>
              {optionSpecs
                .filter((option) => !optionDisabled(option))
                .map(optionRow)}
            </View>
          </ScrollView>
        </>
      ) : (
        <>
          <View style={styles.bar}>
            <Image source={require('../favicon.png')} style={styles.barLogo} />
            <View style={styles.barCopy}>
              <AppText
                accessibilityHint="Opens the documentation"
                accessibilityRole="link"
                numberOfLines={1}
                onPress={() => Linking.openURL(docsUrl)}
                style={styles.barTitle}
              >
                react-native-paper-dates
              </AppText>
              <AppText style={styles.version}>v{libraryVersion}</AppText>
            </View>
            <HeaderActions onToggleTheme={onToggleTheme} />
          </View>
          <ScrollView
            contentContainerStyle={{ paddingBottom: insets.bottom + 12 }}
            onContentSizeChange={() =>
              listRef.current?.scrollTo({
                animated: false,
                y: listOffset.current,
              })
            }
            onScroll={(event) => {
              listOffset.current = event.nativeEvent.contentOffset.y
            }}
            ref={listRef}
            scrollEventThrottle={16}
          >
            {(['inline', 'dialog'] as const).map((group) => (
              <View key={group}>
                <AppText style={[styles.controlsLabel, styles.listHeading]}>
                  {group === 'inline' ? 'Inline' : 'Dialog'}
                </AppText>
                <View style={styles.listCard}>
                  {specsFor(group).map((item, index) => (
                    <View key={item.id}>
                      {index > 0 ? (
                        <Divider style={styles.listDivider} />
                      ) : null}
                      <TouchableRipple
                        accessibilityHint="Opens the demo"
                        accessibilityRole="button"
                        onPress={() => openComponent(item.id)}
                        style={styles.listItem}
                      >
                        <View style={styles.listItemRow}>
                          <View style={styles.optionCopy}>
                            <AppText style={styles.optionLabel}>
                              {item.label}
                            </AppText>
                            <AppText style={styles.optionHint}>
                              {item.description}
                            </AppText>
                          </View>
                          <Icon
                            color={theme.colors.onSurfaceVariant}
                            size={24}
                            source="chevron-right"
                          />
                        </View>
                      </TouchableRipple>
                    </View>
                  ))}
                </View>
              </View>
            ))}
            <View style={[styles.phoneFooter, styles.scrollContent]}>
              <Divider style={styles.divider} />
              <SiteFooter wide={false} />
            </View>
          </ScrollView>
        </>
      )}
      <Dialog
        actions={[
          <Button key="close" onPress={closeDialog}>
            Close
          </Button>,
        ]}
        content={
          <>
            <Searchbar
              inputStyle={styles.searchInput}
              onChangeText={setLocaleQuery}
              placeholder="Search locales"
              placeholderTextColor={theme.colors.onSurfaceVariant}
              style={styles.searchbar}
              theme={{
                colors: {
                  surfaceContainerHigh: theme.colors.secondaryContainer,
                },
              }}
              value={localeQuery}
            />
            <ScrollView
              keyboardShouldPersistTaps="handled"
              style={[styles.localeScroll, { maxHeight: localeListMaxHeight }]}
            >
              {filteredLocales.length === 0 ? (
                <AppText style={styles.emptyLocales} variant="bodyMedium">
                  No locales match.
                </AppText>
              ) : (
                <RadioButton.Group
                  onValueChange={(code) => {
                    setLocale(code)
                    setTimeout(closeDialog, 0)
                  }}
                  value={locale}
                >
                  {filteredLocales.map(({ code }) => (
                    <RadioButton.Item
                      key={code}
                      label={localeLabel(code)}
                      style={styles.localeOption}
                      value={code}
                    />
                  ))}
                </RadioButton.Group>
              )}
            </ScrollView>
          </>
        }
        onDismiss={closeDialog}
        style={styles.localeDialog}
        title="Locale"
        visible={dialog === 'locale'}
      />
      <DatePickerModal
        {...calendarProps}
        endDate={range.endDate}
        mode="range"
        onConfirm={({ endDate, startDate }) => {
          closeDialog()
          setRange({ endDate, startDate })
        }}
        onDismiss={closeDialog}
        startDate={range.startDate}
        visible={dialog === 'range'}
      />
      <DatePickerModal
        {...calendarProps}
        date={date}
        mode="single"
        onConfirm={({ date: nextDate }) => {
          closeDialog()
          setDate(nextDate)
        }}
        onDismiss={closeDialog}
        visible={dialog === 'single'}
      />
      <DatePickerModal
        {...calendarProps}
        dates={dates}
        mode="multiple"
        onConfirm={({ dates: nextDates }) => {
          closeDialog()
          setDates(nextDates)
        }}
        onDismiss={closeDialog}
        visible={dialog === 'multi'}
      />
      <DatePickerModalInput
        {...calendarProps}
        date={modalInputDate}
        mode="single"
        onConfirm={({ date: nextDate }) => {
          closeDialog()
          setModalInputDate(nextDate)
        }}
        onDismiss={closeDialog}
        visible={dialog === 'modalInput'}
      />
      <DatePickerModalInput
        {...calendarProps}
        endDate={modalInputRange.endDate}
        mode="range"
        onConfirm={({ endDate, startDate }) => {
          closeDialog()
          setModalInputRange({ endDate, startDate })
        }}
        onDismiss={closeDialog}
        startDate={modalInputRange.startDate}
        visible={dialog === 'modalInputRange'}
      />
      <TimePickerModal
        hours={time.hours}
        locale={locale}
        minutes={time.minutes}
        onConfirm={({ hours, minutes }) => {
          closeDialog()
          setTime({ hours, minutes })
        }}
        onDismiss={closeDialog}
        use24HourClock={options.hour24 || undefined}
        visible={dialog === 'time'}
      />
    </View>
  )
}
function formatTime(time: TimeValue, formatter: Intl.DateTimeFormat) {
  if (time.hours === undefined || time.minutes === undefined) {
    return 'No time selected.'
  }
  const timeDate = new Date()
  timeDate.setHours(time.hours, time.minutes, 0, 0)
  return formatter.format(timeDate)
}
function localeByCode(code: string) {
  return localeCatalog.find((locale) => locale.code === code)
}

function localeCompactLabel(code: string) {
  const locale = localeByCode(code)
  if (!locale) {
    return code
  }
  if (locale.native) {
    return `${code} \u00b7 \u2068${locale.native}\u2069`
  }
  return `${code} — ${locale.english}`
}

function localeLabel(code: string) {
  const locale = localeByCode(code)
  if (!locale) {
    return code
  }
  if (
    locale.native &&
    locale.native.localeCompare(locale.english, undefined, {
      sensitivity: 'accent',
    }) !== 0
  ) {
    return `${code} — ${locale.english} \u00b7 \u2068${locale.native}\u2069`
  }
  return `${code} — ${locale.english}`
}

type LocaleOption = {
  code: string
  english: string
  native?: string
}

const localeCatalog: LocaleOption[] = [
  {
    code: 'ar',
    english: 'Arabic',
    native: 'العربية',
  },
  {
    code: 'ca',
    english: 'Catalan',
    native: 'català',
  },
  {
    code: 'cs',
    english: 'Czech',
    native: 'čeština',
  },
  {
    code: 'da',
    english: 'Danish',
    native: 'dansk',
  },
  {
    code: 'de',
    english: 'German',
    native: 'Deutsch',
  },
  {
    code: 'el',
    english: 'Greek',
    native: 'Ελληνικά',
  },
  { code: 'en', english: 'English' },
  {
    code: 'en-GB',
    english: 'English (United Kingdom)',
  },
  {
    code: 'es',
    english: 'Spanish',
    native: 'español',
  },
  {
    code: 'fi',
    english: 'Finnish',
    native: 'suomi',
  },
  {
    code: 'fr',
    english: 'French',
    native: 'français',
  },
  {
    code: 'he',
    english: 'Hebrew',
    native: 'עברית',
  },
  {
    code: 'hi',
    english: 'Hindi',
    native: 'हिन्दी',
  },
  {
    code: 'id',
    english: 'Indonesian',
    native: 'Indonesia',
  },
  {
    code: 'it',
    english: 'Italian',
    native: 'italiano',
  },
  {
    code: 'ja',
    english: 'Japanese',
    native: '日本語',
  },
  {
    code: 'ko',
    english: 'Korean',
    native: '한국어',
  },
  {
    code: 'nl',
    english: 'Dutch',
    native: 'Nederlands',
  },
  {
    code: 'no-NO',
    english: 'Norwegian',
    native: 'norsk',
  },
  {
    code: 'pl',
    english: 'Polish',
    native: 'polski',
  },
  {
    code: 'pt',
    english: 'Portuguese',
    native: 'português',
  },
  {
    code: 'ro',
    english: 'Romanian',
    native: 'română',
  },
  {
    code: 'ru',
    english: 'Russian',
    native: 'русский',
  },
  {
    code: 'sv',
    english: 'Swedish',
    native: 'svenska',
  },
  {
    code: 'th',
    english: 'Thai',
    native: 'ไทย',
  },
  {
    code: 'tr',
    english: 'Turkish',
    native: 'Türkçe',
  },
  {
    code: 'uk-UA',
    english: 'Ukrainian',
    native: 'українська',
  },
  {
    code: 'zh',
    english: 'Chinese',
    native: '中文',
  },
  {
    code: 'zh-TW',
    english: 'Chinese (Taiwan)',
    native: '中文（台灣）',
  },
]
type TimeValue = {
  hours: number | undefined
  minutes: number | undefined
}
