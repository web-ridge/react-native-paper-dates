import { type ComponentProps, useLayoutEffect, useMemo } from 'react'
import {
  type ColorValue,
  Linking,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import { DarkTheme, Icon, LightTheme, Text, useTheme } from 'react-native-paper'

export function useWebColorScheme(dark: boolean) {
  useLayoutEffect(() => {
    if (Platform.OS !== 'web') {
      return
    }
    const root = document.documentElement
    const { background, outline } = dark ? darkTheme.colors : lightTheme.colors
    const previousScheme = root.style.colorScheme
    const previousScrollbar = root.style.scrollbarColor
    root.style.colorScheme = dark ? 'dark' : 'light'
    root.style.scrollbarColor = `${outline} ${background}`
    return () => {
      root.style.colorScheme = previousScheme
      root.style.scrollbarColor = previousScrollbar
    }
  }, [dark])
}

type AppColors = {
  background: ColorValue
  onSurface: ColorValue
  onSurfaceVariant: ColorValue
  outlineVariant: ColorValue
  primary: ColorValue
  surface: ColorValue
  surfaceContainer: ColorValue
  valueContainer: ColorValue
}

export function AppText(props: ComponentProps<typeof Text>) {
  return <Text {...props} maxFontSizeMultiplier={maxFontSizeMultiplier} />
}

function createStyles(colors: AppColors) {
  return StyleSheet.create({
    actionButton: {
      alignSelf: 'stretch',
      width: '100%',
    },
    backButton: {
      marginLeft: -8,
      marginRight: 0,
    },
    bar: {
      alignItems: 'center',
      borderBottomColor: colors.outlineVariant,
      borderBottomWidth: 1,
      flexDirection: 'row',
      gap: 10,
      height: 60,
      paddingHorizontal: 16,
    },
    barCopy: {
      flex: 1,
      minWidth: 0,
    },
    barLogo: {
      height: 32,
      width: 32,
    },
    barTitle: {
      color: colors.onSurface,
      fontSize: 18,
      fontWeight: '700',
      lineHeight: 22,
    },
    brandCopy: {
      flex: 1,
      gap: 4,
      justifyContent: 'center',
    },
    brandRow: {
      alignItems: 'center',
      flex: 1,
      flexDirection: 'row',
      gap: 14,
      minWidth: 0,
    },
    card: {
      alignSelf: 'center',
      backgroundColor: colors.surface,
      borderColor: colors.outlineVariant,
      borderRadius: 24,
      borderWidth: 1,
      gap: 16,
      maxWidth: 480,
      padding: 20,
      width: '100%',
    },
    cardCode: {
      color: colors.onSurfaceVariant,
      fontSize: 13,
      lineHeight: 18,
    },
    cardCopy: {
      flex: 1,
      gap: 2,
    },
    cardHeader: {
      alignItems: 'flex-start',
      flexDirection: 'row',
      gap: 12,
    },
    cardLinks: {
      alignItems: 'center',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
    },
    cardTitle: {
      color: colors.onSurface,
      fontWeight: '700',
    },
    chipRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    controls: {
      backgroundColor: colors.surface,
      borderColor: colors.outlineVariant,
      borderRadius: 24,
      borderWidth: 1,
      gap: 8,
      padding: 20,
      width: 400,
    },
    controlsGroup: {
      gap: 8,
    },
    controlsLabel: {
      color: colors.onSurfaceVariant,
      fontSize: 12,
      fontWeight: '500',
      letterSpacing: 0.5,
      marginTop: 12,
      textTransform: 'uppercase',
    },
    dateInput: {
      backgroundColor: 'transparent',
    },
    description: {
      color: colors.onSurfaceVariant,
      fontSize: 16,
      lineHeight: 22,
    },
    descriptionLink: {
      color: colors.primary,
      fontSize: 16,
      lineHeight: 22,
    },
    divider: {
      backgroundColor: colors.outlineVariant,
      marginTop: 4,
    },
    emptyLocales: {
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    externalLink: {
      alignItems: 'center',
      flexDirection: 'row',
      flexShrink: 0,
      gap: 4,
      minHeight: 32,
    },
    externalLinkText: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 18,
    },
    externalLinkTextActive: {
      textDecorationLine: 'underline',
    },
    footer: {
      backgroundColor: colors.background,
      gap: 24,
      paddingTop: 8,
    },
    footerCol: {
      alignItems: 'center',
      gap: 8,
      width: '50%',
    },
    footerCols: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      rowGap: 24,
    },
    footerColWide: {
      flex: 1,
      width: 'auto',
    },
    footerCopy: {
      borderTopColor: colors.outlineVariant,
      borderTopWidth: 1,
      color: colors.onSurfaceVariant,
      fontSize: 13,
      lineHeight: 18,
      paddingTop: 16,
      textAlign: 'center',
    },
    footerHeading: {
      color: colors.onSurface,
      fontSize: 14,
      fontWeight: '500',
      marginBottom: 4,
      textAlign: 'center',
    },
    footerLink: {
      color: colors.onSurfaceVariant,
      fontSize: 13,
      lineHeight: 18,
      textAlign: 'center',
    },
    footerLinkPressable: {
      width: '100%',
    },
    footerLinkPressed: {
      color: colors.primary,
    },
    header: {
      gap: 16,
    },
    headerActions: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: 10,
    },
    headerTop: {
      alignItems: 'flex-start',
      flexDirection: 'row',
      gap: 8,
    },
    listCard: {
      backgroundColor: colors.surface,
      borderColor: colors.outlineVariant,
      borderRadius: 24,
      borderWidth: 1,
      marginHorizontal: 12,
      overflow: 'hidden',
      paddingVertical: 4,
    },
    listDivider: {
      marginHorizontal: 16,
    },
    listHeading: {
      marginBottom: 8,
      marginHorizontal: 28,
      marginTop: 20,
    },
    listItem: {
      justifyContent: 'center',
      minHeight: 64,
      paddingHorizontal: 16,
      paddingVertical: 10,
    },
    listItemRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: 12,
    },
    localeDialog: {
      alignSelf: 'center',
      maxWidth: 520,
      width: '100%',
    },
    localeOption: {
      paddingHorizontal: 16,
    },
    localeOverline: {
      color: colors.onSurfaceVariant,
      fontSize: 11,
      letterSpacing: 0.4,
      lineHeight: 14,
    },
    localeScroll: {
      paddingHorizontal: 0,
    },
    localeTrigger: {
      alignItems: 'center',
      borderColor: colors.outlineVariant,
      borderRadius: 20,
      borderWidth: 1,
      flexDirection: 'row',
      gap: 10,
      minHeight: 56,
      paddingHorizontal: 14,
      paddingVertical: 10,
      width: '100%',
    },
    localeValue: {
      color: colors.onSurface,
      fontSize: 15,
      lineHeight: 20,
    },
    localeValueBlock: {
      flex: 1,
      flexShrink: 1,
      gap: 2,
      minWidth: 0,
    },
    logo: {
      height: 64,
      width: 64,
    },
    optionCopy: {
      flex: 1,
      gap: 2,
    },
    optionHint: {
      color: colors.onSurfaceVariant,
      fontSize: 13,
      lineHeight: 18,
    },
    optionLabel: {
      color: colors.onSurface,
      fontSize: 16,
      lineHeight: 22,
    },
    optionRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: 12,
      minHeight: 52,
    },
    page: {
      alignSelf: 'center',
      gap: 14,
      width: '100%',
    },
    pageWide: {
      gap: 22,
      maxWidth: 1120,
    },
    panel: {
      backgroundColor: colors.surfaceContainer,
      borderRadius: 28,
      justifyContent: 'center',
    },
    panelNarrow: {
      margin: 12,
      padding: 16,
    },
    panelWide: {
      flex: 1,
      minHeight: 640,
      padding: 32,
    },
    panes: {
      alignItems: 'stretch',
      flexDirection: 'row',
      gap: 24,
    },
    phoneFooter: {
      marginTop: 16,
    },
    phoneSection: {
      backgroundColor: colors.surface,
      borderColor: colors.outlineVariant,
      borderRadius: 24,
      borderWidth: 1,
      gap: 8,
      marginHorizontal: 12,
      paddingBottom: 8,
      paddingHorizontal: 16,
    },
    screen: {
      backgroundColor: colors.background,
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 16,
    },
    scrollContentWide: {
      paddingHorizontal: 40,
    },
    searchbar: {
      borderColor: colors.outlineVariant,
      borderWidth: 1,
      marginBottom: 12,
      marginHorizontal: 16,
    },
    searchInput: {
      color: colors.onSurface,
    },
    themeToggle: {
      margin: 0,
    },
    title: {
      color: colors.onSurface,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.6,
      lineHeight: 34,
    },
    titleWide: {
      color: colors.onSurface,
      fontSize: 36,
      lineHeight: 42,
    },
    valueBox: {
      backgroundColor: colors.valueContainer,
      borderRadius: 16,
      gap: 4,
      padding: 16,
    },
    valueDetail: {
      color: colors.onSurfaceVariant,
      fontSize: 13,
      lineHeight: 18,
    },
    valueLabel: {
      color: colors.onSurfaceVariant,
      fontSize: 12,
      letterSpacing: 0.5,
      lineHeight: 16,
      textTransform: 'uppercase',
    },
    valueText: {
      color: colors.onSurface,
      fontSize: 20,
      lineHeight: 28,
    },
    version: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: 0.4,
      lineHeight: 18,
    },
  })
}

