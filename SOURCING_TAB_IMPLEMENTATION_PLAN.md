# Sourcing Tab Implementation Plan

## ✅ IMPLEMENTATION COMPLETE (Dec 24, 2025)

This document outlines the implementation plan for the **"Sourcing"** tab in the Market Monitoring (MM) App. **Implementation is now complete.**

**Key Characteristics:**
- **Therapy Area Agnostic**: Unlike other tabs, Sourcing does not filter by therapy area
- **Vendor Directory**: 240 searchable vendors across 10 service segments
- **RFP Templates**: 8 pre-built templates that users can customize and download/email
- **Admin Management**: Full CRUD operations for vendors via Sourcing Manager

## Latest Update (Dec 24, 2025)

**Data Refresh Completed:**
- ✅ Cleared previous 6 vendor records
- ✅ Uploaded 240 vendors from comprehensive JSON dataset
- ✅ Updated service categories from 8 to 10 segments
- ✅ Improved vendor card initials with consistent color-coded hash-based styling
- ✅ Updated JS and CSS to align with new data schema (`vendor_name`, `segments[]`, `phone` fields)

---

## 1. Data Analysis

### 1.1 Vendor Data Structure (from Sourcing_Vendor List.docx)

Based on the uploaded document, vendors are organized by **Service Categories**:

| Service Category | Description |
|------------------|-------------|
| Marketing & Communications | Healthcare/Pharma marketing agencies |
| Digital & Media Services | Digital marketing, media buying |
| Market Research & Analytics | Research firms, data analytics |
| HCP Engagement | KOL management, medical education |
| Field Force Solutions | Sales force training, deployment |
| Event Management | Conferences, CME programs |
| Creative & Design | Brand identity, packaging design |
| Regulatory & Compliance | UCPMP compliance, MLR services |

**Vendor Fields:**
- Company Name
- Website
- Email
- Phone Number(s)
- Service Category (1 or more)
- Description (optional)
- Location/Headquarters
- Key Services (list)

### 1.2 RFP Template Structure (from Sourcing_RFP Templates.docx)

Each RFP template has:

**Template Sections:**
- **A. Background & Objective**: Company overview, RFP goal, compliance context
- **B. Scope of Work**: Channels, deliverables, languages, cadence
- **C. Key Questions**: Category-specific evaluation questions
- **D. Proposal Requirements**: Timeline, format, pricing structure
- **E. Evaluation Criteria**: Scoring rubric
- **F. Terms & Conditions**: Contract terms, confidentiality

**RFP Template Types (aligned to Service Categories):**
1. Marketing & Communications Providers
2. Digital & Media Services
3. Market Research & Analytics
4. HCP Engagement Services
5. Field Force Solutions
6. Event Management
7. Creative & Design Services
8. Regulatory & Compliance Services

---

## 2. Database Schema Design

### 2.1 New Tables Required

#### Table: `sourcing_vendors`

```javascript
{
    id: "uuid",                          // System-generated
    company_name: "MediaMedic Communications",
    website: "https://mediamedichealth.com",
    email: "info@mediamedichealth.com",
    phone_1: "+91 98203 06347",
    phone_2: "+91 7259042748",
    phone_3: null,
    service_category: "Marketing & Communications",  // Primary category
    service_categories: ["Marketing & Communications", "Digital & Media"],  // All categories
    description: "Full-service healthcare marketing agency...",
    headquarters: "Mumbai, India",
    key_services: ["Brand Strategy", "HCP Campaigns", "Digital Marketing"],
    logo_url: null,                      // Optional company logo
    is_verified: true,                   // Admin-verified vendor
    is_active: true,                     // Active/inactive toggle
    display_order: 1,
    notes: "Preferred vendor for cardiac campaigns",  // Admin notes
    created_at: 1703001234567,
    updated_at: 1703001234567
}
```

