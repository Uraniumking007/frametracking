# AGENTS.md: AI Agent Instructions

This document provides guidelines for AI agents interacting with the `frametracking` repository.

## 1. Core Technologies

- **Framework**: [TanStack Start](https://tanstack.com/start/latest) (React)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Routing**: [TanStack Router](https://tanstack.com/router/latest) (file-based)
- **State Management**: [TanStack Store](https://tanstack.com/store/latest)
- **Data Fetching**: [TanStack Query](https://tanstack.com/query/latest)

## 2. Build, Test, and Lint Commands

Use `bun` for all package management and script execution.

- **Install dependencies**:
  ```bash
  bun install
  ```

- **Run development server**:
  ```bash
  bun run dev
  ```

- **Run tests**:
  ```bash
  bun run test
  ```

- **Run a single test file**:
  ```bash
  bun run test <path/to/your/test/file.test.ts>
  ```

- **Build for production**:
  ```bash
  bun run build
  ```

## 3. Code Style and Conventions

### Formatting

This project uses Prettier for code formatting. Ensure your editor is configured to format on save. Key style points:
- **Indentation**: 2 spaces
- **Quotes**: Double quotes (`"`) for JSX/TSX, single quotes (`'`) for all other JavaScript/TypeScript.
- **Semicolons**: Optional, but be consistent.

### Naming Conventions

- **Components**: PascalCase (e.g., `MyComponent`).
- **Files**: kebab-case (e.g., `my-component.tsx`).
- **Variables/Functions**: camelCase (e.g., `myFunction`).
- **Types/Interfaces**: PascalCase (e.g., `MyType`).

### Imports

- **Order**:
  1. External libraries (e.g., `react`).
  2. Internal absolute paths (e.g., `~/components/ui/button`).
  3. Relative paths (e.g., `./styles.css`).
- **Path Aliases**: Use `@/*` for imports from the `src` directory (e.g., `import { cn } from '@/lib/utils'`).

### TypeScript

- **Strict Mode**: The `tsconfig.json` has `strict: true`. Avoid `any` and provide explicit types where possible.
- **Type Inference**: Prefer type inference for simple types, but be explicit for complex objects and function signatures.
- **Utility Types**: Use TypeScript's built-in utility types (e.g., `Partial`, `Omit`) to keep code DRY.

### Error Handling

- **TanStack Query**: Use the `isError` and `error` properties from `useQuery` to handle data fetching errors.
- **General**: Use `try...catch` blocks for asynchronous operations that might fail.

## 4. Routing

- **File-based routing**: Routes are automatically generated from files in the `src/routes` directory.
- **Layouts**: The root layout is `src/routes/__root.tsx`.
- **Links**: Use the `<Link>` component from `@tanstack/react-router` for client-side navigation.

## 5. UI and Components

- **shadcn/ui**: Use `pnpx shadcn-ui@latest add <component-name>` to add new components.
- **Styling**: Use Tailwind CSS utility classes for styling. The `tailwind.config.ts` file contains the theme configuration.
- **`cn` utility**: Use the `cn` utility from `~/lib/utils` to conditionally apply classes.

## 6. Cursor and Copilot Rules

- **.cursorrules**: When adding new `shadcn/ui` components, use the command: `pnpx shadcn@latest add <component-name>`.
- **.github/copilot-instructions.md**: No specific instructions found.

This document is a living guide. Please update it as conventions evolve.
