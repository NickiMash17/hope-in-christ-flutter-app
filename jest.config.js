module.exports = {
  preset: 'jest-expo',
  testMatch: [
    '**/__tests__/**/*.{ts,tsx}',
    '**/*.test.{ts,tsx}',
  ],
  transformIgnorePatterns: [
    'node_modules/(?!(' + [
      'react-native',
      '@react-native(-community)?',
      'expo(nent)?',
      '@expo(nent)?/.*',
      '@expo-google-fonts/.*',
      'react-navigation',
      '@react-navigation/.*',
      '@unimodules/.*',
      'unimodules',
      '@sentry/react-native',
      'react-native-svg',
      'react-native-reanimated',
      'react-native-gesture-handler',
      'react-native-safe-area-context',
      'react-native-screens',
      'react-native-keyboard-controller',
      '@tanstack/react-query',
    ].join('|') + '))',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  collectCoverageFrom: [
    'lib/**/*.{ts,tsx}',
    'components/**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
  ],
  coverageReporters: ['text', 'lcov'],
};
