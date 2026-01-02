# 📊 Chart Legend Filtering - Visual Guide

## How It Works

### Before Clicking (All Segments Visible)

```
Market Size and Growth Chart
┌────────────────────────────────────────────────────────┐
│                                                        │
│  ₹8,000 ├─────────────────────────────────────── ●    │
│         │                                    ●──────── Total Market
│  ₹7,000 ├──────────────────●──────●──────●             │
│         │                                              │
│  ₹6,000 ├─────────────●────────────────────────        │
│         │                                              │
│  ₹5,000 ├──────●──────────────────────────────         │
│         │                                              │
│  ₹4,000 ├─●────────────────────────────────────        │
│         │                                              │
│  ₹3,000 ├──────────────────────────────────────  ●     Hypertension & HF
│         │                                    ●─────────│
│  ₹2,000 ├──────────────────────────────────────  ●     Lipid Management
│         │                              ●─────────────  │
│  ₹1,000 ├──────────────────────────────────────  ●     Antiplatelet
│         │                        ●───────────────────  │
│    ₹500 ├──────────────────────────────────────  ●     Antianginal
│         │                  ●───────────────────────    │
│         │            ●─────────────────────────────    Beta Blockers
│         │      ●───────────────────────────────────    Cardiac Others
│         └──────┬──────┬──────┬──────┬──────┬─────     │
│           Q1-23  Q2-23  Q3-23  Q4-23  Q1-24  Q2-24    │
└────────────────────────────────────────────────────────┘

Legend (Click to toggle):
■ Cardiac/Cardiology - Others  ■ Beta Blockers & Rate Control
■ Antianginal & Ischemic       ■ Antiplatelet & Anticoagulants
■ Lipid Management             ■ Hypertension & Heart Failure
▪ Total Market (dashed)
```

### After Clicking "Total Market" (Hidden)

```
Market Size and Growth Chart
┌────────────────────────────────────────────────────────┐
│                                                        │
│  ₹3,000 ├──────────────────────────────────────  ●     Hypertension & HF
│         │                                    ●─────────│  ← Y-axis rescaled
│  ₹2,700 ├──────────────────────────────────────        │     automatically!
│         │                                              │
│  ₹2,400 ├──────────────────────────────────────        │
│         │                                              │
│  ₹2,100 ├──────────────────────────────────────  ●     Lipid Management
│         │                              ●─────────────  │
│  ₹1,800 ├──────────────────────────────────────        │
│         │                                              │
│  ₹1,500 ├──────────────────────────────────────        │
│         │                                              │
│  ₹1,200 ├──────────────────────────────────────  ●     Antiplatelet
│         │                        ●───────────────────  │
│    ₹900 ├──────────────────────────────────────        │
│         │                                              │
│    ₹600 ├──────────────────────────────────────  ●     Antianginal
│         │                  ●───────────────────────    │
│    ₹300 ├──────────────────────────────────────        │
│         │            ●─────────────────────────────    Beta Blockers
│         │      ●───────────────────────────────────    Cardiac Others
│         └──────┬──────┬──────┬──────┬──────┬─────     │
│           Q1-23  Q2-23  Q3-23  Q4-23  Q1-24  Q2-24    │
└────────────────────────────────────────────────────────┘

Legend (Click to toggle):
■ Cardiac/Cardiology - Others  ■ Beta Blockers & Rate Control
■ Antianginal & Ischemic       ■ Antiplatelet & Anticoagulants
■ Lipid Management             ■ Hypertension & Heart Failure
□ Total Market (dashed) ← HIDDEN
```

### After Hiding Multiple Large Segments (Zoomed View)

```
Market Size and Growth Chart (Focus Mode)
┌────────────────────────────────────────────────────────┐
│                                                        │
│    ₹600 ├──────────────────────────────────────  ●     │
│         │                                    ●──────── Antianginal
│    ₹580 ├──────────────────────────────────────        │  ← Y-axis shows
│         │                                              │     only visible
│    ₹560 ├──────────────────────────────────────        │     segments now!
│         │                                              │
│    ₹540 ├──────────────────────────────────────  ●     │
│         │                        ●───────────────────  │
│    ₹520 ├──────────────────────────────────────        │
│         │                                              │
│    ₹500 ├──────────────────────────────────────  ●     Beta Blockers
│         │                  ●───────────────────────    │
│    ₹480 ├──────────────────────────────────────        │
│         │                                              │
│    ₹460 ├──────────────────────────────────────  ●     │
│         │            ●─────────────────────────────    │
│    ₹440 ├──────────────────────────────────────        │
│         │                                              │
│    ₹420 ├──────────────────────────────────────  ●     Cardiac Others
│         │      ●───────────────────────────────────    │
│         └──────┬──────┬──────┬──────┬──────┬─────     │
│           Q1-23  Q2-23  Q3-23  Q4-23  Q1-24  Q2-24    │
└────────────────────────────────────────────────────────┘

Legend (Click to toggle):
■ Cardiac/Cardiology - Others  ■ Beta Blockers & Rate Control
■ Antianginal & Ischemic       □ Antiplatelet (HIDDEN)
□ Lipid Management (HIDDEN)    □ Hypertension & HF (HIDDEN)
□ Total Market (HIDDEN)
```

## 🎯 Step-by-Step Example

### Scenario: Analyzing Small Segments

**Goal**: Compare growth trends of Cardiac Others vs Beta Blockers without larger segments cluttering the view.

#### Step 1: Initial View
- All 7 segments visible (6 market segments + Total Market)
- Y-axis ranges from ₹0 to ₹8,500 Cr
- Small segments (₹400-600 Cr) appear as thin lines at bottom

