process.env.TZ = 'GMT'

module.exports = {
  collectCoverageFrom: [
    '**/src/**',
    '!**/src/__tests__/**',
    '!**/example/**',
    '!**/translations/**',
  ],
  coverageReporters: ['clover', 'json', 'lcov', ['text', { skipEmpty: true }]],
  moduleNameMapper: {
    '^@testing-library/react-native$': '<rootDir>/testLibrary.js',
  },
  modulePathIgnorePatterns: [
    '<rootDir>/example/node_modules',
    '<rootDir>/lib/',
  ],
  preset: '@react-native/jest-preset',
  resolver: 'react-native-reanimated/jest/resolver',
  setupFiles: ['<rootDir>/testSetup.js'],
  testPathIgnorePatterns: [
    '/node_modules/',
    '<rootDir>/src/__tests__/testUtils.tsx',
  ],
  transform: {
    '^.+\\.ttf$':
      require.resolve('@react-native/jest-preset/jest/assetFileTransformer.js'),
  },
  transformIgnorePatterns: [
    'node_modules/(?!(@react-native|@react-native-vector-icons|react-native(-.*)?|react-native-reanimated|react-native-worklets)/)',
  ],
  watchman: false,
}
