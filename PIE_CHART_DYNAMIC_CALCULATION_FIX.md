# Market Segments Pie Chart - Dynamic Calculation Fix
## December 25, 2025

## Problem Analysis
The Market Segments pie chart was showing static percentages regardless of the selected period (year/quarter). The root cause was that the pie chart was not using the same data source and filtering logic as the Market Size line chart, even though they were combined into the same "Size and Segments" tab.

## Solution Implemented

### Key Changes Made

#### 1. **Unified Data Source** 
The pie chart now uses the EXACT same data retrieval method as the Market Size chart:

```javascript
// BEFORE: Independent filtering
const segmentData = this.subsegmentsData.filter(
    item => item.period === period && 
            item.period_type === periodType &&
            item.therapy_area.toLowerCase() === therapyAreaLower && // Case-insensitive
            (item.segment || item.subsegment) !== 'Total Market'
);

// AFTER: Same method as Size chart
const allFilteredData = this.getFilteredMarketData(therapyArea, periodType);
const segmentData = allFilteredData.filter(
    item => item.period === period && 
            item.segment !== 'Total Market'
);
```

#### 2. **Dynamic Percentage Calculation**
The pie chart now:
- Fetches the filtered market data (last 5 years) using `getFilteredMarketData()`
- Filters for the specific selected period
- Dynamically calculates percentages from the actual market size values for that period
- This ensures percentages change when different periods have different market compositions

#### 3. **Consistent Period Selection**
The period dropdown now uses the same period list as the Market Size chart:

```javascript
// BEFORE: Complex independent filtering
getFilteredMarketSharesPeriods(therapyArea, periodType) {
    // 60+ lines of complex filtering logic
}

// AFTER: Simple reuse
getFilteredMarketSharesPeriods(therapyArea, periodType) {
    return this.getFilteredPeriods(therapyArea, periodType);
}
```

## Files Modified

### `js/data.js`
1. **Line 732-800**: Rewrote `getMarketSharesForPeriod()` to use `getFilteredMarketData()`
2. **Line 811-815**: Simplified `getFilteredMarketSharesPeriods()` to reuse existing logic
3. **Removed**: Case-insensitive filtering and double-filtering issues
4. **Added**: Direct use of the same filtered dataset as Market Size chart

## How It Works Now

1. **User selects a period** (year or quarter) from the dropdown
2. **System fetches filtered data** using `getFilteredMarketData()` (same as Size chart)
3. **Filters for selected period** from the already-filtered dataset
4. **Calculates percentages dynamically**:
   - Sum total market size for all segments in that period
   - Calculate each segment's percentage of the total
   - Display in pie chart with updated values

## Testing Checklist

### ✅ Verify Dynamic Updates
- [ ] Select "2020" - note the percentages
- [ ] Select "2021" - percentages should be different
- [ ] Select "2022" - percentages should change again
- [ ] Switch to Quarter view - verify Q1-2020 vs Q4-2023 shows different values

### ✅ Verify Consistency
- [ ] Compare pie chart segments with line chart legend - should match
- [ ] Both charts should show the same time range
- [ ] Both charts should update together when therapy area changes

### ✅ Console Verification
Open browser console and look for:
```
getMarketSharesForPeriod - Recalculating shares for: {period: "2022", periodType: "Year", therapyArea: "Cardiac"}
Found 5 segments for period 2022
Total market size for 2022: 45000
  Hypertension: 16650 = 37.0%
  Lipid Management: 11250 = 25.0%
  ...
```

## Expected Behavior

1. **Different periods = Different percentages**: Each year/quarter should show its own market composition
2. **Real-time calculation**: Percentages are calculated from actual market size data
3. **Consistent with line chart**: Both charts use the same underlying data
4. **Smooth updates**: Changing periods updates the pie chart immediately

## Technical Benefits

1. **Single source of truth**: Both charts use `getFilteredMarketData()`
2. **Maintainability**: Simplified code, removed 50+ lines of duplicate filtering
3. **Consistency**: Guaranteed same data between charts
4. **Performance**: Reuses already-filtered data instead of re-filtering

## Troubleshooting

If percentages still don't change:
1. **Check the data**: Use `test-pie-chart-data.html` to verify the source data has different values
2. **Clear cache**: Hard refresh the browser (Ctrl+Shift+R)
3. **Check console**: Look for error messages or the debug output shown above
4. **Verify data import**: Ensure market_subsegments table has period-specific data

## Next Steps

If the issue persists after these fixes, the problem is likely in the source data itself:
- The market_subsegments table may have identical values for all periods
- Use the diagnostic tool to verify: `test-pie-chart-data.html`
- Check the data import process to ensure different periods have different market sizes