# 🧾 Lenzora Invoice Generator

**Lenzora Invoice** is a feature-packed, modern, offline-capable web application designed for creating, managing, and exporting professional invoices and receipts. Custom-tailored for graphic designers, freelancers, and small businesses, it offers real-time calculation engines, multi-currency support, invoice history tracking, custom company branding, status stamps, and direct PDF downloads.

---

## ✨ Key Features & Capabilities

- **⚡ Advanced Calculation Engine**:
  - Automatically calculates line item totals (Quantity × Rate) with locale thousand separators (e.g., `12,500.00`).
  - Toggle between **Percentage (`%`)** and **Flat Amount** discount options.
  - Configurable Tax labels (`Tax`, `VAT`, `GST`, `NBT`) and percentage rates.
- **💱 Multi-Currency Support**:
  - Easily switch currencies: `LKR (Rs.)`, `USD ($)`, `EUR (€)`, `GBP (£)`, `INR (₹)`, `AED`, `AUD ($)`, `CAD ($)`, `SGD ($)`.
- **🏷️ Payment Status Stamps**:
  - Set status badges (`DRAFT`, `PENDING`, `PAID`, `OVERDUE`) rendering styled, rotated vintage watermark stamps directly on the output invoice.
- **💾 Real-Time Auto-Save & Draft Recovery**:
  - Automatically persists active invoice drafts to browser `localStorage` on every keystroke.
- **📜 Saved Invoices History Drawer**:
  - Save completed invoices to a searchable history panel.
  - Search, load, duplicate, or delete past invoices anytime.
- **💬 Direct WhatsApp PDF Sharing**:
  - Send formatted invoice summaries and attach `.pdf` documents directly via WhatsApp Web / WhatsApp Mobile app using native Web Share API.
- **📄 Direct PDF Export**:
  - One-click `.pdf` document generation and download powered by `html2pdf.js`, formatted for A4 standard pages with print fallback.
- **⚙️ Customizable Company & Bank Details**:
  - Edit Company Name, Tagline, Contact Phone, and Email.
  - Add custom Bank Transfer details (Bank Name, Account Name, Account No, Branch/SWIFT) to the invoice footer.
  - Upload custom brand logos saved in Base64 `localStorage`.
- **🤹 Dynamic Line Item Controls**:
  - Add, remove, move rows up/down, or duplicate line items effortlessly.
- **📱 PWA & 100% Offline Capable**:
  - Service Worker (`sw.js`) and Web App Manifest (`manifest.json`) enable seamless offline usage without active servers.
- **🌓 Dark & Light Theme Toggle**:
  - Switch between dark and light themes for comfortable invoice creation.

---

## 🛠️ Technology Stack

- **HTML5**: Semantic markup structured for invoices, slide-out drawers, and setting modals.
- **CSS3**: Responsive flexbox and grid layouts, CSS custom variables for themes, status stamp watermarks, and `@media print` rules.
- **JavaScript (ES6+)**: Modular application logic, `Intl.NumberFormat` currency formatting, FileReader base64 logo encoding, and draft persistence.
- **Service Worker (`sw.js`)**: Cache-first offline PWA engine.
- **html2pdf.js**: High-resolution client-side canvas-to-PDF rendering engine.

---

## 📁 Project File Structure

```text
Lenzora Invoice/
├── index.html           # Main user interface, toolbars, settings modal & history drawer
├── script.js            # Calculation engine, draft auto-save, PDF export & state logic
├── style.css            # Responsive styles, theme tokens, stamps & print stylesheets
├── sw.js                # Service Worker for full PWA offline caching
├── manifest.json        # PWA configuration manifest
├── Lenzora logo.png     # Default company brand logo
├── Lenzora Card.png     # Payment methods & contact footer card
├── icon-192.png         # PWA app icon (192x192)
└── icon-512.png         # PWA app icon (512x512)
```

---

## 🚀 Getting Started

### Prerequisites
No Node.js or backend database setup required! The application runs completely in browser environments.

### Local Execution Options

1. **Apache / XAMPP**:
   Place the project folder in `xampp/htdocs/Lenzora Invoice` and open `http://localhost/Lenzora%20Invoice/`.

2. **VS Code Live Server**:
   Right-click `index.html` and select **Open with Live Server**.

3. **Python HTTP Server**:
   ```bash
   python -m http.server 8000
   ```
   Navigate to `http://localhost:8000`.

4. **Direct Browser**:
   Open `index.html` directly in Google Chrome, Microsoft Edge, Safari, or Firefox.

---

## 📖 Quick Start Guide

1. **Top Toolbar Controls**:
   - Select your preferred **Currency** and **Payment Status**.
   - Click **⚙️ Settings** to customize your Company Name, Contact details, Bank Account info, or upload your Logo.
   - Click **📜 History** to open your saved invoices drawer.
   - Click **🌓** to toggle Dark/Light generator themes.
2. **Filling an Invoice**:
   - Invoice Number, Date, and Due Date auto-populate (editable).
   - Input Client details under **Bill To**.
   - Add/edit line items, adjust Quantity & Rate, or click `▲`/`▼`/`📋` to reorder or duplicate rows.
   - Choose `%` or `FLAT` discount type and set your Tax label & rate.
3. **Exporting & Output**:
   - Click **👁️ Preview** to view the final invoice modal.
   - Click **📥 Direct PDF** to download a clean `.pdf` file.
   - Click **💾 Save to History** to archive the invoice locally.

---

## 📄 License

This project is proprietary software for **Lenzora**. All rights reserved.
