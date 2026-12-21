# DEWIX UI

Monorepo architecture for the DEWIX UI ecosystem.

## Packages

- `@dewix/theme` (`packages/theme`): Platform-independent theme definitions, scales, and utilities (zero React, DOM, or CSS dependencies).
- `@dewix/react` (`packages/ui`): React Web component library built on `@dewix/theme`, `dewixjs@^0.2.0`, and `react-dewix@^0.2.0`.

## Apps & Tooling

- `apps/playground`: Interactive React playground for workspace packages.
- `tooling/`: Shared TypeScript, linting, and build configuration.
