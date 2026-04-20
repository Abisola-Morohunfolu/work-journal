import { defineConfig, mergeConfig } from "vitest/config";

import baseConfig from "../../packages/config/vitest/base";

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      name: "@work-journal/api-client"
    }
  })
);
