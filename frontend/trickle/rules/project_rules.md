# Project Rules

## Design System
- **Primary Color**: Indigo-600 (#4f46e5)
- **Dark Mode**: Support `dark` class on html tag.
    - Backgrounds: `bg-slate-900` for app, `bg-slate-800` for cards.
    - Text: `text-slate-100` for headings, `text-slate-400` for body.
- **Typography**: Sans-serif (Inter/System UI)
- **Border Radius**: Rounded-lg (0.5rem) or Rounded-xl (0.75rem)

## Components
- Use `lucide` icons with `icon-{name}` class.
- All interactive elements must have hover states.
- Dashboards must be responsive with sidebar navigation on desktop and hamburger menu on mobile.
- Use `ThemeToggle` component in Navbars.

## Navigation
- `index.html`: Landing Page
- `login.html`: Authentication Portal
- `student-dashboard.html`: Student Area
- `faculty-dashboard.html`: Faculty Area