**Schema Definition:**
```javascript
{
    name: "sourcing_vendors",
    fields: [
        { name: "id", type: "text", description: "Unique identifier" },
        { name: "company_name", type: "text", description: "Company name" },
        { name: "website", type: "text", description: "Company website URL" },
        { name: "email", type: "text", description: "Primary contact email" },
        { name: "phone_1", type: "text", description: "Primary phone number" },
        { name: "phone_2", type: "text", description: "Secondary phone" },
        { name: "phone_3", type: "text", description: "Additional phone" },
        { name: "service_category", type: "text", description: "Primary service category" },
        { name: "service_categories", type: "array", description: "All service categories" },
        { name: "description", type: "text", description: "Company description" },
        { name: "headquarters", type: "text", description: "HQ location" },
        { name: "key_services", type: "array", description: "List of key services" },
        { name: "logo_url", type: "text", description: "Company logo URL" },
        { name: "is_verified", type: "bool", description: "Admin verified" },
        { name: "is_active", type: "bool", description: "Active status" },
        { name: "display_order", type: "number", description: "Sort order" },
        { name: "notes", type: "text", description: "Admin notes" }
    ]
}
```

#### Table: `sourcing_rfp_templates`

```javascript
{
    id: "uuid",
    template_name: "RFP Template — Marketing & Communications",
    service_category: "Marketing & Communications",
    version: "1.0",
    
    // Template content as structured JSON
    content: {
        sections: [
            {
                section_id: "background",
                title: "A. Background & Objective",
                fields: [
                    { field_id: "company_overview", label: "Company Overview", type: "textarea", placeholder: "[your company]", required: true },
                    { field_id: "therapy_areas", label: "Therapy Areas", type: "text", placeholder: "[e.g., Cardiac, Diabetes]" },
                    { field_id: "geographies", label: "Geographies", type: "text", placeholder: "[India states/regions]" },
                    { field_id: "rfp_goal", label: "RFP Goal", type: "select", options: ["Brand Launch", "HCP Campaign", "Patient Program", "Corporate Comms", "Digital Performance"] },
                    { field_id: "compliance_context", label: "Compliance Context", type: "text", placeholder: "UCPMP / internal MLR / pharma code requirements" }
                ]
            },
            {
                section_id: "scope",
                title: "B. Scope of Work",
                fields: [
                    { field_id: "channels", label: "Channels", type: "multiselect", options: ["HCP", "Patient", "Corporate", "Digital", "Social", "CRM", "Email", "KOL Webinars", "On-ground Support"] },
                    { field_id: "deliverables", label: "Deliverables", type: "textarea", placeholder: "[brand identity, campaign concepts, content, media plan...]" },
                    { field_id: "languages", label: "Languages Required", type: "multiselect", options: ["English", "Hindi", "Tamil", "Telugu", "Marathi", "Gujarati", "Bengali", "Kannada", "Malayalam"] },
                    { field_id: "cadence", label: "Expected Cadence", type: "text", placeholder: "[weekly content, monthly campaigns, etc.]" }
                ]
            },
            {
                section_id: "questions",
                title: "C. Key Questions",
                fields: [
                    { field_id: "question_1", label: "Healthcare Expertise", type: "static_text", content: "Describe your experience in healthcare/pharma marketing..." },
                    { field_id: "question_2", label: "Compliance Capabilities", type: "static_text", content: "How do you ensure UCPMP compliance?" }
                ]
            }
        ]
    },
    
    // Email template
    email_subject: "RFP: [Service Category] - [Company Name]",
    email_body_template: "Dear [Vendor Contact],\n\nWe are pleased to invite you to submit a proposal for...",
    
    is_active: true,
    created_at: 1703001234567,
    updated_at: 1703001234567
}
```

**Schema Definition:**
```javascript
{
    name: "sourcing_rfp_templates",
    fields: [
        { name: "id", type: "text", description: "Unique identifier" },
        { name: "template_name", type: "text", description: "Template display name" },
        { name: "service_category", type: "text", description: "Associated service category" },
        { name: "version", type: "text", description: "Template version" },
        { name: "content", type: "text", description: "JSON content structure" },
        { name: "email_subject", type: "text", description: "Default email subject" },
        { name: "email_body_template", type: "text", description: "Email body template" },
        { name: "is_active", type: "bool", description: "Active status" }
    ]
}
```

#### Table: `sourcing_service_categories`

```javascript
{
    id: "uuid",
    category_name: "Marketing & Communications",
    short_name: "Marketing",
    icon_class: "fa-bullhorn",
    color_hex: "#4f46e5",
    description: "Healthcare and pharma marketing agencies",
    display_order: 1,
    is_active: true
}
```