export const darkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#111418',
    onBackground: '#E2E2E5',
    onPrimary: '#04305F',
    onPrimaryContainer: '#D6E3FF',
    onSecondary: '#283041',
    onSecondaryContainer: '#DAE2F9',
    onSurface: '#E2E2E5',
    onSurfaceVariant: '#C3C6CF',
    outline: '#8D9199',
    outlineVariant: '#43474E',
    primary: '#A9C7FF',
    primaryContainer: '#254777',
    secondary: '#BEC6DC',
    secondaryContainer: '#3E4758',
    surface: '#1A1C1E',
    surfaceBright: '#37393E',
    surfaceContainer: '#1D2024',
    surfaceContainerHigh: '#282A2F',
    surfaceContainerHighest: '#33353A',
    surfaceContainerLow: '#191C20',
    surfaceContainerLowest: '#0C0E13',
    surfaceDim: '#111318',
    surfaceVariant: '#43474E',
  },
}

export const docsBase = 'https://web-ridge.github.io/react-native-paper-dates'

export const docsUrl = `${docsBase}/`

export function ExternalLink({
  accessibilityLabel,
  hitSlop,
  label,
  url,
}: ExternalLinkProps) {
  const styles = useAppStyles()
  const theme = useTheme()

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="link"
      hitSlop={hitSlop}
      onPress={() => Linking.openURL(url)}
    >
      {(state: PressableStateCallbackType & { hovered?: boolean }) => (
        <View style={styles.externalLink}>
          <AppText
            style={[
              styles.externalLinkText,
              (state.hovered || state.pressed) && styles.externalLinkTextActive,
            ]}
          >
            {label}
          </AppText>
          <Icon color={theme.colors.primary} size={16} source="open-in-new" />
        </View>
      )}
    </Pressable>
  )
}

