# Contributing to SuperAgent 🤖

Thank you for your interest in contributing to SuperAgent! We welcome contributions from developers of all experience levels.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [How to Contribute](#how-to-contribute)
- [Style Guidelines](#style-guidelines)
- [Commit Guidelines](#commit-guidelines)
- [Testing](#testing)
- [Documentation](#documentation)
- [Security](#security)

## 🤝 Code of Conduct

This project adheres to a code of conduct that we expect all contributors to follow:

- Be respectful and inclusive
- Use welcoming and inclusive language
- Focus on what is best for the community
- Be collaborative and constructive
- Show empathy towards other community members

## 🚀 Getting Started

### Prerequisites

- Python 3.8+
- Node.js 16+
- Git
- Docker (optional, for containerized development)

### Development Setup

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/your-username/superagent.git
   cd superagent
   ```

2. **Set up the backend**
   ```bash
   cd server
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   cp .env.example .env
   # Edit .env with your API keys
   ```

3. **Set up the frontend**
   ```bash
   cd ../ui
   npm install
   cp .env.example .env
   # Edit .env if needed
   ```

4. **Run the development servers**
   ```bash
   # Terminal 1: Backend
   cd server
   python browser_use_server.py

   # Terminal 2: Letta agents (if using memory mode)
   cd server
   python letta_agents_server.py

   # Terminal 3: Frontend
   cd ui
   npm run dev
   ```

5. **Verify setup**
   - Frontend: http://localhost:5173
   - Backend API docs: http://localhost:8001/docs
   - Letta API docs: http://localhost:5001/docs

## 🔧 How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in [Issues](https://github.com/your-username/superagent/issues)
2. If not, create a new issue with:
   - Clear, descriptive title
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (OS, Python/Node versions)
   - Screenshots if applicable

### Suggesting Features

1. Check existing [Issues](https://github.com/your-username/superagent/issues) for similar suggestions
2. Create a new issue with:
   - Clear description of the feature
   - Use cases and benefits
   - Possible implementation approach
   - Any relevant mockups or examples

### Submitting Code Changes

1. **Create a new branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b bugfix/issue-description
   ```

2. **Make your changes**
   - Follow the style guidelines below
   - Add tests for new functionality
   - Update documentation if needed

3. **Test your changes**
   ```bash
   # Backend tests
   cd server
   python test_new_functionality.py

   # Frontend tests
   cd ui
   npm test
   npm run lint
   npm run typecheck
   ```

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add new agent coordination logic"
   ```

5. **Push and create a Pull Request**
   ```bash
   git push origin feature/your-feature-name
   ```

   Create a PR with:
   - Clear title and description
   - Reference any related issues
   - Screenshots/GIFs for UI changes
   - List of changes made

## 🎨 Style Guidelines

### Python (Backend)

- Follow [PEP 8](https://pep8.org/)
- Use type hints for function parameters and return values
- Use docstrings for functions and classes
- Maximum line length: 88 characters
- Use `black` for code formatting:
  ```bash
  pip install black
  black --line-length 88 .
  ```

**Example:**
```python
from typing import List, Dict, Optional
import asyncio

async def process_subtasks(
    subtasks: List[Dict[str, str]], 
    use_memory: bool = False
) -> Dict[str, str]:
    """
    Process a list of subtasks using appropriate agents.
    
    Args:
        subtasks: List of subtask dictionaries with 'task' and 'session_id'
        use_memory: Whether to use memory-enabled agents
        
    Returns:
        Dictionary containing processed results
    """
    # Implementation here
    pass
```

### TypeScript/JavaScript (Frontend)

- Use TypeScript for all new files
- Follow [Prettier](https://prettier.io/) configuration
- Use functional components with hooks
- Use meaningful variable and function names
- Maximum line length: 100 characters

**Example:**
```typescript
import React, { useState, useEffect } from 'react';

interface TaskResult {
  id: string;
  result: string;
  status: 'pending' | 'completed' | 'error';
}

const TaskManager: React.FC = () => {
  const [tasks, setTasks] = useState<TaskResult[]>([]);
  
  const processTasks = async (taskDescription: string): Promise<void> => {
    // Implementation here
  };

  return (
    <div className="task-manager">
      {/* JSX here */}
    </div>
  );
};

export default TaskManager;
```

### CSS/Styling

- Use Tailwind CSS classes for styling
- Follow mobile-first responsive design
- Use semantic HTML elements
- Ensure accessibility (ARIA labels, keyboard navigation)

## 📝 Commit Guidelines

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

### Format
```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, missing semicolons, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples
```
feat(agents): add memory-enabled task processing
fix(ui): resolve session iframe loading issue
docs: update API documentation for browser endpoints
refactor(server): extract task splitting logic into separate module
```

## 🧪 Testing

### Backend Testing

Run the test suite:
```bash
cd server
python test_new_functionality.py
```

Write tests for:
- API endpoints
- Agent coordination logic
- Task splitting functionality
- Error handling

### Frontend Testing

```bash
cd ui
npm test          # Run tests
npm run test:watch # Run tests in watch mode
npm run coverage   # Generate coverage report
```

Write tests for:
- Component rendering
- User interactions
- API integration
- State management

### Integration Testing

Test the full system:
1. Start all services
2. Test complete workflows
3. Verify error handling
4. Test with different configurations

## 📚 Documentation

### Code Documentation

- Use clear, descriptive variable and function names
- Add docstrings to Python functions and classes
- Use JSDoc comments for TypeScript functions
- Comment complex logic and algorithms

### API Documentation

- Update OpenAPI/Swagger documentation for API changes
- Include examples for request/response bodies
- Document error responses and status codes

### README Updates

Update relevant README files when:
- Adding new features
- Changing configuration
- Updating installation steps
- Modifying API endpoints

## 🔒 Security

### Security Guidelines

- Never commit API keys, passwords, or sensitive data
- Use environment variables for configuration
- Validate all user inputs
- Use HTTPS in production
- Follow OWASP security practices

### Reporting Security Issues

⚠️ **Do NOT create public issues for security vulnerabilities**

Instead:
1. Email security concerns privately
2. Provide detailed description of the vulnerability
3. Include steps to reproduce if possible
4. Allow time for fixes before public disclosure

## 🏷️ Release Process

### Version Numbering

We use [Semantic Versioning](https://semver.org/):
- MAJOR: Breaking changes
- MINOR: New features (backward compatible)
- PATCH: Bug fixes (backward compatible)

### Release Checklist

- [ ] All tests pass
- [ ] Documentation updated
- [ ] CHANGELOG.md updated
- [ ] Version numbers bumped
- [ ] Docker images built and tested
- [ ] Security review completed

## 🤔 Questions?

- Check existing [Issues](https://github.com/your-username/superagent/issues) and [Discussions](https://github.com/your-username/superagent/discussions)
- Review the [README.md](README.md) and component-specific documentation
- Join our community discussions

## 🙏 Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes for significant contributions
- Project documentation

Thank you for contributing to SuperAgent! 🚀