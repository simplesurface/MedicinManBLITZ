# Container Height Optimization for UI Scaling

## Date: December 18, 2025

## Issue
When the UI scale is set to 0.8 (80% zoom), the content appears smaller, creating extra empty space at the bottom of the viewport. This reduces the visible content and requires more scrolling within the News & Updates sidebar and the main tabs area.

## Solution
Implemented dynamic container height compensation that automatically adjusts based on the UI scale factor.

### How It Works

When you zoom out using CSS `zoom`, the browser renders content smaller, but the viewport remains the same physical size. This creates extra visual space. Our solution compensates by making the container taller in proportion to the zoom reduction.

**Formula:**
```
Container Height = 100dvh * (1 / ui-scale)
```

**Example:**
- At scale 0.8 (80%): Container height = 100dvh * 1.25 = 125dvh
- At scale 1.0 (100%): Container height = 100dvh * 1.0 = 100dvh
- At scale 0.9 (90%): Container height = 100dvh * 1.11 = ~111dvh

### CSS Changes

Added to `:root`:
```css
:root {
    --ui-scale: 0.8;
    --container-height-compensation: calc(1 / var(--ui-scale));
}
```

Modified `.container`:
```css
.container {
    height: calc(100dvh * var(--container-height-compensation, 1));
}
```

## Benefits

1. **More Content Visible**: Both the News & Updates sidebar and the main tab content area now display more content
2. **Less Scrolling Required**: Users can see more news items and chart data without scrolling
3. **Automatic Adjustment**: If you change the `--ui-scale` variable, the height compensation automatically adjusts
4. **Backward Compatible**: Falls back to `100dvh` if the compensation variable is not set

## Affected Components

- **News & Updates Sidebar**: Now displays more news items in the list
- **Market Intel Tab**: Charts and commentary sections have more vertical space
- **Reports Tab**: More reports visible in the grid
- **Benchmarks Tab**: Table shows more rows before scrolling
- **HCP Database Tab**: Map and list panels are taller

## How to Adjust

To change the UI scale, modify the CSS variable in `css/style.css`:

```css
:root {
    --ui-scale: 0.8; /* Change this value: 0.8 = 80%, 0.9 = 90%, 1.0 = 100% */
}
```

The container height will automatically compensate to fill the visual viewport.

## Quick Reference

| UI Scale | Zoom Level | Container Height |
|----------|------------|------------------|
| 0.7      | 70%        | ~143dvh          |
| 0.8      | 80%        | 125dvh           |
| 0.9      | 90%        | ~111dvh          |
| 1.0      | 100%       | 100dvh           |

## Related Files

- `css/style.css` - Main stylesheet with the height compensation logic
- `dashboard.html` - Main dashboard that uses these styles
- `UI_SCALING_GUIDE.md` - Original UI scaling documentation
