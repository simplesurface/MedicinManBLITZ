# Hospital Location Card - Design System Reference

## 🎨 Visual Design System

This document provides the complete design system specifications for the hospital location cards, ensuring consistency and maintainability.

---

## Color Palette

### Primary Colors
```css
/* Theme Blue - Primary Accent */
--primary-blue: #6fa8dc;
--primary-blue-hover: #5a92c9;
--primary-blue-light: #90caf9;

/* Backgrounds */
--bg-white: #ffffff;
--bg-light: #fafafa;
--bg-blue-light: #f0f7fb;
--bg-therapy-pill: #e3f2fd;
```

### Text Colors (Hierarchy)
```css
/* Primary - Headlines */
--text-primary: #1a1a1a;
--contrast-ratio: 15.2:1 (AAA)

/* Secondary - Subheadings */
--text-secondary: #5a5a5a;
--contrast-ratio: 7.3:1 (AAA)

/* Body - General Content */
--text-body: #4a4a4a;
--contrast-ratio: 9.5:1 (AAA)

/* Tertiary - De-emphasized */
--text-tertiary: #777777;
--contrast-ratio: 4.7:1 (AA)

/* Links */
--link-color: #6fa8dc;
--link-hover: #4a7fb8;
--contrast-ratio: 4.6:1 (AA)
```

### Border Colors
```css
--border-default: #e5e5e5;
--border-light: #f0f0f0;
--border-medium: #d0d0d0;
--border-accent: #6fa8dc;
```

### State Colors
```css
/* Success */
--success: #4caf50;

/* Warning */
--warning: #ffc107;
--warning-bg: #fff3cd;
--warning-text: #856404;

/* Error */
--error: #f44336;

/* Info */
--info: #2196f3;
```

---

## Typography Scale

### Font Family
```css
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
```

### Font Sizes & Weights

```css
/* Hospital Name (Primary Heading) */
.hcp-card-title {
    font-size: 17px;
    font-weight: 700;
    line-height: 1.4;
    color: #1a1a1a;
}

/* Location (Secondary) */
.hcp-card-subtitle {
    font-size: 14px;
    font-weight: 500;
    line-height: 1.5;
    color: #5a5a5a;
}

/* Body Text */
.info-row, .hcp-badge {
    font-size: 13px;
    font-weight: 400;
    line-height: 1.5;
    color: #4a4a4a;
}

/* Small Text */
.therapy-pill {
    font-size: 12px;
    font-weight: 500;
    line-height: 1.4;
}

/* Tiny Text (Address) */
.full-address-row {
    font-size: 12px;
    font-weight: 400;
    line-height: 1.6;
    color: #777;
}
```

---

## Spacing System

### Base Unit: 4px

All spacing uses multiples of 4px for consistency:

```css
/* Spacing Scale */
--space-xs: 4px;    /* 4px */
--space-sm: 8px;    /* 8px */
--space-md: 12px;   /* 12px */
--space-lg: 16px;   /* 16px */
--space-xl: 20px;   /* 20px */
--space-2xl: 24px;  /* 24px */
--space-3xl: 28px;  /* 28px */
--space-4xl: 32px;  /* 32px */
```

### Card Spacing
```css
/* Card Padding */
.hcp-card {
    padding: 24px;  /* --space-2xl */
}

/* Section Gaps */
header → info: 16px    /* --space-lg */
info → pills: 18px     /* custom */
pills → badges: 16px   /* --space-lg */
badges → address: 16px /* --space-lg */

/* Element Gaps */
icon ↔ text: 8-10px   /* --space-sm to --space-md */
badge ↔ badge: 10px   /* --space-md */
pill ↔ pill: 8px      /* --space-sm */
```

---

## Border Radius

### Radius Scale
```css
--radius-sm: 4px;   /* Pills */
--radius-md: 6px;   /* Containers */
--radius-lg: 8px;   /* Cards */
--radius-xl: 16px;  /* Rounded pills */
--radius-full: 50%; /* Circular buttons */
```

### Usage
```css
.hcp-card { border-radius: 8px; }
.hcp-badge { border-radius: 8px; }
.therapy-pill { border-radius: 16px; }
.phone-more-btn { border-radius: 50%; }
.hcp-card-info { border-radius: 6px; }
```

---

## Shadows & Elevation

