# Fix "Loading..." Issue - Quick Guide

## Problem
Dashboard shows "Loading..." for Market Snapshot charts and no reports appear.

## Root Cause
**The data hasn't been imported into the database yet.**

The Market Snapshot implementation is complete, but you need to import the JSON data first.

---

## ✅ Solution: Import the Data (2 minutes)

### Option 1: One-Click Import (Easiest)
1. Open `debug-dashboard.html` in your browser
2. It will auto-check the database status
3. Click **"Import Cardiac Data Now"** button
4. New window opens → Click **"Start Import"**
5. Wait 10-20 seconds for completion
6. Go back to `debug-dashboard.html` → Click **"Check All Data"**
7. Should show: "✓ All data looks good!"
8. Open `dashboard.html` → Charts should now work!

### Option 2: Direct Import
1. Open `import-cardiac-data.html` directly
2. Click **"Start Import"**
3. Wait for success message
4. Open `dashboard.html` → Select "Cardiac/Cardiology"
5. Charts should display!

### Option 3: Admin Dashboard
1. Open `admin-dashboard.html`
2. Navigate to **"Market Data"** tab
3. Click **"Upload Market Data (JSON)"**
4. Select Therapy Area: **"Cardiac/Cardiology"**
5. Choose file: `data/Market_Data_Cardiac_Cardiology.json`
6. Click **"Upload Data"**
7. Wait for completion
8. Go to `dashboard.html` → Should work!

---

## 🔍 Verify It Worked

### Expected Results After Import:
- ✅ **Market Size Chart**: Shows 6 colored lines (segments) + Total line
- ✅ **Market Shares Chart**: Shows pie chart with 6 segments
- ✅ **Data Range Labels**: Shows "Showing quarters: Q2-2020 to Q2-2025"
- ✅ **Toggle Buttons**: Can switch between "Quarterly" and "Yearly"

### What You'll See:
```
Market Size and Growth
[Quarterly] [Yearly]  ← Toggle buttons
Showing quarters: Q2-2020 to Q2-2025

[Line chart with 6 segments appears here]
```

---

## 🐛 Still Not Working?

### Check Browser Console
1. Open dashboard.html
2. Press **F12** (Windows) or **Cmd+Option+I** (Mac)
3. Click **"Console"** tab
4. Look for error messages
5. Share the errors for help

### Common Issues:

#### Issue 1: "No data available"
**Cause**: Import didn't complete  
**Fix**: Re-run import, check console for errors

#### Issue 2: Charts still say "Loading..."
**Cause**: Browser cached old version  
**Fix**: Hard refresh (Ctrl+F5 or Cmd+Shift+R)

#### Issue 3: Reports tab empty
**Cause**: Reports not associated with therapy area  
**Fix**: 
1. Go to `admin-dashboard.html`
2. Edit existing reports
3. Select "Cardiac/Cardiology" as therapy area
4. Save

#### Issue 4: Authentication prompt
**Cause**: Not logged in  
**Fix**: 
1. Go to `index.html` first
2. Login as Standard User
3. Then try `dashboard.html`

---

## 📊 Expected Data After Import

### Database Records:
- **market_subsegments**: 156 records
  - 132 quarterly (Q1-2020 to Q2-2025)
  - 24 yearly (2020-2024)
- **market_shares**: 156 records
  - 132 quarterly percentages
  - 24 yearly percentages

### Market Segments (6):
1. Hypertension & Heart Failure (~37%)
2. Lipid Management (~25%)
3. Antiplatelet & Anticoagulants (~13%)
4. Beta Blockers & Rate Control (~8%)
5. Antianginal & Ischemic Heart Disease (~7%)
6. Cardiac/Cardiology - Others (~10%)

### Time Range:
- **Quarterly View**: Q1-2020 to Q2-2025 (22 quarters)
- **Yearly View**: 2020 to 2024 (5 complete years)
- Note: 2025 not in yearly view (incomplete year)

---

## 🚀 Quick Verification Checklist

After import, verify these work:

- [ ] Open `dashboard.html`
- [ ] Select "Cardiac/Cardiology" from therapy area dropdown
- [ ] Market Size chart displays (not "Loading...")
- [ ] Market Shares chart displays (not "Loading...")
- [ ] Toggle "Quarterly" ↔ "Yearly" works
- [ ] Data range labels show correct periods
- [ ] Charts update when switching therapy areas

---

## 📞 Need More Help?

1. **Debug Tool**: `debug-dashboard.html` - Shows exactly what's in database
2. **Import Tool**: `import-cardiac-data.html` - One-click data import
3. **Full Docs**: `MARKET_SNAPSHOT_IMPLEMENTATION_COMPLETE.md`
4. **Quick Start**: `QUICK_START_MARKET_SNAPSHOT.md`

---

## ⚡ TL;DR

**Problem**: Charts show "Loading..."  
**Cause**: No data in database  
**Solution**: Open `import-cardiac-data.html` → Click "Start Import" → Wait → Done!

