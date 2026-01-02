# Market Data Upload - Quick Start Guide

**5-Minute Getting Started Guide**

---

## 🚀 Upload Your First Market Data File

### Step 1: Prepare Your JSON File

Your JSON file should look like this:

```json
[
  {
    "Year": 2024,
    "Quarter": "Q1",
    "Therapy Area": "Cardiac/Cardiology",
    "Segment": "Hypertension & Heart Failure",
    "INR Crores": 1554
  },
  {
    "Year": 2024,
    "Quarter": "Q2",
    "Therapy Area": "Cardiac/Cardiology",
    "Segment": "Hypertension & Heart Failure",
    "INR Crores": 1598
  }
]
```

**Required Fields:**
- `Year`: 4-digit year (e.g., 2024)
- `Quarter`: Q1, Q2, Q3, or Q4
- `Therapy Area`: Must match existing therapy area name exactly
- `Segment`: Market segment name (e.g., "Hypertension & Heart Failure")
- `INR Crores`: Market size value (positive number)

### Step 2: Upload File

1. **Login** to the admin dashboard
2. **Navigate** to `admin-dashboard.html`
3. **Click** "Data Upload" in the sidebar
4. **Drag & drop** your JSON file into the upload zone (or click "Browse Files")

### Step 3: Review Preview

The system will show you:
- ✅ Total records (e.g., "40 quarterly + 10 yearly")
- ✅ Therapy area detected
- ✅ Date range (e.g., "2020-Q1 to 2024-Q4")
- ✅ Segments found (e.g., "4 unique segments")
- ⚠️ Warning if data already exists

### Step 4: Confirm Upload

1. **Review** the summary
2. **Click** "Upload Data" button
3. **Watch** the progress:
   - Validating data structure...
   - Checking therapy area...
   - Processing segments...
   - Generating yearly aggregates...
   - Calculating market shares...
   - Computing growth rates...
   - Saving to database...

### Step 5: Success!

You'll see a success message like:

```
✅ Upload Successful!

Uploaded 162 records:
- 132 quarterly records
- 30 yearly aggregates
- 4 segments processed
- Market shares calculated
- Growth rates computed

Data is now visible in dashboard charts.
```

---

## 📊 View Your Data

### In Dashboard Charts

1. **Open** `dashboard.html`
2. **Select** your therapy area from the header dropdown
3. **View** Market Size and Growth chart (left sidebar)
4. **View** Market Shares chart (below Market Size chart)
5. **Toggle** between Quarterly ↔ Yearly views

### In Data Manager

1. **Navigate** to `market-data-manager.html`
2. **Filter** by therapy area, segment, period, or year
3. **View** statistics dashboard
4. **Browse** records in paginated table
5. **Export** to CSV if needed

---

## ✏️ Edit a Record

### Simple Edit

1. **Open** `market-data-manager.html`
2. **Find** the record you want to edit (use filters)
3. **Click** the pencil icon (✏️)
4. **Change** the market size value
5. **Click** "Save & Recalculate"

### What Happens Automatically

The system will recalculate:
- ✅ Total Market for that period
- ✅ Market share percentages for all segments
- ✅ Yearly aggregates (if editing quarterly data)
- ✅ Growth rates

**Example:**
```
Edit: "Hypertension, 2024-Q1" from 1554 → 1600 Cr

Auto-recalculates:
- Total Market 2024-Q1: 3564 → 3610 Cr
- Market Share: 43.60% → 44.32%
- Yearly 2024: 1620.5 → 1632 Cr
- Growth Rate: Recalculated vs. 2023-Q1
```

---

## 🗑️ Delete Records

### Delete Single Record

1. **Find** the record in data manager
2. **Click** trash icon (🗑️)
3. **Confirm** deletion
4. Record removed permanently

### Bulk Delete

1. **Select** checkboxes next to multiple records
2. **Click** "Delete Selected" button
3. **Confirm** bulk deletion
4. All selected records removed

---