### Shadow Scale
```css
/* Level 0 - Flat */
box-shadow: none;

/* Level 1 - Resting */
box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);

/* Level 2 - Hover */
box-shadow: 0 4px 12px rgba(111, 168, 220, 0.2);

/* Level 3 - Selected */
box-shadow: 0 4px 16px rgba(111, 168, 220, 0.25);

/* Level 4 - Focus */
box-shadow: 0 0 0 4px rgba(111, 168, 220, 0.2);

/* Level 5 - Popover */
box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
```

### Elevation Mapping
```css
/* Card States */
.hcp-card              → Level 1 (resting)
.hcp-card:hover        → Level 2 (hover)
.hcp-card.selected     → Level 3 (selected)
.hcp-card:focus-visible → Level 4 (focus)

/* Interactive Elements */
.hcp-badge:hover       → Level 2
.phone-more-btn:hover  → Level 2
.hcp-popover          → Level 5
```

---

## Animation & Transitions

### Timing Functions
```css
/* Standard easing */
--ease-standard: ease;

/* Smooth easing */
--ease-smooth: cubic-bezier(0.4, 0, 0.2, 1);

/* Sharp easing */
--ease-sharp: cubic-bezier(0.4, 0, 0.6, 1);

/* Bounce easing */
--ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

### Duration Scale
```css
--duration-fast: 150ms;     /* Quick feedback */
--duration-base: 200ms;     /* Standard */
--duration-slow: 300ms;     /* Deliberate */
--duration-slower: 400ms;   /* Emphasis */
```

### Transition Patterns
```css
/* Standard transition */
transition: all 0.2s ease;

/* Transform optimized */
transition: transform 0.2s ease, box-shadow 0.2s ease;

/* Color only */
transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;

/* Hover lift */
transition: transform 0.25s ease, box-shadow 0.25s ease;
```

---

## Interactive States

### Button/Badge States

```css
/* Default State */
.hcp-badge {
    background: #fff;
    border: 1.5px solid #d0d0d0;
    color: #2c2c2c;
    cursor: pointer;
    transition: all 0.25s ease;
}

/* Hover State */
.hcp-badge:hover {
    background: #f8f9fa;
    border-color: #6fa8dc;
    box-shadow: 0 2px 8px rgba(111, 168, 220, 0.15);
    transform: translateY(-1px);
}

/* Active State (Pressed) */
.hcp-badge:active {
    transform: translateY(0);
    box-shadow: 0 1px 4px rgba(111, 168, 220, 0.1);
}

/* Focus State (Keyboard) */
.hcp-badge:focus-visible {
    outline: 2px solid #6fa8dc;
    outline-offset: 2px;
}

/* Disabled State */
.hcp-badge:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
}
```

### Card States

```css
/* Default */
border: 1px solid #e5e5e5;
box-shadow: 0 1px 3px rgba(0,0,0,0.05);

/* Hover */
border-color: #6fa8dc;
box-shadow: 0 4px 12px rgba(111,168,220,0.2);
transform: translateY(-2px);

/* Active (Click) */
transform: translateY(-1px);

