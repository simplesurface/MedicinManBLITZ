# Real Issue Diagnosis

## Console Evidence Analysis

### From Your Screenshots

#### Screenshot 1 - First Load (Success)
- Market subsegments loaded: 147 records
- Market shares loaded: 0 records (!)
- "❌ NO MARKET SHARES DATA LOADED!"

#### Screenshot 2 - After Tab Switch (Fail)
- Same error: "❌ NO MARKET SHARES DATA LOADED!"
- Charts try to render but have no data

## The ACTUAL Problem

The console shows **"NO MARKET SHARES DATA LOADED!"** which comes from `js/data.js` line 287.

This means:
1. `AppState.loadTherapyData()` is being called
2. The API is returning market shares data
3. **But after filtering by therapy_area, there are 0 records left**

## Root Cause: Data Filtering Issue

Looking at the code in `js/data.js` lines 276-284:

```javascript
// Load market shares data
const marketSharesResult = await API.getMarketShares(therapyArea);
this.marketSharesData = (marketSharesResult.data || []).filter(item => 
    item.therapy_area === therapyArea  // <-- This filter is excluding all data!
);
```

**The problem**: The `therapy_area` field in the database might not match exactly with what's being passed.

Possible mismatches:
- Database has: "cardiac/cardiology" (lowercase)
- Code passes: "Cardiac/Cardiology" (title case)
- OR database has different format entirely

## Why Charts Work Initially Then Fail

I suspect:
1. Initial load: Some market shares data gets loaded somehow
2. Tab switch OR therapy change triggers reload
3. Reload fetches data but filter excludes everything
4. Charts have no data to render

## The Fix

We need to check what the actual `therapy_area` value is in the database vs what the code is filtering for.

### Immediate Debug Steps

Add this logging to `js/data.js` after line 279:

```javascript
console.log('Market shares API response:', marketSharesResult);
console.log('Market shares API response.data length:', marketSharesResult.data ? marketSharesResult.data.length : 'NULL/UNDEFINED');

// ADD THIS:
if (marketSharesResult.data && marketSharesResult.data.length > 0) {
    console.log('Sample market share record:', marketSharesResult.data[0]);
    console.log('therapy_area in record:', marketSharesResult.data[0].therapy_area);
    console.log('therapy_area we\'re filtering for:', therapyArea);
    console.log('Do they match?', marketSharesResult.data[0].therapy_area === therapyArea);
}
```

This will show us the exact mismatch.
