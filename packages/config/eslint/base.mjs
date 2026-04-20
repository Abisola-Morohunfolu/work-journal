import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

const defaultIgnores = [
  "node_modules/**",
  "dist/**",
  "build/**",
  "coverage/**",
  ".turbo/**",
  "eslint.config.mjs",
  "vitest.config.ts"
];

export function createConfig(options = {}) {
  const { ignores = [] } = options;

  return defineConfig(
    {
      ignores: [...defaultIgnores, ...ignores]
    },
    js.configs.recommended,
    {
      files: ["**/*.{ts,tsx,mts,cts}"],
      extends: [tseslint.configs.recommended, tseslint.configs.recommendedTypeChecked],
      languageOptions: {
        parserOptions: {
          projectService: true
        }
      },
      rules: {
        "no-undef": "off",
        "@typescript-eslint/no-unused-vars": [
          "error",
          {
            argsIgnorePattern: "^_",
            varsIgnorePattern: "^_",
            caughtErrorsIgnorePattern: "^_"
          }
        ]
      }
    }
  );
}

export default createConfig;
