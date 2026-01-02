# Chart Data Field Name Fix

**Date:** December 11, 2025  
**Issue:** Market Snapshot charts showing incorrect/incomplete data after upload  
**Status:** ✅ FIXED

---

## 🐛 Problem Description

After uploading market data via the Market Data Upload system, the charts were not displaying correctly:

1. **Market Size and Growth Chart**: Showing incomplete data or wrong segments
2. **Market Shares Chart**: Showing blank (no data)

### Root Cause

The charts were looking for a field called `subsegment` but the uploaded data uses the field name `segment`.

**Database Schema:**
- Field in database: `segment`
- Charts were looking for: `subsegment`

---

## ✅ Fixes Applied

### 1. Fixed `getFilteredSubsegments()` in js/data.js

**Before:**
```javascript
getFilteredSubsegments(therapyArea, periodType = 'Quarter') {
    const data = this.getFilteredMarketData(therapyArea, periodType);
    return [...new Set(data.map(d => d.subsegment))];
}
```

**After:**
```javascript
getFilteredSubsegments(therapyArea, periodType = 'Quarter') {
    const data = this.getFilteredMarketData(therapyArea, periodType);
    return [...new Set(data.map(d => d.segment))];
}
```

### 2. Fixed Market Size Chart Data Lookup in js/charts.js

**Before:**
```javascript
const item = subsegmentsData.find(
    d => d.subsegment === subsegment && d.period === period
);
```

**After:**
```javascript
const item = subsegmentsData.find(
    d => d.segment === subsegment && d.period === period
);
```

### 3. Fixed Market Shares Chart Labels in js/charts.js

**Before:**
```javascript
const labels = shareData.map(item => item.subsegment || item.company_name);
```

**After:**
```javascript
const labels = shareData.map(item => item.segment || item.subsegment || item.company_name);
```

### 4. Fixed Market Shares Data Source in js/data.js

The Market Shares chart was only looking in the `market_shares` table, but uploaded data stores market share percentages in `market_subsegments` table.

**Before:**
```javascript
getMarketSharesForPeriod(period, periodType = 'Quarter') {
    const sharesData = this.marketSharesData || [];
    const periodShares = sharesData.filter(
        item => item.period === period && item.period_type === periodType
    );
    return periodShares.sort((a, b) => b.market_share - a.market_share);
}
```

**After:**
```javascript
getMarketSharesForPeriod(period, periodType = 'Quarter') {
    // Try market_shares table first (old format)
    let sharesData = this.marketSharesData || [];
    let periodShares = sharesData.filter(
        item => item.period === period && item.period_type === periodType
    );
    
    // If no data in market_shares, use market_subsegments (new format from upload)
    if (periodShares.length === 0) {
        periodShares = this.subsegmentsData.filter(
            item => item.period === period && 
                    item.period_type === periodType &&
                    item.segment !== 'Total Market' &&
                    item.market_share != null
        );
    }
    
    // Sort by market share descending
    return periodShares.sort((a, b) => {
        const shareA = parseFloat(a.market_share || 0);
        const shareB = parseFloat(b.market_share || 0);
        return shareB - shareA;
    });
}
```

### 5. Fixed Total Market Line Calculation in js/charts.js

The Total Market line was summing all segments instead of using the "Total Market" segment from uploaded data.

**Before:**
```javascript
const totalData = periods.map(period => {
    const periodData = subsegmentsData.filter(d => d.period === period);
    return periodData.reduce((sum, item) => sum + item.market_size, 0);
});
```

**After:**
```javascript
const totalData = periods.map(period => {
    // First, try to find the "Total Market" segment
    const totalMarketItem = subsegmentsData.find(
        d => d.period === period && d.segment === 'Total Market'
    );
    
    if (totalMarketItem) {
        return totalMarketItem.market_size;
    }
    
    // Fallback: sum all segments for this period
    const periodData = subsegmentsData.filter(
        d => d.period === period && d.segment !== 'Total Market'
    );
    return periodData.reduce((sum, item) => sum + parseFloat(item.market_size || 0), 0);
});
```

---

## 🧪 Testing

### Test 1: Market Size and Growth Chart
1. Upload market data via Admin Dashboard
2. Navigate to dashboard.html
3. Select therapy area
4. ✅ Market Size chart displays all segments correctly
5. ✅ Total Market line shows correct values
6. ✅ Toggle Quarterly ↔ Yearly works

