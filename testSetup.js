import { jest } from '@jest/globals'

require('react-native-reanimated').setUpTests()

jest.useFakeTimers()

// Test renderer host refs are plain objects. Scroll views call these on mount.
for (const name of ['scrollTo', 'scrollToOffset', 'scrollToIndex']) {
  if (typeof Object.prototype[name] !== 'function') {
    Object.defineProperty(Object.prototype, name, {
      configurable: true,
      value() {},
      writable: true,
    })
  }
}
