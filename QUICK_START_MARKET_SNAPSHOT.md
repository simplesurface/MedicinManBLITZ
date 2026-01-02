# Quick Start Guide - Market Snapshot 🚀

## ⚡ Import Cardiac/Cardiology Data NOW

### Option 1: One-Click Import (Easiest)
1. Open `import-cardiac-data.html` in your browser
2. Click **"Start Import"**
3. Wait 10-20 seconds
4. See success message ✅
5. Go to `dashboard.html` → Select "Cardiac/Cardiology"
6. **DONE!** Charts should show data from Q1-2020 to Q2-2025

### Option 2: Admin Dashboard Upload
1. Open `admin-dashboard.html`
2. Navigate to **"Market Data"** section
3. Click **"Upload Market Data (JSON)"**
4. Select Therapy Area: **"Cardiac/Cardiology"**
5. Choose file: `data/Market_Data_Cardiac_Cardiology.json`
6. Click **"Upload Data"**
7. Wait for success message
8. **DONE!**

---

## 🧪 Test the Features

### Market Size Chart (Left Sidebar)
1. Should show line chart with 6 colored segments
2. Click **"Yearly"** toggle → see 5 data points (2020-2024)
3. Click **"Quarterly"** toggle → see 22 data points (Q1-2020 to Q2-2025)
4. Check data range label updates

### Market Shares Chart (Left Sidebar)
1. Should show pie chart with 6 segments
2. Dropdown shows periods from Q2-2020 to Q2-2025
3. Select latest quarter (Q2-2025)
4. Click **"Yearly"** toggle → dropdown switches to years (2020-2024)
5. Select 2024 → see yearly market shares

### Therapy Area Switching
1. Switch to "Gynaecology/Women's Health" → empty charts (no data yet)
2. Switch back to "Cardiac/Cardiology" → charts reload with data
3. Toggles remember your selection (Quarterly/Yearly)

---

## 📊 What You Should See

### Import Success Summary
```
Therapy Area: Cardiac/Cardiology
Old Records Cleared: 132 (old data)
Quarterly Records: 132 (new data)
Yearly Aggregates: 24 (auto-generated)
Subsegments Inserted: 156/156
Market Shares Inserted: 156/156
```

### Charts Display
- **Market Size**: Line chart showing growth from ₹4,200 Cr → ₹8,382 Cr
- **Market Shares**: Pie chart showing:
  - Hypertension & Heart Failure: ~37%
  - Lipid Management: ~25%
  - Antiplatelet & Anticoagulants: ~13%
  - Beta Blockers & Rate Control: ~8%
  - Antianginal & Ischemic Heart Disease: ~7%
  - Cardiac/Cardiology - Others: ~10%

---

## 🎯 Add More Therapy Areas

### Step 1: Prepare JSON File
Format:
```json
[
  {
    "Year": 2020,
    "Quarter": "Q1",
    "Therapy Area": "Your Therapy Area Name",
    "Segment": "Segment Name",
    "INR Crores": 1234
  }
]
```

### Step 2: Upload via Admin Dashboard
1. Go to **Market Data** section
2. Click **"Upload Market Data (JSON)"**
3. Select therapy area from dropdown
4. Choose your JSON file
5. Upload!

### Step 3: Verify
1. Go to User Dashboard
2. Select your therapy area
3. Charts should display automatically

---

## ❓ Troubleshooting

### Charts Not Showing Data
- **Check**: Did import complete successfully?
- **Check**: Is correct therapy area selected?
- **Fix**: Hard refresh browser (Ctrl+F5)

### Upload Fails
- **Check**: Is JSON format correct?
- **Check**: Does therapy area exist in database?
- **Fix**: Review console log for error details

### Old Data Still Showing
- **Check**: Did you select the right therapy area?
- **Fix**: Re-upload JSON file (it will clear old data automatically)

### 2025 Not in Yearly View
- **Expected**: 2025 only has Q1-Q2 (incomplete year)
- **Yearly aggregates** only created for complete years (Q1-Q4)
- When Q3 and Q4 data added, 2025 will appear in yearly view

---

## 📁 Important Files

### For Importing Data
- `import-cardiac-data.html` - One-click import tool
- `data/Market_Data_Cardiac_Cardiology.json` - Sample data
- `js/market-data-processor.js` - Data processing logic

### For Viewing Data
- `dashboard.html` - User interface
- `admin-dashboard.html` - Admin interface

### For Understanding
- `MARKET_SNAPSHOT_IMPLEMENTATION_COMPLETE.md` - Full documentation
- `MARKET_SNAPSHOT_DATA_ANALYSIS.md` - Data analysis

---

## 🎉 You're Ready!

The Market Snapshot is now functional. Start importing data for your other therapy areas to build out the complete application.

**Need help?** Check `MARKET_SNAPSHOT_IMPLEMENTATION_COMPLETE.md` for detailed documentation.