**Schema Definition:**
```javascript
{
    name: "sourcing_service_categories",
    fields: [
        { name: "id", type: "text", description: "Unique identifier" },
        { name: "category_name", type: "text", description: "Full category name" },
        { name: "short_name", type: "text", description: "Short display name" },
        { name: "icon_class", type: "text", description: "Font Awesome icon class" },
        { name: "color_hex", type: "text", description: "Category color" },
        { name: "description", type: "text", description: "Category description" },
        { name: "display_order", type: "number", description: "Sort order" },
        { name: "is_active", type: "bool", description: "Active status" }
    ]
}
```

#### Table: `sourcing_rfp_submissions` (Optional - for tracking)

```javascript
{
    id: "uuid",
    vendor_id: "vendor-uuid",
    template_id: "template-uuid",
    submitted_by: "user@company.com",
    submitted_at: 1703001234567,
    rfp_data: { /* filled form data */ },
    status: "sent",  // draft, sent, responded, closed
    notes: "Follow up on Dec 30"
}
```

---

## 3. Frontend Architecture

### 3.1 User Dashboard - Sourcing Tab

**Location in UI**: New tab in `dashboard.html` after "HCP Database"

```html
<button class="tab-btn" data-tab="sourcing" data-target="sourcingTab">Sourcing</button>
```

**Tab Content Structure:**

```
┌─────────────────────────────────────────────────────────────────────┐
│  SOURCING TAB                                                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌─── Search & Filter Bar ─────────────────────────────────────┐   │
│  │ [🔍 Search vendors...]  [Category ▼] [Verified ▼] [Sort ▼]  │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  ┌─── Category Filter Pills ───────────────────────────────────┐   │
│  │ [All] [Marketing] [Digital] [Research] [HCP] [Field Force]  │   │
│  │ [Events] [Creative] [Regulatory]                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  ┌─── Vendor Cards Grid ───────────────────────────────────────┐   │
│  │                                                               │   │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐         │   │
│  │  │ MediaMedic   │ │ MedTrix      │ │ Cardinal     │         │   │
│  │  │ Communications│ │ Healthcare   │ │ Health       │         │   │
│  │  │              │ │              │ │              │         │   │
│  │  │ [Marketing]  │ │ [Digital]    │ │ [Marketing]  │         │   │
│  │  │ ✓ Verified   │ │ ✓ Verified   │ │              │         │   │
│  │  │              │ │              │ │              │         │   │
│  │  │ 🌐 📧 📞     │ │ 🌐 📧 📞     │ │ 🌐 📧 📞     │         │   │
│  │  │ [Send RFP]   │ │ [Send RFP]   │ │ [Send RFP]   │         │   │
│  │  └──────────────┘ └──────────────┘ └──────────────┘         │   │
│  │                                                               │   │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐         │   │
│  │  │ ...          │ │ ...          │ │ ...          │         │   │
│  │  └──────────────┘ └──────────────┘ └──────────────┘         │   │
│  │                                                               │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  [Load More] or Pagination                                          │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 3.2 RFP Modal (Overlay)

When user clicks "Send RFP" on a vendor card:

```
┌─────────────────────────────────────────────────────────────────────┐
│  [X]                    RFP FOR MEDIAMEDIC COMMUNICATIONS           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Template: [Marketing & Communications ▼]                            │
│                                                                      │
│  ┌─── A. Background & Objective ───────────────────────────────┐   │
│  │                                                               │   │
│  │  Company Overview *                                           │   │
│  │  ┌───────────────────────────────────────────────────────┐   │   │
│  │  │ [Your company name and brief description...]          │   │   │
│  │  └───────────────────────────────────────────────────────┘   │   │
│  │                                                               │   │
│  │  Therapy Areas                                                │   │
│  │  ┌───────────────────────────────────────────────────────┐   │   │
│  │  │ [e.g., Cardiac, Diabetes]                             │   │   │
│  │  └───────────────────────────────────────────────────────┘   │   │
│  │                                                               │   │
│  │  RFP Goal *                                                   │   │
│  │  [Brand Launch ▼]                                             │   │
│  │                                                               │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  ┌─── B. Scope of Work ────────────────────────────────────────┐   │
│  │  ... (collapsible sections)                                   │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  ┌─── Actions ─────────────────────────────────────────────────┐   │
│  │  [Preview PDF]  [Download PDF]  [Send via Email]  [Cancel]   │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 3.3 New JavaScript Module: `js/sourcing.js`

