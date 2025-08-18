# Contributing to Viberdy UI

We love your input! We want to make contributing to Viberdy UI as easy and transparent as possible, whether it's:

- Reporting a bug
- Discussing the current state of the code
- Submitting a fix
- Proposing new features
- Becoming a maintainer

## Development Process

We use GitHub to host code, to track issues and feature requests, as well as accept pull requests.

## Pull Requests

Pull requests are the best way to propose changes to the codebase. We actively welcome your pull requests:

1. Fork the repo and create your branch from `main`.
2. If you've added code that should be tested, add tests.
3. If you've changed APIs, update the documentation.
4. Ensure the test suite passes.
5. Make sure your code lints.
6. Issue that pull request!

## Development Setup

1. **Fork and Clone**
   ```bash
   git clone https://github.com/your-username/viberdy-ui.git
   cd viberdy-ui
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

## Code Style

We use several tools to maintain code quality:

- **ESLint**: For code linting
- **TypeScript**: For type safety
- **Prettier**: For code formatting (if configured)

### Running Code Quality Checks

```bash
# Type checking
npm run typecheck

# Linting
npm run lint

# Build check
npm run build
```

## Commit Messages

We follow conventional commit format:

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Build process or auxiliary tool changes

Example:
```
feat: add dark mode toggle to settings panel
fix: resolve iframe overlay issue in session display
docs: update API documentation for new endpoints
```

## Issue Guidelines

### Bug Reports

Great bug reports tend to have:

- A quick summary and/or background
- Steps to reproduce
  - Be specific!
  - Give sample code if you can
- What you expected would happen
- What actually happens
- Notes (possibly including why you think this might be happening, or stuff you tried that didn't work)

### Feature Requests

We track feature requests as GitHub issues. When creating a feature request:

- Use a clear and descriptive title
- Provide a detailed description of the proposed feature
- Explain why this feature would be useful
- Consider including mockups or examples if applicable

## Code Review Process

1. All submissions require review before being merged
2. We may ask for changes to be made before a PR can be merged
3. We'll do our best to respond to PRs in a timely manner

## Component Guidelines

### Creating New Components

- Use TypeScript for all components
- Follow the existing file structure in `src/components/`
- Include proper props interfaces
- Use Tailwind CSS for styling
- Add JSDoc comments for complex functions

### Example Component Structure

```typescript
interface ComponentProps {
  title: string;
  onAction?: () => void;
  className?: string;
}

export const Component: React.FC<ComponentProps> = ({ 
  title, 
  onAction, 
  className 
}) => {
  return (
    <div className={cn("base-classes", className)}>
      <h2>{title}</h2>
      {onAction && (
        <button onClick={onAction}>Action</button>
      )}
    </div>
  );
};
```

## Testing

- Write tests for new functionality
- Ensure existing tests pass
- Test across different browsers when possible

## Documentation

- Update README.md if you change functionality
- Add JSDoc comments for complex functions
- Update API documentation for backend changes

## Community

- Be respectful and inclusive
- Help others when you can
- Follow our Code of Conduct (coming soon)

## Questions?

Don't hesitate to ask questions by creating an issue or reaching out to the maintainers.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Viberdy UI! 🚀