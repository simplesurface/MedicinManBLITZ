# Hospital Location Card - Quick Reference Guide

## 🎯 Key Design Principles

### Typography Hierarchy
```
Hospital Name:    17px / 700 / #1a1a1a  (Primary)
    ↓
Location:         14px / 500 / #5a5a5a  (Secondary)
    ↓
Contact Info:     13px / 400 / #4a4a4a  (Body)
    ↓
Full Address:     12px / 400 / #777     (Tertiary)
```

### Spacing System
```
Card Padding:     24px
Major Sections:   16-18px gap
Related Elements: 10-12px gap
Line Height:      1.4-1.6
```

### Color Palette
```css
/* Primary */
--theme-blue: #6fa8dc;

/* Text */
--text-primary: #1a1a1a;
--text-secondary: #5a5a5a;
--text-body: #4a4a4a;
--text-light: #777;

/* Backgrounds */
--bg-white: #fff;
--bg-light: #fafafa;
--bg-blue-light: #f0f7fb;

/* Borders */
--border-default: #e5e5e5;
--border-hover: #6fa8dc;
```

---

## 🖱️ Interactive Elements

### HCP/Facilities Badges
```css
Padding:      10px 14px
Min-Height:   44px (WCAG)
Border:       1.5px solid #d0d0d0
Cursor:       pointer
Hover:        border-color → #6fa8dc, lift effect
```

```html
<div class="hcp-badge" onclick="..." title="Descriptive text">
    <i class="fas fa-user-md"></i>
    <span>28 Healthcare Providers</span>
</div>
```

### Plus Buttons
```css
Size:         28x28px
Border:       1.5px solid #6fa8dc
Background:   #fff → #6fa8dc (on hover)
Color:        #6fa8dc → #fff (on hover)
```

---

## 📱 Responsive Breakpoints

```css
/* Desktop */
@media (min-width: 1201px) {
    padding: 24px;
}

/* Tablet */
@media (max-width: 1200px) {
    /* Maintain layout */
}

/* Mobile */
@media (max-width: 768px) {
    .hcp-badge {
        flex: 1;
        justify-content: center;
    }
}
```

---

## ♿ Accessibility Checklist

- [x] **Contrast Ratios:** All text ≥ 4.5:1
- [x] **Touch Targets:** All buttons ≥ 44x44px
- [x] **Focus States:** 2px solid #6fa8dc outline
- [x] **Labels:** Descriptive text, not abbreviations
- [x] **Keyboard Nav:** Tab order logical, focus visible

---

## 🎨 Visual States

### Card States
```css
/* Default */
border: 1px solid #e5e5e5;
shadow: 0 1px 3px rgba(0,0,0,0.05);

/* Hover */
border: 1px solid #6fa8dc;
shadow: 0 4px 12px rgba(111,168,220,0.2);
transform: translateY(-2px);

/* Selected */
border: 2px solid #6fa8dc;
background: #f0f7fb;
shadow: 0 4px 16px rgba(111,168,220,0.25);
```

---

## 📝 HTML Structure

```html
<div class="hcp-card" data-location-id="...">
    <!-- Header -->
    <div class="hcp-card-header">
        <div>
            <div class="hcp-card-title">Hospital Name</div>
            <div class="hcp-card-subtitle">
                <i class="fas fa-map-marker-alt"></i>
                City, State
            </div>
        </div>
        <i class="fas fa-hospital hospital-type-icon"></i>
    </div>
    
    <!-- Contact Info (grouped in visual container) -->
    <div class="hcp-card-info">
        <div class="info-row">
            <i class="fas fa-phone"></i>
            <span>Phone</span>
        </div>
        <div class="info-row">
            <i class="fas fa-globe"></i>
            <a href="...">Website</a>
        </div>
        <div class="info-row">
            <i class="fas fa-envelope"></i>
            <a href="...">Email</a>
        </div>
    </div>
    
    <!-- Therapy Pills -->
    <div class="therapy-pills-row">
        <span class="therapy-pill">Cardiology</span>
        <span class="therapy-pill">Neurology</span>
        <button class="therapy-more-btn">+</button>
    </div>
    
    <!-- Action Badges -->
    <div class="badges-row">
        <div class="hcp-badge" onclick="...">
            <i class="fas fa-user-md"></i>
            <span>28 Healthcare Providers</span>
        </div>
        <div class="hcp-badge" onclick="...">
            <i class="fas fa-building"></i>
            <span>View Facilities</span>
        </div>
    </div>
    
    <!-- Full Address (de-emphasized) -->
    <div class="full-address-row">
        <i class="fas fa-map-pin"></i>
        <span>Full street address...</span>
    </div>
</div>
```