```javascript
// Sourcing Tab Module
const Sourcing = {
    state: {
        vendors: [],
        categories: [],
        templates: [],
        filters: {
            search: '',
            category: 'all',
            verified: 'all'
        },
        selectedVendor: null,
        initialized: false
    },

    // Initialize module
    async initialize() { ... },

    // Load vendors from API
    async loadVendors() { ... },

    // Load categories
    async loadCategories() { ... },

    // Load RFP templates
    async loadTemplates() { ... },

    // Render vendor cards
    renderVendorCards() { ... },

    // Filter vendors
    filterVendors() { ... },

    // Open RFP modal
    openRFPModal(vendorId) { ... },

    // Generate PDF from filled form
    generatePDF() { ... },

    // Send email with RFP
    sendEmail() { ... },

    // Download RFP as Word/PDF
    downloadRFP() { ... }
};
```

### 3.4 New CSS File: `css/sourcing.css`

Styles for:
- Vendor card grid (responsive)
- Category filter pills
- RFP modal overlay
- Form sections with collapsible panels
- Action buttons
- Mobile-responsive layout

---

## 4. Admin Dashboard - Sourcing Manager

### 4.1 New Manager Page: `sourcing-manager.html`

**Features:**
1. **Vendor Management**
   - Add/Edit/Delete vendors
   - Bulk import from CSV/Excel
   - Category assignment
   - Verification toggle

2. **RFP Template Management**
   - Edit template sections
   - Add/remove form fields
   - Preview templates
   - Version control

3. **Category Management**
   - Add/Edit/Delete categories
   - Reorder categories
   - Set category colors/icons

4. **Analytics (Optional)**
   - RFP submission tracking
   - Popular vendors
   - Category usage stats

### 4.2 Admin Navigation Update

Add to `admin-dashboard.html` sidebar:

```html
<a href="sourcing-manager.html" class="nav-item nav-secondary">
    <i class="fas fa-handshake"></i>
    <span>Sourcing Manager</span>
</a>
```

---

## 5. Email Integration Approach

### 5.1 Option A: mailto: Link (Simplest)

```javascript
// Generate mailto link with pre-filled content
function sendEmail(vendor, rfpContent) {
    const subject = encodeURIComponent(`RFP: ${vendor.service_category} Services`);
    const body = encodeURIComponent(rfpContent);
    window.location.href = `mailto:${vendor.email}?subject=${subject}&body=${body}`;
}
```

**Pros**: Works on all devices, no server needed
**Cons**: Limited formatting, user must click "Send" in email client

### 5.2 Option B: Download & Manual Send (Recommended)

```javascript
// Generate PDF/Word document for download
function downloadRFP(format = 'pdf') {
    // Use jsPDF or similar library for PDF
    // Or generate .docx using docx.js
}
```

**Pros**: Full formatting control, professional documents
**Cons**: Extra step for user to attach to email

### 5.3 Option C: Email Service Integration (Future)

If backend email service becomes available:
- SendGrid, Mailgun, or similar
- Requires API key management
- Server-side implementation needed

**Recommendation**: Start with Option B (Download) + Option A (mailto: for quick send)

---

## 6. File Structure

### 6.1 New Files to Create

```
mm-app/
├── css/
│   └── sourcing.css           # Sourcing tab styles (NEW)
│
├── js/
│   └── sourcing.js            # Sourcing module (NEW)
│
├── sourcing-manager.html      # Admin manager (NEW)
│
└── data/
    └── sourcing/
        ├── vendors-seed.json      # Initial vendor data
        ├── categories-seed.json   # Service categories
        └── rfp-templates/
            ├── marketing-comms.json
            ├── digital-media.json
            ├── market-research.json
            ├── hcp-engagement.json
            ├── field-force.json
            ├── event-management.json
            ├── creative-design.json
            └── regulatory-compliance.json
```

### 6.2 Files to Modify

```
dashboard.html          # Add Sourcing tab button and content area
js/app.js              # Initialize Sourcing module
admin-dashboard.html   # Add Sourcing Manager link to sidebar
```

---

## 7. Implementation Phases

### Phase 1: Database & Schema Setup (Day 1)
- [ ] Create `sourcing_service_categories` table schema
- [ ] Create `sourcing_vendors` table schema
- [ ] Create `sourcing_rfp_templates` table schema
- [ ] Seed initial categories data
- [ ] Prepare vendor data from uploaded document