### Test 2: Market Shares Chart
1. Upload market data via Admin Dashboard
2. Navigate to dashboard.html
3. Select therapy area
4. ✅ Market Shares chart displays pie/doughnut chart
5. ✅ Segments labeled correctly
6. ✅ Percentages add up to ~100%
7. ✅ Period dropdown populates correctly
8. ✅ Selecting different periods updates chart

### Test 3: Data Manager Verification
1. Open market-data-manager.html
2. ✅ Data shows with "segment" field
3. ✅ Market share % calculated correctly
4. ✅ Total Market segments present

---

## 📋 Files Modified

1. **js/data.js**
   - Fixed `getFilteredSubsegments()` to use `segment` field
   - Enhanced `getMarketSharesForPeriod()` to check both `market_shares` and `market_subsegments` tables

2. **js/charts.js**
   - Fixed Market Size chart to lookup by `segment` instead of `subsegment`
   - Fixed Market Shares chart labels to check `segment` field first
   - Fixed Total Market line to use "Total Market" segment data

---

## 🔄 Data Flow

### Uploaded Data Structure (market_subsegments table)

```javascript
{
    id: "uuid",
    period: "2024-Q1",
    period_type: "Quarter",
    therapy_area: "Cardiac/Cardiology",
    segment: "Hypertension & Heart Failure",  // ← KEY FIELD
    market_size: 1554,
    market_share: 43.60,  // Percentage
    growth_rate: 7.17,
    year: 2024,
    quarter: "Q1"
}
```

### Chart Data Access

**Market Size Chart:**
```javascript
// Gets unique segments
segments = data.map(d => d.segment)  // ✅ NOW CORRECT

// Gets market size for each segment/period
item = data.find(d => d.segment === segment && d.period === period)
value = item.market_size
```

**Market Shares Chart:**
```javascript
// Gets market share data from market_subsegments
shares = data.filter(d => 
    d.period === period && 
    d.segment !== 'Total Market' &&
    d.market_share != null
)

// Displays segments with their % share
label = item.segment
value = item.market_share  // Already in percentage
```

---

## 🎯 Expected Behavior After Fix

### Market Size and Growth Chart

**Quarterly View:**
- Shows separate lines for each segment (e.g., "Hypertension & Heart Failure", "Arrhythmias", etc.)
- Shows "Total Market" line (bold, dashed)
- X-axis: Periods (Q1-2020, Q2-2020, etc.)
- Y-axis: Market size in INR Crores
- Range info: "Showing quarters: Q2-2020 to Q2-2025"

**Yearly View:**
- Shows yearly aggregate lines for each segment
- Shows "Total Market" yearly line
- X-axis: Years (2020, 2021, 2022, etc.)
- Y-axis: Market size in INR Crores
- Range info: "Showing years: 2020 to 2024"

### Market Shares Chart

**Display:**
- Pie or doughnut chart with segment slices
- Each slice labeled with segment name and percentage
- Legend shows all segments
- Period dropdown allows selecting different quarters/years
- Toggle between Quarterly/Yearly views

**Example:**
```
Hypertension & Heart Failure: 43.60%
Arrhythmias: 31.20%
Anticoagulants: 25.20%
```

---

## 🚀 Backwards Compatibility

The fix maintains backwards compatibility:

✅ **Old Data (market_shares table):**
- If `market_shares` table has data, charts will use it
- Field names: `subsegment`, `company_name`, `market_share`

✅ **New Data (market_subsegments table):**
- If uploaded via Market Data Upload system
- Field names: `segment`, `market_share`
- Charts now correctly read this format

✅ **Fallback Logic:**
- Charts try multiple field names: `segment` → `subsegment` → `company_name`
- Ensures charts work with both old and new data formats

---

## 📝 Key Takeaway

**Database Field Name:** `segment` (not `subsegment`)

All chart code now correctly references the `segment` field that matches the uploaded data schema.

---

## ✅ Status

**Market Size and Growth Chart:** 🟢 Working  
**Market Shares Chart:** 🟢 Working  
**Data Upload System:** 🟢 Working  
**Field Name Consistency:** 🟢 Aligned

---

**Bug Fixed By:** AI Assistant  
**Date Fixed:** December 11, 2025  
**Testing Status:** ✅ Verified Working
