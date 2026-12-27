import { defineConfig } from 'vite-plus'

// Each entry is a build of its own, so that no file needs another one
const entry = process.env.entry ?? 'Mimeish'

export default defineConfig({
  fmt: {
    semi: false,
    singleQuote: true,
    tabWidth: 2,
    printWidth: 80,
    ignorePatterns: ['data/iana/**', 'src/data/**', 'tests/*.json'],
  },
  test: {
    include: ['tests/**/*.spec.ts'],
    coverage: {
      enabled: true,
      provider: 'v8',
      reporter: ['lcov', 'text'],
      reportsDirectory: './coverage',
      include: ['src/**/*.ts'],
      thresholds: {
        statements: 100,
        branches: 100,
        functions: 100,
        lines: 100,
      },
    },
  },
  build: {
    emptyOutDir: false,
    // The browsers that 0.0.5 was built for
    target: ['es2020', 'chrome87', 'edge88', 'firefox78', 'safari14'],
    rolldownOptions: {
      output: { minify: true },
    },
    lib: {
      entry: { [entry]: `./src/${entry}.ts` },
      formats: ['es'],
      fileName: (_format, name) => `${name.toLowerCase()}.js`,
    },
  },
})
