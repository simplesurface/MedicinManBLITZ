# Therapy Area Management - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### What You'll Learn
- How to add your first therapy area
- How to check existing therapy areas
- How to edit a therapy area name
- How to safely delete a therapy area

---

## Step 1: Access the Tool (30 seconds)

1. Log in to **Admin Dashboard**
2. Find the **"Quick Actions"** section
3. Click **"Manage Therapy Areas"** button

**Alternative**: Admin Dashboard → Left Sidebar → "Advanced Therapy Areas"

---

## Step 2: View Existing Therapy Areas (30 seconds)

You'll see a list of all current therapy areas with:
- **Therapy Area Name**
- **Total Records** (how many data points are associated)
- **Breakdown by Category** (Market Data, Benchmarks, HCP Locations)

**Example Display**:
```
Cardiac/Cardiology
Total Records: 2,895
- Market Data: 162
- Benchmarks: 248  
- HCP Locations: 30
- Reports: 5
```

---

## Step 3: Add Your First Therapy Area (2 minutes)

### Scenario: Adding "Oncology"

1. Click **"Add New Therapy Area"** (big blue button at top)

2. **Enter the name**: "Oncology"
   - Can use: Letters, numbers, spaces, `/`, `-`, `&`
   - Length: 3-100 characters
   - Example valid names:
     - ✅ "Oncology"
     - ✅ "Diabetes & Endocrinology"
     - ✅ "Gastroenterology/GI"

3. **Review the warning box**:
   - "New therapy areas will appear in all dropdowns"
   - This is normal - means it will be available platform-wide

4. Click **"Save Therapy Area"**

5. **Success!** ✅
   - Green message confirms creation
   - Therapy area now appears in the list
   - Available in User Dashboard dropdown
   - Ready for data uploads and report assignments

### What to Do Next?

After creating "Oncology":
- **Upload Market Data**: Admin Dashboard → Data Upload → Market Data tab
- **Add HCP Locations**: Admin Dashboard → HCP Locations → Add Location
- **Assign Reports**: Admin Dashboard → Reports → Edit → Select "Oncology"
- **Add Benchmarks**: Upload benchmark data via data management tools

---

## Step 4: Edit a Therapy Area (2 minutes)

### Scenario: Renaming "Cardiology" to "Cardiac/Cardiology"

1. Find **"Cardiology"** in the therapy area list

2. Click the **blue Edit button** (pencil icon)

3. **Change the name**: "Cardiac/Cardiology"

4. **Check the record count**:
   - Example: "Total Records: 2,895"
   - All these records will be updated automatically

5. Click **"Save Therapy Area"**

6. **Wait for cascade update**:
   - Progress modal appears
   - Shows: "Updating name across all data tables..."
   - Progress bar fills up
   - Example: "1,245 / 2,895 records processed (43%)"

7. **Success!** ✅
   - All 2,895 records now use "Cardiac/Cardiology"
   - User dropdown updated automatically
   - No manual fixes needed

### ⏱️ How Long Does This Take?

- **Small** (<500 records): Instant
- **Medium** (500-2000 records): 30-60 seconds
- **Large** (2000+ records): 1-5 minutes

---

## Step 5: Delete a Therapy Area (2 minutes)

### ⚠️ Important: Two Deletion Options

#### Option A: Delete Therapy Area Only (Safer)
- Removes therapy area from dropdowns
- **Keeps all data** (market data, benchmarks, etc.)
- Data becomes "orphaned" but remains in database
- **Use when**: Might reassign data later

#### Option B: Delete Everything (Destructive)
- Removes therapy area from dropdowns
- **DELETES ALL ASSOCIATED DATA**
- Permanent and irreversible
- **Use when**: Complete cleanup needed

### Scenario: Deleting a Test Therapy Area

1. Find **"Test Therapy Area"** in the list

2. Click the **red Delete button** (trash icon)

3. **Review the delete modal**:
   - Shows therapy area name
   - Lists associated records
   - Red warning box highlights impact

4. **Choose your option**:
   - ☐ **Unchecked** (default): Keep data, delete therapy area only
   - ☑ **Checked**: Delete therapy area AND all data

5. **Confirm**:
   - ☑ Check "I understand this action is permanent"

6. Click **"Delete Therapy Area"**

7. **Wait for deletion** (progress modal shows status)