#### Step 2: Hide Total Market
- Click "Total Market" in legend
- Y-axis rescales to ₹0 to ₹3,100 Cr
- Individual segments more visible

#### Step 3: Hide Large Segments
- Click "Hypertension & Heart Failure" → Hide
- Click "Lipid Management" → Hide  
- Click "Antiplatelet & Anticoagulants" → Hide

#### Step 4: Focused View
- Y-axis now shows ₹400 to ₹650 Cr
- Only 3 segments visible (Cardiac Others, Beta Blockers, Antianginal)
- Growth trends clearly visible
- Easy to compare segment performance

## 📱 User Interface

### Legend Appearance

**Normal State (Segment Visible)**:
```
■ Hypertension & Heart Failure
  ^
  └── Solid colored box, normal opacity
```

**Hidden State (Segment Hidden)**:
```
□ Hypertension & Heart Failure
  ^
  └── Hollow box or grayed out (Chart.js default)
```

### Click Interaction

```
1. Hover over legend item
   ┌──────────────────────────┐
   │ ■ Lipid Management       │ ← Cursor changes to pointer
   └──────────────────────────┘

2. Click legend item
   ┌──────────────────────────┐
   │ □ Lipid Management       │ ← Box becomes hollow/gray
   └──────────────────────────┘
   + Line disappears from chart
   + Y-axis rescales immediately

3. Click again
   ┌──────────────────────────┐
   │ ■ Lipid Management       │ ← Box becomes solid again
   └──────────────────────────┘
   + Line reappears on chart
   + Y-axis rescales to include this data
```

## 🎨 Visual Examples

### Use Case 1: Presentation Mode
**Scenario**: Presenting to stakeholders about Lipid Management segment

**Action**: Hide all segments except "Lipid Management" and "Total Market"

**Result**:
```
Chart shows:
- Clear comparison of Lipid Management vs Total Market
- Y-axis optimized for these two lines
- Clean, focused view for presentation
- Easy to see relative growth trends
```

### Use Case 2: Competitive Analysis
**Scenario**: Compare three anticoagulant-related segments

**Action**: Show only:
- Antianginal & Ischemic Heart Disease
- Antiplatelet & Anticoagulants
- Beta Blockers & Rate Control

**Result**:
```
Chart shows:
- Three segments with similar market sizes
- Y-axis scaled to ₹350-1,200 Cr range
- Clear visualization of growth differences
- Easy identification of fastest-growing segment
```

### Use Case 3: Trend Analysis
**Scenario**: Identify if small segments are growing faster than large ones

**Action**: 
1. View all segments (notice Total Market growth: ~20% over 2 years)
2. Hide Total Market and large segments
3. Focus on small segments (₹400-600 Cr range)

**Result**:
```
Observation:
- Small segments growing at 30-35% (faster than total market)
- Clear visualization without Total Market dominating view
- Y-axis scaled appropriately for analysis
```

## 💡 Pro Tips

### Tip 1: Quick Zoom on Small Segments
```
Hide: Total Market + Top 2-3 largest segments
Result: Instant zoom view of smaller segments
```

### Tip 2: Comparative Analysis
```
Show: Only 2-3 related segments
Result: Direct comparison without distractions
```

### Tip 3: Reset View
```
Click: All hidden segments to show them again
OR: Refresh page to start fresh
```

### Tip 4: Export Chart
```
1. Hide unwanted segments
2. Expand chart to full width (⛶ button)
3. Take screenshot for presentation
4. Y-axis will be perfectly scaled!
```

## 🔍 Before & After Comparison

### Without Legend Filtering (Old Behavior)
```
❌ Total Market line dominates entire chart
❌ Small segments appear as thin lines at bottom
❌ Hard to see growth trends of ₹400-600 Cr segments
❌ Y-axis fixed at ₹0-8,500 Cr regardless of focus
❌ Manual zooming or separate charts needed
```

### With Legend Filtering (New Behavior)
```
✅ Click legend to hide dominant segments
✅ Y-axis automatically rescales to visible data
✅ Clear view of small segment trends
✅ Flexible analysis without page reload
✅ Interactive exploration built into chart
✅ Perfect for presentations and analysis
```

## 📊 Real-World Example

### Cardiac Market Analysis

**Initial View** (All segments visible):
- Total Market: ₹4,440 Cr (Q1-2023) → ₹8,500 Cr (Q4-2024)
- Y-axis range: ₹0 - ₹9,000 Cr
- Small segments barely visible

**After hiding Total Market**:
- Y-axis range: ₹0 - ₹3,000 Cr (67% smaller range)
- Individual segments now prominent
- Easier to see quarterly fluctuations

**After hiding top 3 segments** (Focus on bottom 3):
- Y-axis range: ₹400 - ₹650 Cr (93% smaller range!)
- Growth trends clearly visible
- Easy to identify fastest-growing small segment

**Insight Discovered**:
- Small segments (₹400-600 Cr) growing at 32% annually
- Faster than total market growth (20% annually)
- Would be hard to notice without legend filtering!

---

## 🎯 Summary

The legend filtering feature transforms the Market Size and Growth chart from a **static visualization** into an **interactive analysis tool**. By clicking legend items, users can:

1. **Focus** on specific segments
2. **Compare** related market areas
3. **Identify** trends in small segments
4. **Present** data clearly to stakeholders
5. **Explore** data without technical knowledge

All with automatic y-axis rescaling that ensures data is always optimally displayed.

---

**Last Updated**: December 25, 2025  
**Feature Status**: ✅ Live in production  
**Test Page**: `test-legend-click.html`