type ExternalLinkProps = {
  accessibilityLabel: string
  hitSlop?: number
  label: string
  url: string
}

type FooterColumn = {
  links: { label: string; url: string }[]
  title: string
}

const footerColumns: FooterColumn[] = [
  {
    links: [
      { label: 'Introduction', url: `${docsBase}/guide/introduction` },
      { label: 'Installation', url: `${docsBase}/guide/installation` },
      { label: 'Localization', url: `${docsBase}/guide/localization` },
    ],
    title: 'Docs',
  },
  {
    links: [
      {
        label: 'React Native Use Form',
        url: 'https://github.com/web-ridge/react-native-use-form',
      },
      {
        label: 'React Native Paper Tabs',
        url: 'https://github.com/web-ridge/react-native-paper-tabs',
      },
      {
        label: 'React Native Ridge Navigation',
        url: 'https://github.com/web-ridge/react-native-ridge-navigation',
      },
      {
        label: 'React Ridge Translations',
        url: 'https://github.com/web-ridge/react-ridge-translations',
      },
      {
        label: 'React Ridge State',
        url: 'https://github.com/web-ridge/react-ridge-state',
      },
    ],
    title: 'Other libraries',
  },
  {
    links: [
      {
        label: 'YouTube',
        url: 'https://www.youtube.com/watch?v=SHhQU2doTug',
      },
      { label: 'Demo', url: 'https://www.reactnativepaperdates.com/' },
      { label: 'webRidge', url: 'https://www.webridge.nl/' },
    ],
    title: 'More',
  },
  {
    links: [
      {
        label: 'Report Bug',
        url: 'https://github.com/web-ridge/react-native-paper-dates/issues',
      },
    ],
    title: 'Support',
  },
]

