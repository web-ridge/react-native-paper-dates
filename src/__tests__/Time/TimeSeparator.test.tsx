import { StyleSheet } from 'react-native'

import { render } from '../../testUtils'
import TimeSeparator from '../../Time/TimeSeparator'
import { timeSeparatorWidth } from '../../Time/timeUtils'

it('renders a typographic colon in the separator slot', async () => {
  const screen = await render(<TimeSeparator color="#1D1B20" height={80} />)
  const slot = screen.getByTestId('time-separator', {
    includeHiddenElements: true,
  })
  const style = StyleSheet.flatten(slot.props.style)
  const colon = screen.getByText(':', { includeHiddenElements: true })
  const colonStyle = StyleSheet.flatten(colon.props.style)

  expect(slot).toHaveProp('accessible', false)
  expect(slot).toHaveProp('accessibilityElementsHidden', true)
  expect(slot).toHaveProp('importantForAccessibility', 'no-hide-descendants')
  expect(style.width).toBe(timeSeparatorWidth)
  expect(style.height).toBe(80)

  expect(colon).toHaveProp('accessible', false)
  expect(colon).toHaveProp('maxFontSizeMultiplier', 1.2)
  expect(colonStyle.color).toBe('#1D1B20')
  expect(colonStyle.fontSize).toBe(57)
  expect(colonStyle.lineHeight).toBe(64)
  expect(colonStyle.includeFontPadding).toBe(false)
  expect(colonStyle.textAlign).toBe('center')
})
