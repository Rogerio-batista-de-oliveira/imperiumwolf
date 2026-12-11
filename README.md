# Imperium Wolf | Multilingual Business Web Platform

React · JavaScript · Supabase · React Router · i18next · Tailwind CSS

A multilingual corporate website prototype with service presentation, portfolio pages, contact and recruitment interfaces, and a Supabase-backed lead dashboard.

## Architecture

```mermaid
flowchart LR
    B[Browser] --> R[React Router]
    R --> P[Public pages]
    R --> A[Admin dashboard]
    A --> S[Supabase Auth]
    A --> D[(Supabase database)]
    D -. proposed integration .-> E[Edge Function]
    E --> N[Discord / Resend]
```

## Current scope

- Six application routes and shared navigation.
- Portuguese, Spanish and English translations.
- Lead dashboard querying the contatos table.
- Proposed admin authentication and role checks in the portfolio branch.
- Contact and career forms are UI prototypes; they do not submit applications.
- Discord and Resend notification function source exists; deployment and triggers are unverified.

## Local setup

Use Node.js 22 and npm. The existing Create React App dependency tree uses legacy peer resolution via .npmrc; this is a compatibility workaround, not a dependency upgrade. Dependency installation, five mocked admin tests and production compilation passed in GitHub Actions. [Verified run](https://github.com/Rogerio-batista-de-oliveira/imperiumwolf/actions/runs/48885447380).

```bash
npm ci
npm start
```

Set REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY in a local environment file. Never use a service-role key in the browser. Use an isolated test project with synthetic records.

## Automated testing

Run `npm test -- --watchAll=false --runInBand` and `npm run build`. Tests mock Supabase and routing; they do not establish live database authorization.

## Security

See [security review](docs/security.md) for the proposed admin role and database RLS requirements. Frontend authorization is not sufficient to protect database records. No production policy changes have been applied.

## Resumen en castellano

Prototipo web corporativo multilingüe desarrollado con React, JavaScript y Supabase. Incluye navegación, presentación de servicios, interfaces de contacto y selección de personal, y panel de gestión de contactos. La rama de mejoras propone autenticación administrativa y documentación de seguridad.

## Roadmap

- [x] Validate build and five mocked admin tests.
- Verify Supabase RLS and Edge Function authorization.
- Implement secure contact submission and recruitment workflows.
- Validate accessibility and responsive behavior.
- Capture a verified demonstration using synthetic data.
