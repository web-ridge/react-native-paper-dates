import { Platform, StyleSheet, View } from 'react-native'

export default function TouchTarget({
  horizontal = 0,
  vertical = 0,
}: {
  horizontal?: number
  vertical?: number
}) {
  if (Platform.OS !== 'web' || (!horizontal && !vertical)) return null
  return (
    <View
      aria-hidden
      style={[
        styles.target,
        {
          bottom: -vertical,
          left: -horizontal,
          right: -horizontal,
          top: -vertical,
        },
      ]}
    />
  )
}

const styles = StyleSheet.create({
  target: {
    position: 'absolute',
  },
})