### Phase 2: User Frontend (Days 2-3)
- [ ] Add Sourcing tab to `dashboard.html`
- [ ] Create `css/sourcing.css`
- [ ] Create `js/sourcing.js` core module
- [ ] Implement vendor card grid
- [ ] Implement search and filter functionality
- [ ] Implement category filter pills

### Phase 3: RFP Modal & Generation (Days 4-5)
- [ ] Design and implement RFP modal
- [ ] Create dynamic form rendering from template JSON
- [ ] Implement PDF generation (using jsPDF)
- [ ] Implement mailto: link for email
- [ ] Add download functionality

### Phase 4: Admin Manager (Days 6-7)
- [ ] Create `sourcing-manager.html`
- [ ] Implement vendor CRUD operations
- [ ] Implement RFP template editor
- [ ] Implement category management
- [ ] Add bulk import functionality

### Phase 5: Testing & Polish (Day 8)
- [ ] Test all user flows
- [ ] Test admin operations
- [ ] Mobile responsiveness testing
- [ ] Performance optimization
- [ ] Documentation update

---

## 8. UI/UX Considerations

### 8.1 Therapy Area Agnostic Behavior

Since Sourcing is therapy-agnostic:
- **Header**: Keep therapy dropdown but don't filter Sourcing data
- **Tab Behavior**: When user switches to Sourcing tab, show all vendors regardless of selected therapy
- **Visual Indicator**: Add subtle badge or note: "Showing all service providers (not filtered by therapy area)"

### 8.2 Vendor Card Design

```
┌─────────────────────────────────────┐
│  [Logo]  MediaMedic Communications  │
│          ✓ Verified Provider        │
├─────────────────────────────────────┤
│  📍 Mumbai, India                   │
│                                     │
│  [Marketing & Communications]       │
│  [Digital & Media]                  │
│                                     │
│  Key Services:                      │
│  • Brand Strategy                   │
│  • HCP Campaigns                    │
│  • Digital Marketing                │
├─────────────────────────────────────┤
│  🌐 Website  📧 Email  📞 Call      │
│                                     │
│  [        Send RFP        ]         │
└─────────────────────────────────────┘
```

### 8.3 Mobile Responsiveness

- Single column layout on mobile
- Full-width vendor cards
- Bottom sheet for RFP modal on mobile
- Touch-friendly filter pills

---

## 9. Data Import Strategy

### 9.1 Initial Data Load

From the uploaded documents, extract:

**Vendors (from Sourcing_Vendor List.docx):**
```
| Company Name | Website | Email | Phone Numbers |
|--------------|---------|-------|---------------|
| MediaMedic Communications | mediamedichealth.com | info@mediamedichealth.com | +91 98203 06347, +91 7259042748 |
| MedTrix Healthcare | medtrixhealthcare.com | info@medtrixhealthcare.com | +1 (201) 634-8700, +91 80 4068 2000 |
| Medical Marketing Inc. | medicalmarketinginc.com | (via website) | (407) 257-3764 |
| Medical Marketing Guru | medicalmarketingguru.com | info@medicalmarketingguru.com | (877) 570-9880 |
| Medical Marketing Co. | medicalmarketingco.com | (via website) | (480) 526-5055 |
| Cardinal Health (Marketing) | ... | ... | ... |
```

**RFP Templates (from Sourcing_RFP Templates.docx):**
- Marketing & Communications template with all sections
- (Additional templates as documented)

### 9.2 Admin Data Entry Tools

- **CSV/Excel Import**: For bulk vendor upload
- **Manual Entry Form**: For individual vendors
- **JSON Import**: For RFP templates

---

## 10. Security Considerations

### 10.1 Data Sensitivity
- Vendor contact information is not highly sensitive
- RFP templates contain no confidential data
- User-filled RFP data stays client-side (not stored unless explicitly saved)

### 10.2 Admin Access
- Only admin users can add/edit/delete vendors
- Standard users can only view and use RFP templates
- RFP submissions are not stored (stateless, download-based)

---

## 11. Performance Considerations

### 11.1 Lazy Loading
- Load Sourcing module only when tab is clicked (like HCP Database)
- Paginate vendor list (20-50 per page)
- Cache category data client-side

### 11.2 Search Optimization
- Client-side search (for datasets < 500 vendors)
- Debounce search input (300ms)
- Index company names for faster matching

