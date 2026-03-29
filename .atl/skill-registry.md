# Skill Registry

## Project: app-frontend-conenma

Generated: 2026-03-29

---

## User-Level Skills

Located in: `~/.config/opencode/skills/`

| Skill | Description | Trigger |
|-------|-------------|---------|
| `branch-pr` | PR creation workflow for Agent Teams Lite following issue-first enforcement | Creating pull requests |
| `go-testing` | Go testing patterns for Gentleman.Dots, Bubbletea TUI testing | Go tests, teatest |
| `issue-creation` | Issue creation workflow for Agent Teams Lite | Creating GitHub issues |
| `judgment-day` | Parallel adversarial review protocol | "judgment day", "dual review" |
| `sdd-apply` | Implement tasks from change, write actual code | Implementing SDD tasks |
| `sdd-archive` | Sync delta specs to main, archive completed change | Archiving SDD changes |
| `sdd-design` | Technical design document with architecture | Creating technical design |
| `sdd-explore` | Explore and investigate ideas | Exploring features |
| `sdd-init` | Initialize SDD context, detect stack | "sdd init", "iniciar sdd" |
| `sdd-propose` | Create change proposal | Creating proposals |
| `sdd-spec` | Write specifications with requirements | Writing specs |
| `sdd-tasks` | Break down change into tasks | Task breakdown |
| `sdd-verify` | Validate implementation matches specs | Verifying implementation |
| `skill-creator` | Create new AI agent skills | Creating new skills |
| `skill-registry` | Scan and registry skills | "update skills", "skill registry" |

---

## Project Conventions

### Architecture
- **Framework**: Angular 18.2 with Standalone Components
- **State Management**: Angular Signals / Services
- **Testing**: Jest 30 + jest-preset-angular + @testing-library/angular
- **Styling**: Tailwind CSS 3
- **PDF Generation**: jsPDF + jspdf-autotable
- **Storage**: LocalStorage

### Folder Structure
```
src/app/
├── core/
│   ├── models/          # TypeScript interfaces
│   ├── services/        # Angular services (AuthService, etc.)
│   ├── utils/           # Utility functions (crypto.utils.ts)
│   └── guards/          # Route guards
├── features/
│   ├── auth/            # Login, authentication
│   ├── dashboard/      # Dashboard component
│   ├── clientes/       # Client management
│   ├── productos/      # Product management
│   ├── ordenes/        # Order management
│   └── cuentas-cobrar/ # Accounts receivable
├── shared/
│   └── components/     # Reusable components
└── layouts/            # Layout components
```

### Path Aliases
```json
{
  "@app/*": "src/app/*",
  "@core/*": "src/app/core/*",
  "@shared/*": "src/app/shared/*",
  "@features/*": "src/app/features/*",
  "@env/*": "src/environments/*"
}
```

### Testing Patterns
- Test files: `*.spec.ts` co-located with source
- Services: > 80% coverage
- Components: > 70% coverage
- Utils: 100% coverage

### Commands
```bash
# Development
npm start       # or: ng serve
npm run watch   # Dev mode with watch

# Testing
npm test        # Run Jest tests
npm run test:watch   # Watch mode
npm run test:coverage # Coverage report

# Build
npm run build   # Production build
```

### Key Files
- `PRD.md`: Product Requirements Document (source of truth for features)
- `angular.json`: Angular CLI configuration
- `jest.config.js`: Jest configuration with path aliases
- `tailwind.config.js`: Tailwind CSS configuration
- `tsconfig.json`: TypeScript configuration

---

## Notes

- This is an Angular SPA with LocalStorage persistence
- TDD methodology required (see PRD.md section 9.1)
- Follow RFC 2119 keywords in specifications
- Use Given/When/Then format for scenarios
