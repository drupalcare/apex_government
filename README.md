# APEX Government

Government / public-sector sub-theme for [APEX](https://www.drupal.org/project/apex). Document-portal homepage with task-finder hero and three landing layouts (citizen-service detail, announcement, FAQ). Targets federal, state, and local agencies, public service portals, and quasi-governmental orgs.

## Overview

apex_government is the catalog's USWDS-aligned sub-theme. Per the [APEX Sub-Theme Catalog](../../docs/planning/APEX-SUBTHEME-CATALOG.md):

- **Audience**: federal / state / local government, public service portals, quasi-governmental orgs (utilities, transit)
- **Visual identity**: Public Sans (single family for both display + body — readability over personality), trust-blue + neutral grays, red reserved for alert / emergency states
- **Homepage archetype**: Document portal with task-finder hero
- **Landing layouts**: citizen-service detail (gov.uk service-page pattern), announcement (notices / press releases), FAQ (Schema.org `FAQPage`)
- **Content emphasis**: page (statutes, regulations), service (citizen services), announcement (notices), faq, resource (forms, reports)

## Audience

Sites where buyer trust derives from restraint. Drupal already powers whitehouse.gov, NASA, GSA, USDA, and hundreds of state/local agencies — government is **Drupal's largest enterprise vertical**. The 18F service-design playbook, USDS playbook, and gov.uk service manual converge on task-finder, plain language, and accessibility as the defining characteristics; this sub-theme bakes the playbook in.

## Visual identity

| Aspect | Choice |
|---|---|
| Typography | Public Sans (Source Sans 3 / system fallback) — single family for display + body |
| Type scale | Compact for scannability; H1 clamp(1.875rem, 2.5vw + 1rem, 2.75rem); body 16px / 1.55 line-height |
| Palette | USWDS blue 60v `#005ea2` primary + USWDS gray 60 `#565c65` secondary + USWDS red `#e52207` alert accent (overridable via `apex_schemes` for agency-specific brands) |
| Density | Information-dense; clear hierarchy; scannable |
| Reading measure | 65ch (gov.uk service manual: "Body text should be in a column no wider than around 75 characters") |
| Layout direction | LTR + RTL via logical properties |
| Accessibility | Section 508 + WCAG 2.1 AA baseline; AAA where possible (WCAG 3.0 readiness); 3px elevated focus rings for SC 2.4.11 compliance |

## Layouts

### Homepage — Document portal with task-finder hero

Region map per the catalog:

```
[apex_top_bar — official notice strip ("an official site of...")]
[apex_header — logo + agency name + utility nav]
[apex_main_navigation — services / about / contact / accessibility]
[apex_hero — task-finder ("What do you need to do today?")]
[apex_content_pre — top services (apex-government-service-card grid)]
[apex_content — recent announcements + apex-government-status-strip + alerts]
[apex_content_post — open data / research / publications]
[apex_footer — comprehensive site map + Section 508 statement + Privacy Act + FOIA]
```

### Landing layouts

| Archetype | Drupal template | Content type |
|---|---|---|
| Citizen-service detail | `node--apex-service--full.html.twig` | apex_service |
| Announcement | `node--apex-announcement--full.html.twig` | apex_announcement |
| FAQ | `node--apex-faq--full.html.twig` | apex_faq |

Citizen-service template follows the gov.uk service-page pattern: what is it / who qualifies / how to apply / forms / contact / status.

## SDC components

Per the catalog spec — 5 components ship with apex_government:

- `apex-government-task-finder` — citizen-task-first hero (search + popular tasks); replaces the conventional marketing hero per gov.uk / 18F / USDS service-design conventions
- `apex-government-service-card` — plain-language service summary with audience tag, time estimate, sign-in indicator, apply CTA
- `apex-government-alert-banner` — USWDS site-alert pattern with severity-coded accent bar (emergency / warning / info / success); emergency variant uses `role="alert"` + `aria-live="assertive"`
- `apex-government-status-strip` — service-availability indicator list (operational / degraded / outage / maintenance) inspired by status.gov + statuspage.io patterns
- `apex-government-document-list` — Section 508-compliant download list with format chip, file size, last-updated date, accessible-alternate-format link

Components live in `components/<name>/` per the [sub-theme contract](../../docs/architecture/sub-theme-contract.md#sdc-components-contract).

## Demo content

apex_government's demo content pack (`content/`) imports ~50 nodes via `drush apex:import-demo apex_government`:

| Content type | Count |
|---|---|
| apex_service (citizen services) | 12 |
| apex_announcement (notices, press releases) | 15 |
| apex_faq | 10 |
| apex_page (about, contact, accessibility, etc.) | 8 |
| apex_resource (forms, reports) | 5 |

## Installation

```bash
composer require drupal/apex_government
drush theme:enable apex_government
drush config:set system.theme default apex_government
drush cr
```

The sub-theme **automatically enables every APEX module** the parent theme depends on.

To install the demo content pack:

```bash
drush apex:import-demo apex_government   # Drush command shipped by W5 Phase A scaffolding
```

## Customization

Per the [APEX cascade-layer contract](../../docs/architecture/css-cascade-layers.md):

- **Plain CSS** in this sub-theme beats every `@layer apex.*` rule. Brand assertions (Public Sans family, USWDS palette anchors, focus-ring discipline) go here.
- **Layered CSS** (`@layer apex.base`, `@layer apex.components`, etc.) opts into a default that admin Live Editor / modules can override.

Agency-specific brand colors override the USWDS-aligned defaults via apex_schemes — the engine derives the full per-region palette from primary/secondary/accent anchors.

## Dependencies

- Drupal core `^11.1`
- `apex_theme` (parent theme — auto-pulls every APEX module the parent depends on)

## Screenshots

_Pending Phase 5 docs polish per [W2 v1-readiness](../../docs/planning/workstreams/2-apex-v1-readiness.md)._

## Changelog

See [CHANGELOG.md](./CHANGELOG.md).

## Troubleshooting

_Pending Phase 5 docs polish. For now, see [APEX-KNOWLEDGE-BASE.md](../../docs/APEX-KNOWLEDGE-BASE.md) and the [APEX briefing](../../docs/APEX-BRIEFING.md)._

## License

GPL-2.0-or-later. Part of the [APEX](https://www.drupal.org/project/apex) design system. Sub-themes are FREE per the [APEX commercial structure](../../docs/planning/workstreams/INDEX.md#commercial-structure-locked-expanded-2026-04-26).