---

## 12. External Libraries

### 12.1 PDF Generation
**jsPDF** (via CDN): https://cdn.jsdelivr.net/npm/jspdf@latest/dist/jspdf.umd.min.js

```html
<script src="https://cdn.jsdelivr.net/npm/jspdf@latest/dist/jspdf.umd.min.js"></script>
```

### 12.2 Word Document Generation (Optional)
**docx.js**: For .docx export

```html
<script src="https://cdn.jsdelivr.net/npm/docx@7/build/index.umd.min.js"></script>
```

---

## 13. Success Metrics

### 13.1 Functional Requirements
- [ ] User can search vendors by name
- [ ] User can filter by service category
- [ ] User can view vendor details
- [ ] User can generate RFP from template
- [ ] User can download RFP as PDF
- [ ] User can initiate email with RFP content
- [ ] Admin can add/edit/delete vendors
- [ ] Admin can manage RFP templates

### 13.2 Non-Functional Requirements
- [ ] Tab loads in < 2 seconds
- [ ] Search results appear in < 300ms
- [ ] PDF generation completes in < 3 seconds
- [ ] Mobile-responsive on all common screen sizes

---

## 14. Future Enhancements (Post-MVP)

1. **RFP Tracking**: Store submitted RFPs for follow-up
2. **Vendor Ratings**: User ratings and reviews
3. **Favorites**: Save preferred vendors
4. **Comparison Tool**: Side-by-side vendor comparison
5. **Template Versioning**: Track template changes over time
6. **Email Integration**: Direct send via backend service
7. **Vendor Portal**: Vendors can update their own profiles
8. **Analytics Dashboard**: Usage statistics for admins

---

## 15. Appendix

### A. Service Categories (Seed Data)

```json
[
    {
        "category_name": "Marketing & Communications",
        "short_name": "Marketing",
        "icon_class": "fa-bullhorn",
        "color_hex": "#4f46e5",
        "display_order": 1
    },
    {
        "category_name": "Digital & Media Services",
        "short_name": "Digital",
        "icon_class": "fa-laptop",
        "color_hex": "#0891b2",
        "display_order": 2
    },
    {
        "category_name": "Market Research & Analytics",
        "short_name": "Research",
        "icon_class": "fa-chart-bar",
        "color_hex": "#059669",
        "display_order": 3
    },
    {
        "category_name": "HCP Engagement",
        "short_name": "HCP",
        "icon_class": "fa-user-md",
        "color_hex": "#7c3aed",
        "display_order": 4
    },
    {
        "category_name": "Field Force Solutions",
        "short_name": "Field Force",
        "icon_class": "fa-users",
        "color_hex": "#dc2626",
        "display_order": 5
    },
    {
        "category_name": "Event Management",
        "short_name": "Events",
        "icon_class": "fa-calendar-alt",
        "color_hex": "#ea580c",
        "display_order": 6
    },
    {
        "category_name": "Creative & Design",
        "short_name": "Creative",
        "icon_class": "fa-palette",
        "color_hex": "#db2777",
        "display_order": 7
    },
    {
        "category_name": "Regulatory & Compliance",
        "short_name": "Regulatory",
        "icon_class": "fa-shield-alt",
        "color_hex": "#475569",
        "display_order": 8
    }
]
```

### B. RFP Template JSON Structure (Marketing Example)

