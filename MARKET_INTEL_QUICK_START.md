# Market Intel - Quick Start Guide

**Last Updated:** December 17, 2025

---

## 🎯 What Changed?

The **Market Snapshot** has been transformed into **Market Intel** and moved from the sidebar to its own tab with these key improvements:

### For Users
- ✅ **Bigger Charts:** ~3-4x more space for data visualization
- ✅ **Quarterly Insights:** Commentary with key takeaways next to charts
- ✅ **First Tab:** Market Intel is now the default view when you log in
- ✅ **Better Layout:** 2:1 split between charts and commentary

### For Administrators
- ✅ **Commentary Manager:** New tool to add quarterly insights
- ✅ **Simple Editor:** Easy-to-use form with HTML support
- ✅ **Version Tracking:** See who updated and when

---

## 📊 For Users: Viewing Market Intel

### Step 1: Access the Tab
1. Log into the dashboard
2. **Market Intel tab is already active** (first tab)
3. You'll see two main sections:
   - **Market Size & Growth** - Trend analysis over time
   - **Market Shares** - Competitive positioning by period

### Step 2: Explore the Data
```
┌─────────────────────────────────────────────────┐
│ Market Size & Growth                            │
│ ┌──────────────────────┬───────────────────┐   │
│ │                      │ Key Insights      │   │
│ │   [Line Chart]       │                   │   │
│ │   400px height       │ • Growth trends   │   │
│ │   Multiple segments  │ • Key drivers     │   │
│ │                      │ • Quarterly notes │   │
│ └──────────────────────┴───────────────────┘   │
└─────────────────────────────────────────────────┘
```

### Step 3: Interact with Charts
- **Toggle Views:** Click "Quarterly" or "Yearly" buttons
- **Select Period:** Use dropdown for Market Shares specific period
- **Expand View:** Click expand button (top-right) for full-screen
- **Switch Therapy:** Use dropdown in header to change therapy area

### Step 4: Read Commentary
- Commentary appears in the right panel
- Updated quarterly with fresh insights
- Includes:
  - Market trends and analysis
  - Key growth drivers
  - Competitive dynamics
  - Strategic observations

---

## 🛠️ For Administrators: Managing Commentary

### Quick Access
```
Admin Dashboard 
  → Market Intel Commentary (sidebar)
    → Open Market Intel Manager
```

### Step-by-Step Guide

#### 1. Open the Manager
- Go to **Admin Dashboard**
- Click **"Market Intel Commentary"** in left sidebar
- Click **"Open Market Intel Manager"** button

#### 2. Select What to Edit
- **Therapy Area:** Choose from dropdown (e.g., "Cardiac/Cardiology")
- **Section:** Choose either:
  - Market Size & Growth
  - Market Shares
- Click **"Load Commentary"**

#### 3. Edit the Commentary
- Write or paste your insights in the text area
- Use HTML formatting for better presentation:
  ```html
  <p><strong>Q4 2024 Highlights:</strong></p>
  <ul>
    <li>Market grew 15% YoY</li>
    <li>New entrants gained 8% share</li>
    <li>Regional expansion in South</li>
  </ul>
  ```

#### 4. Save Your Work
- Click **"Save Commentary"**
- Success modal confirms save
- Timestamp updates automatically
- Changes appear immediately on user dashboard

---

## 💡 Commentary Writing Tips

### Structure Your Insights
```html
<p><strong>Quarter/Year Summary:</strong></p>
<ul>
  <li>Key metric 1 with percentage/number</li>
  <li>Key metric 2 with comparison</li>
  <li>Notable trend or change</li>
</ul>
<p><em>Outlook:</em> Brief forward-looking statement.</p>
```

### HTML Tags You Can Use
- `<p>` - Paragraphs
- `<strong>` - Bold text
- `<em>` - Italic text
- `<ul>` + `<li>` - Bullet lists
- `<ol>` + `<li>` - Numbered lists