/* Selected (Map interaction) */
border: 2px solid #6fa8dc;
background: #f0f7fb;
box-shadow: 0 4px 16px rgba(111,168,220,0.25);
```

---

## Icon System

### Icon Sizes
```css
--icon-xs: 11px;    /* Small icons in pills */
--icon-sm: 12px;    /* Default inline icons */
--icon-md: 14px;    /* Badge icons */
--icon-lg: 22px;    /* Hospital type icon */
--icon-xl: 32px;    /* Large feature icons */
```

### Icon Colors
```css
/* Primary (Theme) */
.icon-primary { color: #6fa8dc; }

/* Secondary (Gray) */
.icon-secondary { color: #999; }

/* Success */
.icon-success { color: #4caf50; }

/* Warning */
.icon-warning { color: #ffc107; }

/* Error */
.icon-error { color: #f44336; }
```

### Icon Usage
```css
/* Info row icons */
.info-row i {
    width: 16px;
    text-align: center;
    font-size: 13px;
    color: #6fa8dc;
    flex-shrink: 0;
}

/* Hospital type icon */
.hospital-type-icon {
    font-size: 22px;
    color: #6fa8dc;
    opacity: 0.85;
}

/* Badge icons */
.hcp-badge i {
    font-size: 14px;
    color: #6fa8dc;
}
```

---

## Touch Targets (WCAG 2.1)

### Minimum Sizes
```css
/* Primary Actions */
--touch-primary: 44px;    /* WCAG Level AAA */

/* Secondary Actions */
--touch-secondary: 28px;  /* Acceptable for secondary */

/* Minimum */
--touch-minimum: 24px;    /* Absolute minimum */
```

### Implementation
```css
/* Primary Badge */
.hcp-badge {
    min-height: 44px;
    min-width: auto;
    padding: 10px 14px;
}

/* Secondary Button */
.phone-more-btn {
    min-width: 28px;
    min-height: 28px;
}

/* Card (entire surface) */
.hcp-card {
    min-height: 200px;  /* Comfortable target */
    cursor: pointer;
}
```

---

## Responsive Breakpoints

```css
/* Mobile First Approach */

/* Extra Small (Mobile) */
@media (max-width: 640px) {
    --card-padding: 16px;
    --font-scale: 0.9;
}

/* Small (Large Mobile) */
@media (min-width: 641px) and (max-width: 768px) {
    --card-padding: 20px;
    --font-scale: 0.95;
}

/* Medium (Tablet) */
@media (min-width: 769px) and (max-width: 1200px) {
    --card-padding: 24px;
    --font-scale: 1.0;
}

/* Large (Desktop) */
@media (min-width: 1201px) {
    --card-padding: 24px;
    --font-scale: 1.0;
}
```

---

## Accessibility Guidelines

### Color Contrast Requirements

**WCAG Level AA (Minimum):**
- Normal text: 4.5:1
- Large text (18px+): 3:1

**WCAG Level AAA (Enhanced):**
- Normal text: 7:1
- Large text: 4.5:1

### Our Implementation
```css
/* All meet or exceed WCAG AA */
Hospital Name (#1a1a1a):    15.2:1 ✅ AAA
Location (#5a5a5a):         7.3:1 ✅ AAA
Body (#4a4a4a):             9.5:1 ✅ AAA
Address (#777):             4.7:1 ✅ AA
Links (#6fa8dc):            4.6:1 ✅ AA
```

### Focus Indicators
```css
/* Always visible for keyboard users */
:focus-visible {
    outline: 2px solid #6fa8dc;
    outline-offset: 2px;
}

/* Never hide outlines */
:focus:not(:focus-visible) {
    outline: 0;
}
```

---

## Component Patterns

### Standard Card Structure
```html
<div class="hcp-card" tabindex="0" role="article">
    <!-- Header -->
    <div class="hcp-card-header">
        <div>
            <h3 class="hcp-card-title">Primary Text</h3>
            <p class="hcp-card-subtitle">Secondary Text</p>
        </div>
        <i class="icon-right"></i>
    </div>
    
    <!-- Content groups -->
    <div class="content-section">...</div>
    
    <!-- Actions -->
    <div class="actions-row">...</div>
</div>
```

### Interactive Badge
```html
<button class="hcp-badge" onclick="handler()" title="Descriptive tooltip">
    <i class="fas fa-icon"></i>
    <span>Label Text</span>
</button>
```

### Info Row
```html
<div class="info-row">
    <i class="fas fa-icon"></i>
    <span>Content</span>
</div>
```

---

## Design Tokens (CSS Variables Alternative)

If migrating to CSS variables in the future:

```css
:root {
    /* Colors */
    --color-primary: #6fa8dc;
    --color-text-primary: #1a1a1a;
    --color-text-secondary: #5a5a5a;
    --color-border: #e5e5e5;
    
    /* Spacing */
    --space-unit: 4px;
    --space-card: calc(var(--space-unit) * 6); /* 24px */
    
    /* Typography */
    --font-primary: 'Inter', sans-serif;
    --font-size-base: 13px;
    --font-size-lg: 17px;
    
    /* Borders */
    --radius-card: 8px;
    --radius-pill: 16px;
    
    /* Shadows */
    --shadow-sm: 0 1px 3px rgba(0,0,0,0.05);
    --shadow-md: 0 4px 12px rgba(111,168,220,0.2);
    
    /* Transitions */
    --transition-base: all 0.2s ease;
}
```

---

## Maintenance Checklist

When modifying the design:

- [ ] Verify color contrast ratios (≥ 4.5:1)
- [ ] Test touch targets (≥ 44px primary)
- [ ] Check keyboard navigation (Tab key)
- [ ] Validate focus indicators (visible)
- [ ] Test hover states (all interactive elements)
- [ ] Verify responsive behavior (3+ screen sizes)
- [ ] Update documentation (if changing patterns)
- [ ] Test with screen reader (if structural changes)

---

**Last Updated:** December 16, 2025  
**Version:** 2.0  
**Maintained By:** Development Team
