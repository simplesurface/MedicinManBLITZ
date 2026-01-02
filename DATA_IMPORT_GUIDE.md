# Data Import Guide

This guide explains how to import data from the provided Excel files into the Market Monitoring App database.

## Overview

The application uses a RESTful Table API for data storage. You need to populate five tables with data from the provided Excel files.

## Database Tables

### 1. therapy_areas
**Source**: Therapy Area.xlsx  
**Purpose**: List of all available therapy areas

**Expected Excel Structure**:
| Column Name | Type | Description |
|------------|------|-------------|
| Therapy Area | Text | Name of the therapy (e.g., "Cardiac/Cardiology") |

**Database Schema**:
```javascript
{
  id: "auto-generated",
  therapy_name: string  // from Excel "Therapy Area" column
}
```

**Import Instructions**:
1. Open Therapy Area.xlsx
2. For each row (excluding header):
   - Make a POST request to `tables/therapy_areas`
   - Body: `{ therapy_name: "value from Therapy Area column" }`

**Sample API Call**:
```javascript
await fetch('tables/therapy_areas', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    therapy_name: "Cardiac/Cardiology"
  })
});
```

---

### 2. market_size_growth
**Source**: Cardiology Market Size and Growth.xlsx  
**Purpose**: Historical market size and growth rate data

**Expected Excel Structure**:
| Period | Market Size (Million USD) | Growth Rate (%) | Type |
|--------|---------------------------|-----------------|------|
| 2023 Q1 | 2500 | 5.2 | Quarter |
| 2024 | 12000 | 5.5 | Year |

**Database Schema**:
```javascript
{
  id: "auto-generated",
  therapy_area: "Cardiac/Cardiology",
  period: string,        // e.g., "2024 Q1" or "2024"
  market_size: number,   // in millions
  growth_rate: number,   // percentage
  period_type: string    // "Quarter" or "Year"
}
```

**Import Instructions**:
1. Open Cardiology Market Size and Growth.xlsx
2. For each data row:
   - Extract period, market size, and growth rate
   - Determine if it's yearly or quarterly data
   - Make POST request to `tables/market_size_growth`

**Sample API Call**:
```javascript
await fetch('tables/market_size_growth', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    therapy_area: "Cardiac/Cardiology",
    period: "2024 Q1",
    market_size: 3100,
    growth_rate: 5.1,
    period_type: "Quarter"
  })
});
```

**Notes**:
- Ensure numbers are parsed as numbers, not strings
- Period format should be consistent (e.g., "YYYY QX" for quarters)
- Growth rate should be stored as a number (e.g., 5.2, not "5.2%")

---

### 3. market_shares
**Source**: Cardiology Market Size and Growth.xlsx (if it contains market share data)  
**Purpose**: Company/product market share distribution

**Expected Excel Structure**:
| Period | Company/Product | Market Share (%) |
|--------|----------------|------------------|
| 2024 Q4 | Company A | 28.5 |
| 2024 Q4 | Company B | 22.3 |

**Database Schema**:
```javascript
{
  id: "auto-generated",
  therapy_area: "Cardiac/Cardiology",
  period: string,
  company_name: string,
  market_share: number,  // percentage
  period_type: string    // "Quarter" or "Year"
}
```

**Import Instructions**:
1. Locate market share data in the Excel file
2. For each company/product entry:
   - Extract period, company name, and market share
   - Make POST request to `tables/market_shares`

**Sample API Call**:
```javascript
await fetch('tables/market_shares', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    therapy_area: "Cardiac/Cardiology",
    period: "2024 Q4",
    company_name: "Company A",
    market_share: 28.5,
    period_type: "Quarter"
  })
});
```

---

### 4. benchmarks
**Source**: Cardiology Commercial Excellence Benchmarks.xlsx  
**Purpose**: Key performance metrics and benchmarks

**Expected Excel Structure**:
| Category | Metric Name | Value | Unit |
|----------|------------|-------|------|
| Sales Performance | Avg Sales Rep Productivity | 2.5 | Million USD/Rep |
| Market Access | Market Penetration Rate | 42.5 | Percentage |

**Database Schema**:
```javascript
{
  id: "auto-generated",
  therapy_area: "Cardiac/Cardiology",
  metric_name: string,
  metric_value: number,
  metric_unit: string,
  category: string,
  last_updated: "December 2025"  // or extract from Excel
}
```

**Import Instructions**:
1. Open Cardiology Commercial Excellence Benchmarks.xlsx
2. For each metric row:
   - Extract category, metric name, value, and unit
   - Make POST request to `tables/benchmarks`

**Sample API Call**:
```javascript
await fetch('tables/benchmarks', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    therapy_area: "Cardiac/Cardiology",
    metric_name: "Average Sales Rep Productivity",
    metric_value: 2.5,
    metric_unit: "Million USD/Rep",
    category: "Sales Performance",
    last_updated: "December 2025"
  })
});
```

---