### Best Practices
- ✅ Keep it concise (3-5 key points)
- ✅ Use numbers and percentages
- ✅ Include year-over-year comparisons
- ✅ Highlight significant changes
- ✅ Update quarterly or when data changes
- ❌ Avoid jargon without explanation
- ❌ Don't include raw data dumps
- ❌ Skip commentary if no insights to share

---

## 🔍 Troubleshooting

### Commentary Not Showing?
1. Check if therapy area is selected correctly
2. Verify commentary was saved (check timestamp)
3. Refresh the page
4. Check browser console for errors

### Charts Not Rendering?
1. Verify market data exists for therapy area
2. Check if quarterly/yearly data is available
3. Try switching between Quarterly/Yearly views
4. Use expand button to force re-render

### Can't Access Manager?
1. Verify you have admin role
2. Check authentication status
3. Clear browser cache
4. Try incognito/private window

---

## 📱 Mobile & Tablet View

### Responsive Behavior
- **Desktop:** Side-by-side chart and commentary
- **Tablet:** Stacked layout (chart above commentary)
- **Mobile:** Single column, optimized controls

### Tips for Mobile
- Rotate to landscape for better chart viewing
- Swipe between tabs
- Tap expand button for full-screen charts
- Use pinch-to-zoom on charts

---

## 🎓 Example Commentary

### Market Size & Growth
```html
<p><strong>Q3 2024 Performance:</strong></p>
<ul>
  <li>Total market reached ₹15,240 Crores (12% YoY growth)</li>
  <li>Premium segment led growth at 18% YoY</li>
  <li>Rural markets showed 9% growth acceleration</li>
  <li>New product launches contributed 3% incremental growth</li>
</ul>
<p><em>Key Insight:</em> Momentum expected to continue in Q4 2024 
with seasonal demand pickup and expanded distribution reach.</p>
```

### Market Shares
```html
<p><strong>Q3 2024 Competitive Landscape:</strong></p>
<ul>
  <li>Leader maintained 34% share (down 2 pts from Q2)</li>
  <li>Challenger gained 3 pts to reach 28% share</li>
  <li>New entrants collectively at 12% (up from 9%)</li>
  <li>Market consolidation continues in top 3 players</li>
</ul>
<p><em>Trend Watch:</em> Shift toward premium positioning 
and regional brand strategies reshaping competitive dynamics.</p>
```

---

## 🚀 Next Steps

### For Users
1. Explore the new Market Intel tab
2. Compare Quarterly vs Yearly views
3. Read commentary for context on trends
4. Use expand feature for presentations
5. Switch therapy areas to compare

### For Administrators
1. Review existing market data
2. Add initial commentary for key therapy areas
3. Establish quarterly update schedule
4. Train team on commentary guidelines
5. Monitor user feedback

---

## 📞 Support & Feedback

### Questions?
- Review full documentation: `MARKET_INTEL_TAB_UPDATE.md`
- Check README.md for latest updates
- Contact your system administrator

### Found a Bug?
1. Note the therapy area and section
2. Check browser console for errors
3. Try reproducing in incognito mode
4. Report with screenshots if possible

---

## ✅ Quick Checklist

### User Checklist
- [ ] Can see Market Intel as first tab
- [ ] Charts display correctly
- [ ] Can toggle Quarterly/Yearly views
- [ ] Commentary appears (if available)
- [ ] Expand button works
- [ ] Therapy switching updates content

### Admin Checklist
- [ ] Can access Market Intel Manager
- [ ] Therapy areas populate correctly
- [ ] Can load existing commentary
- [ ] Can save new commentary
- [ ] Timestamp updates properly
- [ ] Changes reflect on dashboard

---

**Ready to Go!** 🎉

Start by exploring the Market Intel tab, and administrators can begin adding quarterly insights using the Market Intel Manager.

For detailed technical documentation, see [MARKET_INTEL_TAB_UPDATE.md](./MARKET_INTEL_TAB_UPDATE.md)