export const githubUrl = 'https://github.com/web-ridge/react-native-paper-dates'

export const lightTheme = {
  ...LightTheme,
  colors: {
    ...LightTheme.colors,
    background: '#F9F9FC',
    onBackground: '#1A1C1E',
    onPrimary: '#FFFFFF',
    onPrimaryContainer: '#001B3D',
    onSecondary: '#FFFFFF',
    onSecondaryContainer: '#131C2B',
    onSurface: '#1A1C1E',
    onSurfaceVariant: '#43474E',
    outline: '#73777F',
    outlineVariant: '#C3C6CF',
    primary: '#3F5F90',
    primaryContainer: '#D6E3FF',
    secondary: '#565E71',
    secondaryContainer: '#DAE2F9',
    surface: '#FFFFFF',
    surfaceBright: '#F9F9FF',
    surfaceContainer: '#EDEDF4',
    surfaceContainerHigh: '#E7E8EE',
    surfaceContainerHighest: '#E1E2E9',
    surfaceContainerLow: '#F3F3FA',
    surfaceContainerLowest: '#FFFFFF',
    surfaceDim: '#D9D9E0',
    surfaceVariant: '#E0E2EC',
  },
}

export function SiteFooter({ wide }: WideProps) {
  const styles = useAppStyles()

  return (
    <View style={styles.footer}>
      <View style={styles.footerCols}>
        {footerColumns.map((column) => (
          <View
            key={column.title}
            style={[styles.footerCol, wide && styles.footerColWide]}
          >
            <AppText style={styles.footerHeading}>{column.title}</AppText>
            {column.links.map((link) => (
              <Pressable
                accessibilityRole="link"
                key={link.label}
                onPress={() => Linking.openURL(link.url)}
                style={styles.footerLinkPressable}
              >
                {({ pressed }) => (
                  <AppText
                    style={[
                      styles.footerLink,
                      pressed && styles.footerLinkPressed,
                    ]}
                  >
                    {link.label}
                  </AppText>
                )}
              </Pressable>
            ))}
          </View>
        ))}
      </View>
      <AppText style={styles.footerCopy}>
        Copyright © {new Date().getFullYear()} Web Ridge
      </AppText>
    </View>
  )
}

export function useAppStyles() {
  const {
    colors: {
      background,
      onSurface,
      onSurfaceVariant,
      outlineVariant,
      primary,
      surface,
      surfaceContainer,
      surfaceContainerHigh,
      surfaceContainerLow,
    },
    dark,
  } = useTheme()
  const valueContainer = dark ? surfaceContainerHigh : surfaceContainerLow

  return useMemo(
    () =>
      createStyles({
        background,
        onSurface,
        onSurfaceVariant,
        outlineVariant,
        primary,
        surface,
        surfaceContainer,
        valueContainer,
      }),
    [
      background,
      onSurface,
      onSurfaceVariant,
      outlineVariant,
      primary,
      surface,
      surfaceContainer,
      valueContainer,
    ]
  )
}

type WideProps = { wide: boolean }

const maxFontSizeMultiplier = 1.5

export const wideBreakpoint = 960
