# 🚀 Benchmarks - Quick Start Guide

**Version**: 2.0 | **Date**: Dec 11, 2025

---

## ⚡ Quick Upload (5 Minutes)

### Step 1: Prepare Files
✅ Create 7 JSON files (one per topic)  
✅ Each file must have: `"Therapy Area"` and `"Topic"` columns  
✅ All files must have the **same** therapy area

### Step 2: Upload
1. Go to **Admin Dashboard** → **Data Upload** → **Benchmarks** tab
2. Select all 7 JSON files
3. Drag & drop or click "Browse"
4. Review preview → Click **"Confirm Upload"**

### Step 3: Verify
- Check **Benchmark Data Manager** or
- View in **Frontend** → **Benchmarks** tab

---

## 📋 The 7 Topics (Must Match Exactly)

1. `Market Overview`
2. `Field Force Productivity`
3. `Field Force Coverage`
4. `Other Field Force KPIs`
5. `Patient Support`
6. `Investment and ROI`
7. `Capability Gap`

---

## 📄 Sample JSON Format

```json
[
  {
    "Therapy Area": "Cardiac/Cardiology",
    "Topic": "Market Overview",
    "Metric": "CVD Deaths (% of total)",
    "Value": 0.281
  }
]
```

**Rules**:
- Array of objects ✅
- "Therapy Area" column required ✅
- "Topic" column required ✅
- Other columns can vary by topic ✅

---

## 🎨 Frontend Usage

1. Open **Dashboard**
2. Select **Therapy Area** from dropdown
3. Click **Benchmarks** tab
4. Click any of the **7 vertical tabs** (topics)
5. View dynamic table with data

---

## 🛠️ Admin Management

**URL**: `benchmark-data-manager.html`

**Quick Actions**:
- **Filter**: By therapy area, topic, or search
- **Edit**: Click edit button on any record
- **Delete**: Click delete button (with confirmation)
- **Export**: Click "Export CSV" button

---

## 🚨 Common Errors

### "Invalid topic"
❌ Topic name doesn't match allowed list  
✅ Use exact names from "The 7 Topics" list above

### "Different therapy area"
❌ Files have mismatched therapy areas  
✅ Ensure all files have same therapy area value

### "Missing column"
❌ File missing "Therapy Area" or "Topic" column  
✅ Add required columns to JSON

---

## 📁 Sample Data Location

`data/benchmarks/Cardiology_*.json` (7 files provided)

- `Cardiology_Market_Overview.json`
- `Cardiology_Field_Force_Productivity.json`
- `Cardiology_Field_Force_Coverage.json`
- `Cardiology_Other_Field_Force_KPIs.json`
- `Cardiology_Patient_Support.json`
- `Cardiology_Investment_ROI.json`
- `Cardiology_Capability_Gaps.json`

---

## 🎯 Key Features

✅ Upload 7 files at once  
✅ Auto-validates data  
✅ Replaces old data automatically  
✅ Dynamic tables (adapts to any columns)  
✅ Therapy area filtering  
✅ Edit/Delete/Export from admin panel  

---

## 📚 Full Documentation

- **Analysis**: `BENCHMARKS_IMPLEMENTATION_ANALYSIS.md`
- **Complete Guide**: `BENCHMARKS_IMPLEMENTATION_GUIDE.md`
- **Summary**: `BENCHMARKS_IMPLEMENTATION_COMPLETE.md`

---

**Need help?** Check the **Troubleshooting** section in the Complete Guide.

✅ **System Status**: Ready for Production
