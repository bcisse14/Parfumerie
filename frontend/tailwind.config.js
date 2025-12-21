// Keep this file for ESM toolchains, but source-of-truth lives in `tailwind.config.cjs`
// so Docker/Node CJS loaders reliably pick up custom tokens like `paper` and `ink`.
import config from './tailwind.config.cjs'

export default config

