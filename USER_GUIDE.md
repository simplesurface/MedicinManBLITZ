# Market Monitoring App - User Guide

## Quick Start Guide

Welcome to the Market Monitoring App! This guide will help you navigate and use all the features of the application.

## Interface Overview

The application consists of four main areas:

1. **Header** - Therapy area search and selection
2. **Title Bar** - Current therapy area display
3. **Left Sidebar** - Market Snapshot with charts
4. **Main Content Area** - Three tabs (Reports, Benchmarks, HCP Database)

---

## 1. Selecting a Therapy Area

### How to Change Therapy Areas:

1. **Click** the search box at the top of the page that says "Therapy Area..."
2. A dropdown will appear showing all available therapy areas
3. **Option A**: Type to filter the list (e.g., type "card" to find Cardiology)
4. **Option B**: Scroll through the dropdown list
5. **Click** on your desired therapy area
6. The entire dashboard will update with data for that therapy

**Available Therapy Areas:**
- Cardiac/Cardiology (default)
- Oncology
- Neurology
- Diabetes
- Respiratory
- Immunology
- Gastroenterology
- Dermatology

---

## 2. Market Snapshot (Left Sidebar)

### Market Size and Growth Chart

This dual-axis line chart shows:
- **Blue line**: Market size in Million USD (left axis)
- **Grey line**: Growth rate percentage (right axis)
- **Time period**: Quarterly data from 2023 Q1 to 2024 Q4

**How to use:**
- Hover over data points to see exact values
- Use the "Year/Qtr" dropdown to filter by time period
- The chart automatically updates when you change therapy areas

### Market Shares Chart

This doughnut chart displays:
- Market share distribution among top companies
- Percentage breakdown
- Color-coded segments

**How to use:**
- Hover over segments to see company name and exact percentage
- Click legend items to show/hide specific companies
- Data reflects the latest quarter (2024 Q4)

---

## 3. Reports Tab

### Purpose
Search and view HCP (Healthcare Provider) reports by location.

### How to Use:

1. **Click** the "Reports" tab (default active tab)
2. **Type** a location in the search box:
   - City name (e.g., "Bengaluru", "Mumbai")
   - State name (e.g., "Karnataka", "Maharashtra")
   - Region name (e.g., "South", "North")
3. Results appear automatically after you stop typing
4. Each result shows:
   - Healthcare facility name
   - City and state
   - Number of HCPs at that location

**Tips:**
- Search is case-insensitive
- Partial matches work (e.g., "Beng" will find "Bengaluru")
- Leave blank to see placeholder message

---

## 4. Benchmarks Tab

### Purpose
View commercial excellence benchmark metrics for the selected therapy area.

### How to Use:

1. **Click** the "Benchmarks" tab
2. View metric cards organized by category
3. Each card displays:
   - **Category** (top, uppercase grey text)
   - **Metric Name** (bold)
   - **Value** (large number)
   - **Unit** (below value)

### Available Metrics:

**Sales Performance**
- Average Sales Rep Productivity (Million USD/Rep)

**Market Access**
- Market Penetration Rate (Percentage)

**HCP Relations**
- HCP Engagement Score (0-10 scale)

**Clinical Metrics**
- Average Treatment Duration (Months)

**Patient Outcomes**
- Patient Adherence Rate (Percentage)

**Digital Engagement**
- Digital Adoption Rate (Percentage)

**Note:** All benchmarks were last updated in December 2025

---

## 5. HCP Database Tab

### Purpose
Explore healthcare provider locations across India with an interactive map.

### Layout:
- **Left side**: Search results list
- **Right side**: Interactive India map

### How to Use the Search:

1. **Click** the "HCP Database" tab
2. **Type** in the search box:
   - City (e.g., "Delhi", "Hyderabad")
   - State (e.g., "Telangana", "West Bengal")
   - Region (e.g., "East", "West")
3. Results update automatically
4. The search title shows: "Results for '[your search]'"

### How to Use the Map:

**Interactive Features:**
- **Colored states**: States with HCP data are highlighted in blue
- **Grey states**: No data available for selected therapy
- **Red circles**: Represent HCP locations
  - Circle size = number of HCPs at that location
  - Hover over circles to see details
- **Click states**: Clicking a state automatically searches for HCPs in that state

**State Coverage:**
The map includes all major Indian states:
- North: Delhi, Punjab, Haryana, Uttar Pradesh, Uttarakhand
- South: Karnataka, Tamil Nadu, Kerala, Telangana, Andhra Pradesh
- East: West Bengal, Odisha, Bihar
- West: Maharashtra, Gujarat, Rajasthan, Goa
- Central: Madhya Pradesh, Chhattisgarh

---

## Tips for Best Experience

### Performance Tips:
- Search fields use a 500ms delay to avoid excessive API calls
- Charts are responsive and work on all screen sizes
- The app works best on modern browsers (Chrome, Firefox, Safari, Edge)

### Navigation Tips:
- Use the therapy area selector to switch between different markets
- Each tab maintains its own search state
- Edit buttons (pencil icons) are currently placeholders for future functionality

### Data Understanding:
- All data is filtered by the currently selected therapy area
- Market data updates quarterly
- Benchmarks update monthly
- HCP database is continuously updated

---

## Mobile Usage

The app is fully responsive for mobile devices:
- On smaller screens, the sidebar moves below the main content
- Tabs become scrollable horizontally if needed
- Charts adapt to available screen width
- Touch gestures work for all interactions

---

## Keyboard Shortcuts

- **Tab**: Navigate between interactive elements
- **Enter**: Select highlighted dropdown option
- **Esc**: Close therapy area dropdown
- **Ctrl+F**: Browser find (works on all text content)

---

## Troubleshooting

### Charts not displaying?
- Check that Chart.js is loaded (check browser console)
- Ensure data is available for the selected therapy area
- Try refreshing the page

### Search not working?
- Make sure you're typing at least one character
- Wait 500ms after typing for results to appear
- Check that data exists for your search term

### Map not interactive?
- Ensure JavaScript is enabled in your browser
- Try clicking directly on state boundaries
- Check browser console for any errors

---

## Data Sources

The application uses data from:
1. Therapy Area.xlsx - List of therapy areas
2. Cardiology Market Size and Growth.xlsx - Market data
3. Cardiology Commercial Excellence Benchmarks.xlsx - Benchmark metrics
4. Cardiology HCP Location Data.xlsx - Healthcare provider locations

---

## Getting Help

For technical support or questions:
1. Check the README.md file for technical documentation
2. Review browser console for error messages
3. Ensure all required data tables are populated

---

**Version**: 1.0.0  
**Last Updated**: December 2025
