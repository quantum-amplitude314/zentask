module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  moduleNameMapper: {
    // Jest cannot read SVG files; a stub stands in for the URL Vite gives them.
    '\\.svg$': '<rootDir>/src/test/fileStub.js',
  },
};
