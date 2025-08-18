# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-08-15

### Added
- Initial release of Viberdy UI
- Multi-browser session management with real-time iframe monitoring
- Task distribution across multiple browser sessions
- Modern React + TypeScript + Tailwind CSS interface
- Configurable parameters (memory, device type, session control)
- Real-time session monitoring with individual subtask display
- Beautiful markdown response formatting
- Error handling with user-friendly modals
- Responsive design with smooth animations
- Session labels positioned above iframes for better visibility

### Features
- **PromptInputBox**: Main interface for task input with parameter controls
- **SessionIframes**: Real-time browser session display with subtask information
- **ResponseDisplay**: Formatted markdown results with scrollable content
- **ErrorModal**: Professional error handling and user feedback
- **Multi-format API support**: Handles session arrays with subtask distribution

### Technical
- Built with React 18, TypeScript, and Vite
- Tailwind CSS for styling with Framer Motion animations
- Portal-based modal rendering for proper z-index handling
- Markdown formatter with syntax highlighting
- Environment-based configuration support

### API Integration
- `/start-browser` endpoint for session initialization
- `/start-task` endpoint for task execution across sessions
- Support for session-subtask mapping format
- Automatic iframe modal closure on result display

## [Unreleased]

### Planned
- Component splitting and architecture improvements
- Enhanced error handling and retry mechanisms
- Performance optimizations
- Additional configuration options
- Improved accessibility features

---

### Legend
- **Added** - New features
- **Changed** - Changes in existing functionality
- **Deprecated** - Soon-to-be removed features
- **Removed** - Removed features
- **Fixed** - Bug fixes
- **Security** - Security improvements