8. **Done!** Therapy area removed

---

## Common Tasks

### Task 1: Check How Many Records a Therapy Area Has

1. Open Therapy Area Manager
2. Find the therapy area
3. Look at **"Total Records"** number
4. Click **"View detailed breakdown"** to see per-table counts

### Task 2: Find Out Which Tables Have Data

Expand the **"View detailed breakdown"** section to see:
```
market_size_growth: 132
market_subsegments: 30
benchmarks: 45
hcp_locations: 30
reports: 5
(other tables): 0
```

### Task 3: Rename Multiple Therapy Areas

**Repeat these steps for each therapy area**:
1. Click Edit button
2. Change name
3. Save and wait for cascade update
4. Move to next therapy area

**Tip**: Do this during off-peak hours if datasets are large!

### Task 4: Add Multiple Therapy Areas at Once

**Click "Add New Therapy Area" repeatedly**:
1. Add "Oncology" → Save
2. Add "Diabetes" → Save
3. Add "Respiratory" → Save
4. Add "Neurology" → Save

Each takes ~5 seconds since no data exists yet.

---

## Best Practices for Beginners

### ✅ Do This

1. **Start with a test therapy area**
   - Name: "Test Therapy Area"
   - Practice adding, editing, deleting
   - No real data at risk

2. **Use descriptive names**
   - Good: "Diabetes & Endocrinology"
   - Bad: "D&E", "Other", "Misc"

3. **Check statistics before editing/deleting**
   - Always review "Total Records" count
   - Understand the impact first

4. **Plan your naming convention**
   - Decide on format: "Area" vs "Area & Subarea"
   - Be consistent across all therapy areas

### ❌ Don't Do This

1. **Don't delete therapy areas with data** (unless you mean to)
2. **Don't use vague names** like "Other" or "Miscellaneous"
3. **Don't create duplicates** (check existing list first)
4. **Don't rush through warnings** - read them carefully!

---

## Troubleshooting Quick Fixes

### Problem: "Therapy area already exists"
**Fix**: Choose a different name or check if someone already created it

### Problem: "Name too short"
**Fix**: Must be at least 3 characters (e.g., "GI" won't work, use "GI/Gastroenterology")

### Problem: "Invalid characters"
**Fix**: Remove special symbols like `!`, `@`, `#`, `$`, etc. Use only letters, numbers, spaces, `/`, `-`, `&`

### Problem: Can't see new therapy area in dropdown
**Fix**: Hard refresh browser: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)

### Problem: Edit operation stuck
**Fix**: Wait patiently - large datasets take time. Check progress bar for movement.

---

## Next Steps

After mastering the basics:

1. **Read the full guide**: [THERAPY_AREA_MANAGEMENT_GUIDE.md](./THERAPY_AREA_MANAGEMENT_GUIDE.md)
2. **Understand dependencies**: [THERAPY_AREA_DEPENDENCIES_ANALYSIS.md](./THERAPY_AREA_DEPENDENCIES_ANALYSIS.md)
3. **Upload data**: Admin Dashboard → Data Upload
4. **Assign reports**: Admin Dashboard → Reports Management
5. **Add HCP locations**: Admin Dashboard → HCP Locations

---

## Quick Reference Card

| Action | Time | Reversible? | Risk Level |
|--------|------|-------------|------------|
| Add new therapy area | 5 sec | Yes | ✅ Low |
| Edit name (no data) | 5 sec | Yes | ✅ Low |
| Edit name (with data) | 1-5 min | Yes | ⚠️ Medium |
| Delete (keep data) | 1-3 min | Partial | ⚠️ Medium |
| Delete (remove data) | 3-10 min | **NO** | 🚨 High |

---

## Help & Support

- **This Guide**: Quick start for beginners
- **Full Guide**: [THERAPY_AREA_MANAGEMENT_GUIDE.md](./THERAPY_AREA_MANAGEMENT_GUIDE.md)
- **Technical Docs**: [THERAPY_AREA_DEPENDENCIES_ANALYSIS.md](./THERAPY_AREA_DEPENDENCIES_ANALYSIS.md)
- **Issues**: Contact platform administrator

---

**You're ready!** Start by adding a test therapy area and exploring the interface. The tool is designed to be safe and user-friendly with multiple confirmations for destructive operations.

**Last Updated**: December 11, 2024