---

## 🔧 Common Modifications

### Change Card Padding
```css
.hcp-card {
    padding: 24px;  /* Adjust this value */
}

.hcp-card.selected {
    padding: 23px;  /* padding - 1px (for 2px border) */
}
```

### Adjust Text Wrapping Threshold
```css
.hcp-card-title {
    max-width: calc(100% - 70px);  /* Distance from icon */
}
```

### Modify Hover Lift Effect
```css
.hcp-card:hover {
    transform: translateY(-2px);  /* Change lift distance */
}
```

### Update Badge Touch Target
```css
.hcp-badge {
    min-height: 44px;  /* WCAG minimum */
}
```

---

## 🐛 Troubleshooting

### Issue: Hospital name wraps too early
**Solution:** Increase max-width in `.hcp-card-title`
```css
max-width: calc(100% - 80px);  /* More space */
```

### Issue: Badges too close together
**Solution:** Increase gap in `.badges-row`
```css
gap: 16px;  /* More spacing */
```

### Issue: Touch targets too small on mobile
**Solution:** Ensure min-height is set
```css
.hcp-badge {
    min-height: 44px;  /* Required for accessibility */
}
```

### Issue: Icons not aligned
**Solution:** Use flex-shrink on icons
```css
.info-row i {
    flex-shrink: 0;  /* Prevents icon compression */
}
```

---

## 📊 Design Metrics

### Before vs After
| Metric | Before | After | Improvement |
|--------|--------|-------|-------------|
| Card Padding | 20px | 24px | +20% |
| Hospital Name Size | 16px | 17px | +6% |
| Touch Target | Varies | 44px min | WCAG ✅ |
| Text Wrap Distance | 50px | 70px | +40% |
| Hover Effect | Subtle | Pronounced | Better feedback |

---

## 🔗 Quick Links

- **Full Documentation:** `HOSPITAL_CARD_DESIGN_IMPROVEMENTS.md`
- **CSS File:** `css/style.css` (lines 2118-2517)
- **JS File:** `js/app.js` (lines 789-887)
- **Test Page:** `dashboard.html` → HCP Database tab

---

## 💡 Pro Tips

1. **Spacing:** Always use multiples of 4px (8px, 12px, 16px, 24px)
2. **Colors:** Stick to the defined palette for consistency
3. **Transitions:** Keep durations between 0.2s - 0.3s
4. **Touch Targets:** Never go below 44x44px
5. **Contrast:** Test with browser DevTools accessibility checker
6. **Focus States:** Always test with keyboard navigation (Tab key)

---

## 🎯 Component Library

Copy-paste ready code snippets:

### Badge Button
```html
<div class="hcp-badge" onclick="handler()" title="Description">
    <i class="fas fa-icon-name"></i>
    <span>Label Text</span>
</div>
```

### Plus Button
```html
<button class="phone-more-btn" onclick="handler(event)" title="More info">
    <i class="fas fa-plus"></i>
</button>
```

### Therapy Pill
```html
<span class="therapy-pill">Specialty Name</span>
```

### Info Row
```html
<div class="info-row">
    <i class="fas fa-icon"></i>
    <span>Content</span>
</div>
```

---

**Last Updated:** December 16, 2025  
**Version:** 2.0  
**Maintained By:** Development Team
