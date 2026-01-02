# Therapy Area Cascade Update Fix

**Date**: December 19, 2024  
**Status**: ✅ COMPLETE

---

## Summary

Fixed the Therapy Area cascade update system to include **4 additional tables** that were previously missing from the rename/delete operations.

---

## Problem Identified

When renaming a therapy area via the Therapy Area Management modal, the following tables were **NOT being updated**:

| Table | Field(s) | Impact |
|-------|----------|--------|
| `news_items` | `therapy_area` | News articles would show old name |
| `news_queries` | `therapy_area` | News fetching would fail for renamed therapy |
| `hcp_database` | `therapy_area`, `therapy_area_key`, `therapy_areas[]` | HCP filtering would break |
| `market_intel_commentary` | `therapy_area` | Commentary would become orphaned |

---

## Solution Applied

Updated `js/therapy-area-manager.js` with the following changes:

### 1. `getTherapyAreaStats()` Function
- Added `news_items`, `news_queries`, `market_intel_commentary` to standard tables list
- Added special handling for `hcp_database` with its 3 therapy area fields

### 2. `cascadeUpdateTherapyAreaName()` Function
- Added `news_items`, `news_queries`, `market_intel_commentary` to cascade updates
- Added special handling for `hcp_database`:
  - Updates `therapy_area` field
  - Updates `therapy_area_key` field
  - Updates `therapy_areas` array (replaces matching values)

### 3. `cascadeDeleteTherapyAreaData()` Function
- Added `news_items`, `news_queries`, `market_intel_commentary` to cascade deletes
- Added special handling for `hcp_database`:
  - Deletes records where primary `therapy_area` or `therapy_area_key` matches
  - For records where only `therapy_areas[]` contains the name, removes from array (keeps record)

---

## Tables Now Covered (12 Total)

### Standard Tables (11)
| # | Table | Field | Category |
|---|-------|-------|----------|
| 1 | `market_size_growth` | `therapy_area` | Market Data |
| 2 | `market_subsegments` | `therapy_area` | Market Data |
| 3 | `market_shares` | `therapy_area` | Market Data |
| 4 | `benchmarks` | `therapy_area` | Benchmarks |
| 5 | `benchmark_tables` | `therapy_area` | Benchmarks |
| 6 | `sales_force_benchmarks` | `therapy_area` | Benchmarks |
| 7 | `hcp_segmentation` | `therapy_area` | HCP |
| 8 | `hcp_locations` | `therapy_area` | HCP |
| 9 | `news_items` | `therapy_area` | News ✅ NEW |
| 10 | `news_queries` | `therapy_area` | News ✅ NEW |
| 11 | `market_intel_commentary` | `therapy_area` | Market Intel ✅ NEW |

### Special Handling Tables (1)
| # | Table | Fields | Category |
|---|-------|--------|----------|
| 12 | `hcp_database` | `therapy_area`, `therapy_area_key`, `therapy_areas[]` | HCP ✅ NEW |

### Junction Table (handled separately)
| Table | Field | Notes |
|-------|-------|-------|
| `report_therapy_areas` | `therapy_area_id` | Uses ID reference, auto-handled |

---

## New Audit Tool

Created `therapy-area-audit.html` - a visual tool to:
- Scan ALL tables for a given therapy area name
- Show record counts per table
- Group results by category
- Confirm cascade system readiness
- Export results to JSON

**Access**: `therapy-area-audit.html` or `therapy-area-audit.html?audit=Cardiac/Cardiology`

---

## How to Use

### Before Renaming (Recommended)
1. Open `therapy-area-audit.html`
2. Enter the therapy area name (e.g., "Cardiac/Cardiology")
3. Click "Run Audit" to see all affected records
4. Review the summary to understand impact

### To Rename
1. Go to Admin Dashboard → Therapy Area Management
2. Find the therapy area (e.g., "Cardiac/Cardiology")
3. Click Edit
4. Enter new name
5. Click Save
6. Wait for cascade update to complete (progress bar shown)

### After Renaming (Verification)
1. Open `therapy-area-audit.html`
2. Enter the OLD name - should show 0 records
3. Enter the NEW name - should show all records

---

## Files Modified

| File | Changes |
|------|---------|
| `js/therapy-area-manager.js` | Added 4 tables to cascade operations, special hcp_database handling |

## Files Created

| File | Purpose |
|------|---------|
| `therapy-area-audit.html` | Visual audit tool for therapy area data |
| `THERAPY_AREA_CASCADE_UPDATE_FIX.md` | This documentation |

---

## Testing Checklist

- [ ] Run audit for "Cardiac/Cardiology" - note record counts
- [ ] Rename to test name (e.g., "Cardiac/Cardiology TEST")
- [ ] Run audit for old name - should be 0
- [ ] Run audit for new name - should match original count
- [ ] Check News Manager - therapy area should show new name
- [ ] Check HCP Database - therapy area filter should work
- [ ] Rename back to original name
- [ ] Verify all records restored

---

## Technical Notes

### hcp_database Special Handling

The `hcp_database` table has 3 therapy-related fields:
1. `therapy_area` - Primary therapy area (text)
2. `therapy_area_key` - Normalized key for filtering (text)
3. `therapy_areas` - Array of multiple therapy areas (array)

**Rename Logic**:
- All 3 fields are checked and updated if they contain the old name
- Array field has matching values replaced (other values preserved)

**Delete Logic**:
- Records deleted if `therapy_area` OR `therapy_area_key` matches
- For `therapy_areas[]` only: value removed from array, record kept

---

## Support

If issues arise after renaming:
1. Check browser console for errors
2. Run audit tool to verify data
3. Check if therapy area name has special characters
4. Verify network connectivity during cascade update

**Last Updated**: December 19, 2024