### 5. hcp_locations
**Source**: Cardiology HCP Location Data.xlsx  
**Purpose**: Healthcare provider location database

**Expected Excel Structure**:
| HCP Name | City | State | Region | Latitude | Longitude | HCP Count |
|----------|------|-------|--------|----------|-----------|-----------|
| Apollo Hospital | Bengaluru | Karnataka | South | 12.9716 | 77.5946 | 45 |

**Database Schema**:
```javascript
{
  id: "auto-generated",
  therapy_area: "Cardiac/Cardiology",
  hcp_name: string,
  city: string,
  state: string,
  region: string,
  latitude: number,   // optional, for map plotting
  longitude: number,  // optional, for map plotting
  hcp_count: number
}
```

**Import Instructions**:
1. Open Cardiology HCP Location Data.xlsx
2. For each HCP location:
   - Extract all location details
   - If coordinates aren't in Excel, you may need to geocode cities
   - Make POST request to `tables/hcp_locations`

**Sample API Call**:
```javascript
await fetch('tables/hcp_locations', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    therapy_area: "Cardiac/Cardiology",
    hcp_name: "Apollo Hospital",
    city: "Bengaluru",
    state: "Karnataka",
    region: "South",
    latitude: 12.9716,
    longitude: 77.5946,
    hcp_count: 45
  })
});
```

**Notes on Location Data**:
- If Excel doesn't contain latitude/longitude, you can:
  - Use a geocoding service to get coordinates
  - Or set them to 0 and the map will still work (just without precise markers)
- Region should be one of: North, South, East, West, Central
- State names should match those in the India map SVG

---

## Import Process

### Option 1: Manual API Calls (Small Dataset)
Use the browser console or a tool like Postman to make API calls for each row.

### Option 2: JavaScript Import Script (Recommended)
Create a script to automate the import:

```javascript
// Example: Import therapy areas
async function importTherapyAreas(excelData) {
  for (const row of excelData) {
    try {
      const response = await fetch('tables/therapy_areas', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          therapy_name: row.therapyArea
        })
      });
      
      if (response.ok) {
        console.log(`✓ Imported: ${row.therapyArea}`);
      } else {
        console.error(`✗ Failed: ${row.therapyArea}`);
      }
    } catch (error) {
      console.error(`Error importing ${row.therapyArea}:`, error);
    }
  }
}
```

### Option 3: Bulk Import Tool
Create an HTML page with file upload functionality:

```html
<input type="file" id="fileInput" accept=".xlsx">
<button onclick="processFile()">Import Data</button>

<script src="https://cdn.sheetjs.com/xlsx-latest/package/dist/xlsx.full.min.js"></script>
<script>
async function processFile() {
  const file = document.getElementById('fileInput').files[0];
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
  const worksheet = workbook.Sheets[workbook.SheetNames[0]];
  const jsonData = XLSX.utils.sheet_to_json(worksheet);
  
  // Process and import jsonData
  // ... call appropriate import function
}
</script>
```

---

## Data Validation Checklist

Before importing, verify:

- [ ] All numeric values are numbers (not strings with commas or symbols)
- [ ] Dates/periods are in consistent format
- [ ] Percentages are stored as numbers (5.2, not "5.2%")
- [ ] Text values don't have extra whitespace
- [ ] Required fields are not empty
- [ ] Therapy area names match exactly across all tables
- [ ] State names match those in the map SVG

---

## Common Issues and Solutions

### Issue: Numbers imported as strings
**Solution**: Parse with `parseFloat()` or `Number()` before importing

### Issue: Percentage symbols in data
**Solution**: Remove "%" and parse as number
```javascript
const value = parseFloat(row.value.replace('%', ''));
```

### Issue: Date format inconsistency
**Solution**: Standardize to "YYYY QX" for quarters, "YYYY" for years

### Issue: Missing coordinates for cities
**Solution**: Use a geocoding service or manually add major city coordinates

### Issue: Duplicate entries
**Solution**: Check for duplicates before importing, or use PUT/PATCH to update

---

## Testing After Import

After importing data, verify:

1. **Therapy Areas**: Dropdown shows all imported therapies
2. **Market Size Chart**: Displays correct trend line
3. **Market Share Chart**: Shows all companies with correct percentages
4. **Benchmarks**: All metrics display with proper formatting
5. **HCP Database**: Search returns results, map shows markers

---

## Sample Data Already Loaded

The app comes with sample data for "Cardiac/Cardiology":
- 8 therapy areas
- 8 quarters of market size data (2023 Q1 - 2024 Q4)
- 5 companies' market share
- 6 benchmark metrics
- 8 HCP locations across India

You can use this as a reference for data format and structure.

---

## Need Help?

If you encounter issues during import:
1. Check browser console for error messages
2. Verify API endpoint responses
3. Ensure data format matches schema exactly
4. Test with a small sample first before bulk import

---

**Last Updated**: December 2025  
**Version**: 1.0.0
