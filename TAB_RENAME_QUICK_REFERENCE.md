# Strategic Insights → Competitor Moves - Quick Reference

## What Changed?
Tab name in Competitor Intelligence section renamed from "Strategic Insights" to "Competitor Moves"

## Files Modified
1. **dashboard.html** - Tab label text
2. **js/competitor-intel.js** - Documentation comments

## Visual Change

### Before:
```
[💡 Strategic Insights]
```

### After:
```
[💡 Competitor Moves]
```

## What Stayed the Same?
- ✅ All IDs (`competitorView_insights`, `strategicInsightsGrid`)
- ✅ All data attributes (`data-view="insights"`)
- ✅ All function names (`renderStrategicInsights()`)
- ✅ All CSS classes (`.strategic-insights-grid`)
- ✅ All data categories in admin panel
- ✅ Icon (lightbulb)
- ✅ Functionality

## Content in View
1. **Recent Strategic Moves** timeline
2. **Insight Cards** (opportunities/threats)

## Admin Panel
**No changes** - Data categories remain:
- `strategic_moves` - Timeline entries
- `insights` - Insight cards

## Testing
- [x] Tab shows "Competitor Moves"
- [x] View switching works
- [x] Content loads correctly
- [x] No errors

## Risk Level
⭐ **Very Low** - Only UI label changes

## Rollback
Revert 4 lines in 2 files. Takes < 1 minute.