## 📥 Export Data

1. **Apply filters** to narrow down records (optional)
2. **Click** "Export CSV" button
3. **File downloads** automatically
   - Filename: `market_data_2025-12-11.csv`
   - Contains: All filtered records
   - Columns: Period, Type, Therapy Area, Segment, Market Size, Share %, Growth %

---

## ❗ Common Issues

### "Therapy area not found"

**Problem:** Therapy area in your JSON doesn't exist in the database  
**Solution:** Add the therapy area first via Therapy Area Manager (`therapy-area-modal.html`)

### "Invalid JSON format"

**Problem:** File has syntax errors (missing brackets, quotes, commas)  
**Solution:** Validate your JSON at [jsonlint.com](https://jsonlint.com)

### "Existing data will be replaced"

**Problem:** Data already exists for this therapy area + time period  
**Solution:** This is normal. The upload will replace existing data. Make sure this is what you want.

### Charts not showing new data

**Problem:** Browser cached old data  
**Solution:** Hard refresh browser (Ctrl+Shift+R on Windows/Linux, Cmd+Shift+R on Mac)

---

## 📁 Sample Files Included

**Try these sample files first:**

1. **Cardiac/Cardiology Data**
   - File: `data/Market_Data_Cardiac_Cardiology.json`
   - Records: 81 (quarterly data)
   - Segments: 4 (Hypertension & Heart Failure, Arrhythmias, Anticoagulants, Total Market)
   - Time Range: 2020 Q1 - 2024 Q4

2. **Urology Data**
   - File: `data/Market_Data_Urology_test.json`
   - Records: 81 (quarterly data)
   - Segments: 4 (Urology -1, Urology -2, Urology -3, Total Market)
   - Time Range: 2020 Q1 - 2024 Q4

---

## 🎯 Key Concepts

### Automatic Calculations

**You provide:** Quarterly data per segment  
**System generates:**
- ✅ Yearly aggregates (average of 4 quarters)
- ✅ Total Market (sum of all segments per period)
- ✅ Market share % for each segment
- ✅ Growth rates (YoY, QoQ)

### Data Structure

```
Input (JSON):
├── 2024-Q1 → Segment A: 1554 Cr
├── 2024-Q2 → Segment A: 1598 Cr
├── 2024-Q3 → Segment A: 1643 Cr
└── 2024-Q4 → Segment A: 1687 Cr

System Generates:
├── 2024 (Yearly) → Segment A: 1620.5 Cr (average)
├── 2024-Q1 → Total Market: 3564 Cr (sum of all segments)
├── 2024-Q1 → Segment A Market Share: 43.60%
└── 2024-Q1 → Segment A Growth Rate: +7.17% vs 2023-Q1
```

### Data Manager Views

1. **Statistics Dashboard** - Overview of your data
2. **Filter Panel** - Narrow down records
3. **Data Table** - Browse and edit records
4. **Pagination** - 50 records per page

---

## 📞 Need Help?

**Full Documentation:** `MARKET_DATA_UPLOAD_COMPLETE.md` (11,000+ words)  
**Technical Details:** `MARKET_DATA_UPLOAD_ANALYSIS.md` (20,000 words)  
**Executive Summary:** `MARKET_DATA_UPLOAD_PLAN_SUMMARY.md` (9,000 words)

---

## ✅ Checklist for First Upload

- [ ] Prepare JSON file with required fields (Year, Quarter, Therapy Area, Segment, INR Crores)
- [ ] Verify therapy area exists (or create it via Therapy Area Manager)
- [ ] Login to admin dashboard
- [ ] Navigate to Data Upload section
- [ ] Upload JSON file
- [ ] Review preview modal
- [ ] Confirm upload
- [ ] Wait for success message
- [ ] Verify data in dashboard charts
- [ ] (Optional) Explore Data Manager to view/edit records

**Time Required:** 5-10 minutes for first upload

---

**System Status:** 🟢 Operational  
**Last Updated:** December 11, 2025