```json
{
    "template_name": "RFP Template — Marketing & Communications Providers",
    "service_category": "Marketing & Communications",
    "version": "1.0",
    "sections": [
        {
            "id": "background",
            "title": "A. Background & Objective",
            "description": "Provide context about your company and RFP goals",
            "fields": [
                {
                    "id": "company_overview",
                    "label": "Company Overview",
                    "type": "textarea",
                    "placeholder": "Your company name, background, and industry focus",
                    "required": true,
                    "rows": 3
                },
                {
                    "id": "therapy_areas",
                    "label": "Therapy Areas",
                    "type": "text",
                    "placeholder": "e.g., Cardiac, Diabetes, Oncology"
                },
                {
                    "id": "geographies",
                    "label": "Geographies",
                    "type": "text",
                    "placeholder": "India states/regions"
                },
                {
                    "id": "rfp_goal",
                    "label": "RFP Goal",
                    "type": "select",
                    "options": [
                        "Brand Launch",
                        "HCP Campaign",
                        "Patient Program",
                        "Corporate Communications",
                        "Digital Performance Marketing"
                    ],
                    "required": true
                },
                {
                    "id": "compliance_context",
                    "label": "Compliance Context",
                    "type": "text",
                    "placeholder": "UCPMP / internal MLR / pharma code requirements"
                }
            ]
        },
        {
            "id": "scope",
            "title": "B. Scope of Work",
            "description": "Define the channels, deliverables, and requirements",
            "fields": [
                {
                    "id": "channels",
                    "label": "Channels",
                    "type": "multiselect",
                    "options": ["HCP", "Patient", "Corporate", "Digital", "Social", "CRM", "Email", "Content", "KOL Webinars", "On-ground Support"]
                },
                {
                    "id": "deliverables",
                    "label": "Deliverables",
                    "type": "textarea",
                    "placeholder": "Brand identity, campaign concepts, content, media plan, analytics, community management"
                },
                {
                    "id": "languages",
                    "label": "Languages Required",
                    "type": "multiselect",
                    "options": ["English", "Hindi", "Tamil", "Telugu", "Marathi", "Gujarati", "Bengali", "Kannada", "Malayalam", "Regional"]
                },
                {
                    "id": "cadence",
                    "label": "Expected Cadence",
                    "type": "text",
                    "placeholder": "Weekly content, monthly campaigns, quarterly reviews"
                }
            ]
        },
        {
            "id": "questions",
            "title": "C. Key Questions",
            "description": "Evaluation questions for vendors",
            "fields": [
                {
                    "id": "q_healthcare_expertise",
                    "label": "Healthcare Expertise & Compliance",
                    "type": "static",
                    "content": "• Describe your experience in healthcare/pharma marketing\n• How do you ensure UCPMP compliance in campaigns?\n• Share 2-3 relevant case studies"
                },
                {
                    "id": "q_team_structure",
                    "label": "Team Structure",
                    "type": "static",
                    "content": "• Proposed team composition and experience\n• Account management approach\n• Response time commitments"
                },
                {
                    "id": "q_measurement",
                    "label": "Measurement & Analytics",
                    "type": "static",
                    "content": "• KPIs and metrics framework\n• Reporting frequency and format\n• Campaign optimization approach"
                }
            ]
        },
        {
            "id": "proposal_requirements",
            "title": "D. Proposal Requirements",
            "description": "Submission guidelines",
            "fields": [
                {
                    "id": "submission_deadline",
                    "label": "Submission Deadline",
                    "type": "date",
                    "required": true
                },
                {
                    "id": "proposal_format",
                    "label": "Proposal Format",
                    "type": "select",
                    "options": ["PDF", "PowerPoint", "Word Document"],
                    "default": "PDF"
                },
                {
                    "id": "pricing_format",
                    "label": "Pricing Format Required",
                    "type": "select",
                    "options": ["Fixed Project Fee", "Retainer Model", "Hourly/Day Rates", "Performance-based"],
                    "default": "Retainer Model"
                }
            ]
        }
    ],
    "email_subject": "RFP: Marketing & Communications Services - {company_name}",
    "email_body": "Dear {vendor_name},\n\nWe are pleased to invite you to submit a proposal for Marketing & Communications services.\n\nPlease find attached our RFP document. We look forward to receiving your proposal by {submission_deadline}.\n\nBest regards,\n{sender_name}"
}
```

---

## 16. Approval & Sign-off

**Prepared by**: AI Assistant  
**Date**: December 24, 2025  
**Status**: Ready for Review

### Questions for Stakeholder Before Implementation:

1. **Priority Categories**: Should all 8 service categories be included in MVP, or prioritize subset?

2. **Vendor Verification**: What criteria defines a "verified" vendor?

3. **RFP Storage**: Should filled RFPs be stored for tracking, or keep stateless?

4. **Email Preference**: mailto: link vs. download-only for initial version?

5. **Admin Permissions**: Can all admins manage vendors, or role-based restrictions?

6. **Data Entry**: Will vendor data be provided in a structured format (Excel/CSV) for import?

7. **Additional Templates**: Are there RFP templates beyond the 8 service categories?

---

*This implementation plan follows the existing architecture patterns of the MM App and can be executed incrementally. Each phase is designed to be self-contained and testable.*
