# UI Scaling Quick Reference

## 🎯 Quick Actions

### Change Scale Value
**Edit these files:**
- `css/style.css` (line ~10)
- `css/auth.css` (line ~6)

**Find this code:**
```css
:root {
    --ui-scale: 0.8; /* ← Change this number */
}
```

### Test Scale Live
**Open in browser:**
```
test-ui-scaling.html
```

**Or use browser console:**
```javascript
document.body.style.zoom = '0.9'; // Try different values
```

## 📏 Scale Cheat Sheet

| Value | Effect | Best For |
|-------|--------|----------|
| **0.7** | Very Compact | 4K displays, power users |
| **0.75** | Compact | 2K displays, more content |
| **0.8** | **Current Default** | Balanced view |
| **0.85** | Slightly Compact | General use |
| **0.9** | Near Normal | Comfortable reading |
| **1.0** | Original Size | Standard viewing |
| **1.1** | Slightly Larger | Better readability |
| **1.2** | Large | Accessibility |

## 💻 Display Recommendations

```
1920x1080 (Full HD)  → 0.8 - 0.9
2560x1440 (2K)       → 0.7 - 0.8
3840x2160 (4K)       → 0.6 - 0.7
Laptops              → 0.85 - 1.0
```

## 📂 File Locations

```
css/style.css     → Main dashboard scaling
css/auth.css      → Login/signup pages scaling
test-ui-scaling.html  → Testing tool
UI_SCALING_GUIDE.md   → Full documentation
```

## ⚡ Quick Test

1. Open `test-ui-scaling.html`
2. Move slider to desired scale
3. Note the value you like
4. Update `--ui-scale` in CSS files

## 🔧 Troubleshooting

**Text too small?** → Increase scale (e.g., 0.8 → 0.85)  
**Too much space?** → Decrease scale (e.g., 0.8 → 0.75)  
**Need original size?** → Set to 1.0

## 📋 Current Settings

```
Default Scale: 0.8 (80%)
Method: CSS zoom property
Control: --ui-scale variable
Status: ✅ Active
```

---

**Need more info?** See `UI_SCALING_GUIDE.md`
