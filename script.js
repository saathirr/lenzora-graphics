// Lenzora Invoice Engine - Core Logic
let itemIndex = 0;
let discountType = '%'; // '%' or 'FLAT'
let customLogoBase64 = null;

const CURRENCY_SYMBOLS = {
  LKR: 'LKR',
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  AED: 'AED',
  AUD: 'A$',
  CAD: 'C$',
  SGD: 'S$'
};

// Default Company Settings
const DEFAULT_SETTINGS = {
  companyTitle: 'Lenzora',
  companyTagline: 'Invoice / Receipt',
  contactPhone: '+94 76 1736 756',
  contactEmail: 'contact@lenzora.com',
  bankName: 'Commercial Bank',
  accName: 'Lenzora Graphics',
  accNo: '8009123456',
  branch: 'Colombo / COMBPXLK',
  logoBase64: null
};

document.addEventListener('DOMContentLoaded', () => {
  registerServiceWorker();
  initTheme();
  loadCompanySettings();

  const draft = localStorage.getItem('lenzoraDraft');
  if (draft) {
    try {
      loadDraftFromData(JSON.parse(draft));
    } catch (e) {
      initNewInvoiceDefaults();
    }
  } else {
    initNewInvoiceDefaults();
  }

  // Pre-load default logo Base64 if none saved
  if (!localStorage.getItem('lenzoraLogo')) {
    cacheDefaultImages();
  }
});

// ===== SERVICE WORKER =====
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').then(() => {
      console.log('Lenzora PWA Service Worker Registered');
    }).catch(err => {
      console.warn('Service Worker registration skipped:', err);
    });
  }
}

// ===== THEME TOGGLE =====
function initTheme() {
  const savedTheme = localStorage.getItem('lenzoraTheme');
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    document.getElementById('themeToggleBtn').innerHTML = '<span>☀️</span>';
  }
}

function toggleTheme() {
  const isDark = document.body.classList.toggle('dark-theme');
  localStorage.setItem('lenzoraTheme', isDark ? 'dark' : 'light');
  document.getElementById('themeToggleBtn').innerHTML = isDark ? '<span>☀️</span>' : '<span>🌙</span>';
}

// ===== SETTINGS & BRANDING =====
function loadCompanySettings() {
  const saved = localStorage.getItem('lenzoraSettings');
  const cfg = saved ? JSON.parse(saved) : DEFAULT_SETTINGS;

  document.getElementById('companyTitle').textContent = cfg.companyTitle || DEFAULT_SETTINGS.companyTitle;
  document.getElementById('companyTagline').textContent = cfg.companyTagline || DEFAULT_SETTINGS.companyTagline;
  document.getElementById('dispContactPhone').textContent = cfg.contactPhone || DEFAULT_SETTINGS.contactPhone;
  document.getElementById('dispContactEmail').textContent = cfg.contactEmail || DEFAULT_SETTINGS.contactEmail;

  document.getElementById('dispBankName').textContent = cfg.bankName || DEFAULT_SETTINGS.bankName;
  document.getElementById('dispAccName').textContent = cfg.accName || DEFAULT_SETTINGS.accName;
  document.getElementById('dispAccNo').textContent = cfg.accNo || DEFAULT_SETTINGS.accNo;
  document.getElementById('dispBranch').textContent = cfg.branch || DEFAULT_SETTINGS.branch;

  // Set values in settings modal form
  document.getElementById('cfgCompanyTitle').value = cfg.companyTitle || DEFAULT_SETTINGS.companyTitle;
  document.getElementById('cfgCompanyTagline').value = cfg.companyTagline || DEFAULT_SETTINGS.companyTagline;
  document.getElementById('cfgContactPhone').value = cfg.contactPhone || DEFAULT_SETTINGS.contactPhone;
  document.getElementById('cfgContactEmail').value = cfg.contactEmail || DEFAULT_SETTINGS.contactEmail;
  document.getElementById('cfgBankName').value = cfg.bankName || DEFAULT_SETTINGS.bankName;
  document.getElementById('cfgAccName').value = cfg.accName || DEFAULT_SETTINGS.accName;
  document.getElementById('cfgAccNo').value = cfg.accNo || DEFAULT_SETTINGS.accNo;
  document.getElementById('cfgBranch').value = cfg.branch || DEFAULT_SETTINGS.branch;

  if (cfg.logoBase64) {
    customLogoBase64 = cfg.logoBase64;
    document.getElementById('headerLogo').src = cfg.logoBase64;
    document.getElementById('watermarkImg').src = cfg.logoBase64;
    document.getElementById('cfgLogoPreview').src = cfg.logoBase64;
  }
}

function openSettingsModal() {
  document.getElementById('settingsModal').style.display = 'block';
}

function closeSettingsModal() {
  document.getElementById('settingsModal').style.display = 'none';
}

function handleLogoUpload(input) {
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      customLogoBase64 = e.target.result;
      document.getElementById('cfgLogoPreview').src = customLogoBase64;
    };
    reader.readAsDataURL(input.files[0]);
  }
}

function resetLogoToDefault() {
  customLogoBase64 = null;
  document.getElementById('cfgLogoPreview').src = 'Lenzora logo.png';
  document.getElementById('cfgLogoFile').value = '';
}

function saveCompanySettings(e) {
  e.preventDefault();
  const newSettings = {
    companyTitle: document.getElementById('cfgCompanyTitle').value,
    companyTagline: document.getElementById('cfgCompanyTagline').value,
    contactPhone: document.getElementById('cfgContactPhone').value,
    contactEmail: document.getElementById('cfgContactEmail').value,
    bankName: document.getElementById('cfgBankName').value,
    accName: document.getElementById('cfgAccName').value,
    accNo: document.getElementById('cfgAccNo').value,
    branch: document.getElementById('cfgBranch').value,
    logoBase64: customLogoBase64
  };

  localStorage.setItem('lenzoraSettings', JSON.stringify(newSettings));
  loadCompanySettings();
  closeSettingsModal();
  calcTotals();
}

function cacheDefaultImages() {
  const logoImg = new Image();
  logoImg.crossOrigin = 'anonymous';
  logoImg.src = 'Lenzora logo.png';
  logoImg.onload = function() {
    const canvas = document.createElement('canvas');
    canvas.width = logoImg.naturalWidth;
    canvas.height = logoImg.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(logoImg, 0, 0);
    localStorage.setItem('lenzoraLogo', canvas.toDataURL('image/png'));
  };

  const cardImg = new Image();
  cardImg.crossOrigin = 'anonymous';
  cardImg.src = 'Lenzora Card.png';
  cardImg.onload = function() {
    const canvas = document.createElement('canvas');
    canvas.width = cardImg.naturalWidth;
    canvas.height = cardImg.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(cardImg, 0, 0);
    localStorage.setItem('lenzoraCard', canvas.toDataURL('image/png'));
  };
}

// ===== INVOICE INITIALIZATION =====
function initNewInvoiceDefaults() {
  document.getElementById('invoiceNo').value = 'INV-' + Date.now().toString().slice(-6);
  document.getElementById('invoiceDate').value = new Date().toISOString().slice(0, 10);
  const due = new Date();
  due.setDate(due.getDate() + 30);
  document.getElementById('dueDate').value = due.toISOString().slice(0, 10);

  document.getElementById('itemsBody').innerHTML = '';
  itemIndex = 0;
  addItem('Graphic Design Services', 1, 15000);

  document.getElementById('discount').value = 0;
  document.getElementById('tax').value = 0;
  document.getElementById('taxLabel').value = 'Tax';
  document.getElementById('notes').value = 'Thank you for your business. Payment due within 30 days.';
  
  onStatusChange();
  calcTotals();
}

// ===== CURRENCY & FORMATTING =====
function getCurrencyCode() {
  return document.getElementById('currencySelect').value || 'LKR';
}

function getCurrencySymbol() {
  const code = getCurrencyCode();
  return CURRENCY_SYMBOLS[code] || code;
}

function formatMoney(amount) {
  const num = parseFloat(amount) || 0;
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function onCurrencyChange() {
  const sym = getCurrencySymbol();
  if (discountType === 'FLAT') {
    document.getElementById('discountUnitLabel').textContent = sym;
  }
  calcTotals();
  autoSaveDraft();
}

// ===== STATUS STAMP =====
function onStatusChange() {
  const status = document.getElementById('statusSelect').value;
  const stamp = document.getElementById('statusStamp');
  stamp.textContent = status;
  stamp.className = 'status-stamp stamp-' + status.toLowerCase();
  autoSaveDraft();
}

// ===== DISCOUNT TYPE TOGGLE =====
function toggleDiscountType() {
  const btn = document.getElementById('discountTypeBtn');
  const unitLabel = document.getElementById('discountUnitLabel');

  if (discountType === '%') {
    discountType = 'FLAT';
    btn.textContent = 'FLAT';
    unitLabel.textContent = getCurrencySymbol();
  } else {
    discountType = '%';
    btn.textContent = '%';
    unitLabel.textContent = '%';
  }
  calcTotals();
  autoSaveDraft();
}

// ===== LINE ITEM MANAGEMENT =====
function addItem(desc = '', qty = 1, rate = 0) {
  itemIndex++;
  const tbody = document.getElementById('itemsBody');
  const tr = document.createElement('tr');
  tr.id = 'item-' + itemIndex;
  tr.innerHTML = `
    <td class="col-no"></td>
    <td><input type="text" placeholder="Item description" value="${desc}" oninput="calcTotals(); autoSaveDraft()"></td>
    <td><input type="number" value="${qty}" min="1" step="any" oninput="calcTotals(); autoSaveDraft()"></td>
    <td><input type="number" value="${rate}" min="0" step="any" oninput="calcTotals(); autoSaveDraft()"></td>
    <td class="col-amount"><span class="item-total">0.00</span></td>
    <td class="col-action">
      <div class="row-actions-cell">
        <button type="button" class="btn-row-action btn-up" onclick="moveRowUp(this)" title="Move Up">▲</button>
        <button type="button" class="btn-row-action btn-down" onclick="moveRowDown(this)" title="Move Down">▼</button>
        <button type="button" class="btn-row-action btn-dup" onclick="duplicateRow(this)" title="Duplicate">📋</button>
        <button type="button" class="btn-row-action btn-remove" onclick="removeItem(this)" title="Remove">&times;</button>
      </div>
    </td>
  `;
  tbody.appendChild(tr);
  renumberItems();
  calcTotals();
  autoSaveDraft();
}

function removeItem(btn) {
  const row = btn.closest('tr');
  row.remove();
  renumberItems();
  calcTotals();
  autoSaveDraft();
}

function moveRowUp(btn) {
  const row = btn.closest('tr');
  const prev = row.previousElementSibling;
  if (prev) {
    row.parentNode.insertBefore(row, prev);
    renumberItems();
    autoSaveDraft();
  }
}

function moveRowDown(btn) {
  const row = btn.closest('tr');
  const next = row.nextElementSibling;
  if (next) {
    row.parentNode.insertBefore(next, row);
    renumberItems();
    autoSaveDraft();
  }
}

function duplicateRow(btn) {
  const row = btn.closest('tr');
  const desc = row.querySelectorAll('input')[0]?.value || '';
  const qty = row.querySelectorAll('input')[1]?.value || 1;
  const rate = row.querySelectorAll('input')[2]?.value || 0;
  addItem(desc, qty, rate);
}

function clearAllItems() {
  if (confirm('Clear all invoice line items?')) {
    document.getElementById('itemsBody').innerHTML = '';
    calcTotals();
    autoSaveDraft();
  }
}

function renumberItems() {
  const rows = document.querySelectorAll('#itemsBody tr');
  rows.forEach((row, i) => {
    row.querySelector('.col-no').textContent = i + 1;
  });
}

// ===== CALCULATION ENGINE =====
function calcTotals() {
  const symbol = getCurrencySymbol();
  const rows = document.querySelectorAll('#itemsBody tr');
  let subtotal = 0;

  rows.forEach(row => {
    const qty = parseFloat(row.querySelectorAll('input')[1]?.value) || 0;
    const rate = parseFloat(row.querySelectorAll('input')[2]?.value) || 0;
    const amount = qty * rate;
    row.querySelector('.item-total').textContent = symbol + ' ' + formatMoney(amount);
    subtotal += amount;
  });

  const discountVal = parseFloat(document.getElementById('discount').value) || 0;
  const taxRate = parseFloat(document.getElementById('tax').value) || 0;

  let discountAmt = 0;
  if (discountType === '%') {
    discountAmt = subtotal * (discountVal / 100);
  } else {
    discountAmt = discountVal;
  }

  const afterDiscount = Math.max(0, subtotal - discountAmt);
  const taxAmt = afterDiscount * (taxRate / 100);
  const total = afterDiscount + taxAmt;

  document.getElementById('subtotal').textContent = symbol + ' ' + formatMoney(subtotal);
  document.getElementById('total').textContent = symbol + ' ' + formatMoney(total);

  return { subtotal, discountAmt, taxAmt, total, symbol };
}

// ===== DRAFT PERSISTENCE =====
function autoSaveDraft() {
  const data = getFormData();
  localStorage.setItem('lenzoraDraft', JSON.stringify(data));
}

function getFormData() {
  const items = [];
  document.querySelectorAll('#itemsBody tr').forEach(row => {
    items.push({
      desc: row.querySelectorAll('input')[0]?.value || '',
      qty: row.querySelectorAll('input')[1]?.value || 1,
      rate: row.querySelectorAll('input')[2]?.value || 0
    });
  });

  return {
    invoiceNo: document.getElementById('invoiceNo').value,
    invoiceDate: document.getElementById('invoiceDate').value,
    dueDate: document.getElementById('dueDate').value,
    currency: getCurrencyCode(),
    status: document.getElementById('statusSelect').value,
    clientName: document.getElementById('clientName').value,
    clientAddress: document.getElementById('clientAddress').value,
    clientEmail: document.getElementById('clientEmail').value,
    clientPhone: document.getElementById('clientPhone').value,
    items: items,
    notes: document.getElementById('notes').value,
    discountVal: document.getElementById('discount').value,
    discountType: discountType,
    taxRate: document.getElementById('tax').value,
    taxLabel: document.getElementById('taxLabel').value || 'Tax'
  };
}

function loadDraftFromData(data) {
  if (!data) return;
  document.getElementById('invoiceNo').value = data.invoiceNo || '';
  document.getElementById('invoiceDate').value = data.invoiceDate || '';
  document.getElementById('dueDate').value = data.dueDate || '';
  document.getElementById('currencySelect').value = data.currency || 'LKR';
  document.getElementById('statusSelect').value = data.status || 'PENDING';
  
  document.getElementById('clientName').value = data.clientName || '';
  document.getElementById('clientAddress').value = data.clientAddress || '';
  document.getElementById('clientEmail').value = data.clientEmail || '';
  document.getElementById('clientPhone').value = data.clientPhone || '';

  document.getElementById('notes').value = data.notes || '';
  document.getElementById('discount').value = data.discountVal || 0;
  document.getElementById('tax').value = data.taxRate || 0;
  document.getElementById('taxLabel').value = data.taxLabel || 'Tax';

  if (data.discountType && data.discountType !== discountType) {
    toggleDiscountType();
  }

  document.getElementById('itemsBody').innerHTML = '';
  itemIndex = 0;
  if (data.items && data.items.length > 0) {
    data.items.forEach(it => addItem(it.desc, it.qty, it.rate));
  } else {
    addItem();
  }

  onStatusChange();
  calcTotals();
}

function resetInvoice() {
  if (!confirm('Reset current invoice data?')) return;
  localStorage.removeItem('lenzoraDraft');
  initNewInvoiceDefaults();
}

// ===== INVOICE HISTORY DRAWER =====
function openHistoryDrawer() {
  document.getElementById('historyDrawer').classList.add('open');
  document.getElementById('historyOverlay').style.display = 'block';
  renderHistoryList();
}

function closeHistoryDrawer() {
  document.getElementById('historyDrawer').classList.remove('open');
  document.getElementById('historyOverlay').style.display = 'none';
}

function getHistoryArray() {
  const saved = localStorage.getItem('lenzoraHistory');
  return saved ? JSON.parse(saved) : [];
}

function saveCurrentInvoiceToHistory() {
  const data = getFormData();
  const totals = calcTotals();
  data.id = data.invoiceNo + '_' + Date.now();
  data.totalFormatted = totals.symbol + ' ' + formatMoney(totals.total);
  data.savedAt = new Date().toLocaleString();

  const history = getHistoryArray();
  // Replace existing if matching invoiceNo
  const existingIdx = history.findIndex(h => h.invoiceNo === data.invoiceNo);
  if (existingIdx >= 0) {
    history[existingIdx] = data;
  } else {
    history.unshift(data);
  }

  localStorage.setItem('lenzoraHistory', JSON.stringify(history));
  alert(`Invoice ${data.invoiceNo} saved to History!`);
  renderHistoryList();
}

function renderHistoryList() {
  const history = getHistoryArray();
  const search = (document.getElementById('historySearchInput').value || '').toLowerCase();
  const listEl = document.getElementById('historyList');
  listEl.innerHTML = '';

  const filtered = history.filter(h => 
    (h.invoiceNo || '').toLowerCase().includes(search) ||
    (h.clientName || '').toLowerCase().includes(search)
  );

  if (filtered.length === 0) {
    listEl.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:30px 0;">No saved invoices found.</div>';
    return;
  }

  filtered.forEach(h => {
    const card = document.createElement('div');
    card.className = 'history-card';
    card.innerHTML = `
      <div class="history-card-header">
        <span class="history-no">${h.invoiceNo}</span>
        <span class="status-stamp stamp-${(h.status || 'DRAFT').toLowerCase()}" style="position:static;transform:none;font-size:10px;padding:2px 8px;border-width:1px;">${h.status || 'DRAFT'}</span>
      </div>
      <div class="history-card-body">
        <div><strong>Client:</strong> ${h.clientName || 'N/A'}</div>
        <div><strong>Date:</strong> ${h.invoiceDate}</div>
      </div>
      <div class="history-card-footer">
        <span class="history-amount">${h.totalFormatted || ''}</span>
        <div class="history-btns">
          <button class="btn-load" onclick="loadInvoiceFromHistory('${h.id}')">Load</button>
          <button class="btn-del" onclick="deleteInvoiceFromHistory('${h.id}')">Del</button>
        </div>
      </div>
    `;
    listEl.appendChild(card);
  });
}

function loadInvoiceFromHistory(id) {
  const history = getHistoryArray();
  const item = history.find(h => h.id === id);
  if (item) {
    if (confirm(`Load invoice ${item.invoiceNo}? Unsaved draft changes will be overwritten.`)) {
      loadDraftFromData(item);
      autoSaveDraft();
      closeHistoryDrawer();
    }
  }
}

function deleteInvoiceFromHistory(id) {
  if (confirm('Delete this saved invoice record?')) {
    let history = getHistoryArray();
    history = history.filter(h => h.id !== id);
    localStorage.setItem('lenzoraHistory', JSON.stringify(history));
    renderHistoryList();
  }
}

function clearAllHistory() {
  if (confirm('Clear all saved invoice history?')) {
    localStorage.removeItem('lenzoraHistory');
    renderHistoryList();
  }
}

// ===== HTML & PREVIEW GENERATOR =====
function generateInvoiceHTML() {
  const formData = getFormData();
  const totals = calcTotals();
  const logo = customLogoBase64 || localStorage.getItem('lenzoraLogo') || 'Lenzora logo.png';
  const card = localStorage.getItem('lenzoraCard') || 'Lenzora Card.png';

  const cfg = JSON.parse(localStorage.getItem('lenzoraSettings') || '{}');
  const compTitle = cfg.companyTitle || DEFAULT_SETTINGS.companyTitle;
  const compTagline = cfg.companyTagline || DEFAULT_SETTINGS.companyTagline;
  const contactPhone = cfg.contactPhone || DEFAULT_SETTINGS.contactPhone;
  const contactEmail = cfg.contactEmail || DEFAULT_SETTINGS.contactEmail;
  const bankName = cfg.bankName || DEFAULT_SETTINGS.bankName;
  const accName = cfg.accName || DEFAULT_SETTINGS.accName;
  const accNo = cfg.accNo || DEFAULT_SETTINGS.accNo;
  const branch = cfg.branch || DEFAULT_SETTINGS.branch;

  let itemsHtml = '';
  formData.items.forEach((item, i) => {
    const amt = (parseFloat(item.qty) || 0) * (parseFloat(item.rate) || 0);
    itemsHtml += `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;text-align:center;background:#fff">${i + 1}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;background:#fff">${item.desc}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;text-align:center;background:#fff">${item.qty}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;text-align:right;background:#fff">${totals.symbol} ${formatMoney(item.rate)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #f0f0f0;text-align:right;font-weight:700;background:#fff">${totals.symbol} ${formatMoney(amt)}</td>
      </tr>
    `;
  });

  const stampColorMap = {
    PAID: '#10B981',
    PENDING: '#F59E0B',
    OVERDUE: '#EF4444',
    DRAFT: '#6B7280'
  };
  const stampColor = stampColorMap[formData.status] || '#F59E0B';

  return `
    <div style="background:#fff;border-radius:12px;overflow:hidden;position:relative;border:1px solid rgba(0,0,0,0.08);font-family:'Segoe UI',sans-serif;color:#2d2d2d;">
      <!-- Watermark Logo -->
      <img src="${logo}" alt="" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-15deg);opacity:0.04;pointer-events:none;z-index:0;user-select:none;max-width:350px;width:55%">

      <!-- Status Stamp -->
      <div style="position:absolute;top:100px;right:40px;font-size:24px;font-weight:900;text-transform:uppercase;letter-spacing:4px;padding:4px 18px;border:3px dashed ${stampColor};color:${stampColor};background:rgba(0,0,0,0.02);border-radius:6px;transform:rotate(-12deg);z-index:10;">
        ${formData.status}
      </div>

      <!-- Header -->
      <div style="background:#1a1a1a;padding:26px 36px;display:flex;justify-content:space-between;align-items:flex-start;position:relative;z-index:1;">
        <div style="position:absolute;bottom:0;left:0;right:0;height:4px;background:#FF6B00"></div>
        <div style="display:flex;align-items:center;gap:14px">
          <img src="${logo}" alt="Logo" style="max-height:60px;width:auto;display:block;border-radius:6px">
          <div>
            <div style="font-size:20px;font-weight:800;color:#fff;letter-spacing:-0.3px">${compTitle}</div>
            <div style="font-size:10px;color:#FF6B00;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;margin-top:2px">${compTagline}</div>
          </div>
        </div>
        <div style="text-align:right;flex-shrink:0">
          <div style="display:inline-block;background:#FF6B00;color:#fff;font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:1.5px;padding:3px 10px;border-radius:4px;margin-bottom:8px">INVOICE</div>
          <div style="margin-bottom:3px;font-size:12px;color:#fff"><span style="color:rgba(255,255,255,0.6);font-size:10px;font-weight:700;">INV NO:</span> <strong>${formData.invoiceNo}</strong></div>
          <div style="margin-bottom:3px;font-size:12px;color:#fff"><span style="color:rgba(255,255,255,0.6);font-size:10px;font-weight:700;">DATE:</span> ${formData.invoiceDate}</div>
          <div style="font-size:12px;color:#fff"><span style="color:rgba(255,255,255,0.6);font-size:10px;font-weight:700;">DUE DATE:</span> ${formData.dueDate}</div>
        </div>
      </div>

      <!-- Body -->
      <div style="padding:28px 36px 12px;position:relative;z-index:1">
        <div style="max-width:420px;margin-bottom:24px">
          <div style="font-size:11px;font-weight:800;color:#FF6B00;margin-bottom:8px;text-transform:uppercase;letter-spacing:1.5px;padding-left:12px;border-left:3px solid #FF6B00">Bill To</div>
          <p style="font-size:15px;font-weight:700;color:#1a1a1a;margin-bottom:2px">${formData.clientName || 'N/A'}</p>
          <p style="font-size:13px;color:#636e72;margin-bottom:2px">${formData.clientAddress || ''}</p>
          <p style="font-size:13px;color:#636e72;margin-bottom:2px">${formData.clientEmail || ''}</p>
          <p style="font-size:13px;color:#636e72">${formData.clientPhone || ''}</p>
        </div>

        <table style="width:100%;border-collapse:separate;border-spacing:0;border-radius:8px;overflow:hidden;border:1.5px solid #e8e8e8;margin-bottom:24px">
          <thead>
            <tr style="background:#1a1a1a;color:#fff">
              <th style="padding:10px 12px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;text-align:center">#</th>
              <th style="padding:10px 12px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;text-align:left">Description</th>
              <th style="padding:10px 12px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;text-align:center">Qty</th>
              <th style="padding:10px 12px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;text-align:right">Rate</th>
              <th style="padding:10px 12px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;text-align:right">Amount</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>

        <div style="display:grid;grid-template-columns:1fr 280px;gap:24px;position:relative;z-index:1;margin-bottom:20px;">
          <div>
            <div style="margin-bottom:14px;">
              <p style="font-size:10px;font-weight:800;color:#FF6B00;margin-bottom:4px;text-transform:uppercase;letter-spacing:1px">Notes & Terms</p>
              <p style="font-size:12px;color:#636e72;line-height:1.4">${formData.notes || 'Thank you for your business.'}</p>
            </div>
            <div style="background:#fafafa;border:1px dashed #e0e0e0;border-radius:8px;padding:10px 14px;font-size:11px;">
              <div style="font-weight:800;color:#FF6B00;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:6px">Bank Transfer Details</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 8px;color:#555">
                <div><span>Bank:</span> <strong>${bankName}</strong></div>
                <div><span>Acc Name:</span> <strong>${accName}</strong></div>
                <div><span>Acc No:</span> <strong>${accNo}</strong></div>
                <div><span>Branch/SWIFT:</span> <strong>${branch}</strong></div>
              </div>
            </div>
          </div>

          <div style="background:#1a1a1a;border-radius:10px;padding:16px 20px;color:#fff;">
            <div style="display:flex;justify-content:space-between;padding:5px 0;font-size:12px;color:#ccc">
              <span>Subtotal</span><span>${totals.symbol} ${formatMoney(totals.subtotal)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding:5px 0;font-size:12px;color:#ccc">
              <span>Discount (${formData.discountVal}${formData.discountType})</span><span>-${totals.symbol} ${formatMoney(totals.discountAmt)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding:5px 0;font-size:12px;color:#ccc">
              <span>${formData.taxLabel} (${formData.taxRate}%)</span><span>${totals.symbol} ${formatMoney(totals.taxAmt)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;border-top:2px solid rgba(255,107,0,0.4);margin-top:8px;padding-top:10px;font-size:16px;font-weight:800;color:#fff">
              <span>Total</span><span style="color:#FF6B00">${totals.symbol} ${formatMoney(totals.total)}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div style="background:#1a1a1a;padding:18px 36px;position:relative;z-index:1">
        <div style="position:absolute;top:0;left:0;right:0;height:4px;background:#FF6B00"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:9px;font-weight:700;color:#FF6B00;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:2px">Contact Us</div>
            <p style="font-size:12px;color:rgba(255,255,255,0.85);margin:0;">${contactPhone} | ${contactEmail}</p>
          </div>
          <div>
            <img src="${card}" alt="Cards" style="max-height:70px;width:auto;display:block;border-radius:6px">
          </div>
        </div>
      </div>
    </div>
  `;
}

// ===== PREVIEW, PDF & PRINT =====
function previewInvoice() {
  const previewArea = document.getElementById('previewArea');
  previewArea.innerHTML = generateInvoiceHTML();
  document.getElementById('previewModal').style.display = 'block';
}

function closePreview() {
  document.getElementById('previewModal').style.display = 'none';
}

function savePDF() {
  const formData = getFormData();
  const filename = `Lenzora_Invoice_${formData.invoiceNo}_${formData.clientName ? formData.clientName.replace(/[^a-zA-Z0-9]/g, '_') : 'Client'}.pdf`;

  // Render clean temporary container for high-res PDF generation
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '-9999px';
  container.style.width = '800px';
  container.innerHTML = generateInvoiceHTML();
  document.body.appendChild(container);

  if (window.html2pdf) {
    const opt = {
      margin: [10, 10, 10, 10],
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    
    html2pdf().set(opt).from(container.firstElementChild).save().then(() => {
      document.body.removeChild(container);
    }).catch(err => {
      console.warn('html2pdf fallback to print:', err);
      document.body.removeChild(container);
      printInvoice();
    });
  } else {
    document.body.removeChild(container);
    printInvoice();
  }
}

// ===== WHATSAPP SHARING & PDF INTEGRATION =====
async function sendWhatsApp() {
  const formData = getFormData();
  const totals = calcTotals();
  const rawPhone = formData.clientPhone || '';
  const clientName = formData.clientName || 'Client';
  const invoiceNo = formData.invoiceNo || 'INV';
  const totalAmount = totals.symbol + ' ' + formatMoney(totals.total);
  const dueDate = formData.dueDate || '';

  // Clean phone number (keep digits only)
  const cleanPhone = rawPhone.replace(/\D/g, '');

  // Formatted message
  const message = `*INVOICE FROM LENZORA*\n\n` +
    `Hello ${clientName},\n` +
    `Here is your invoice *${invoiceNo}*.\n\n` +
    `📌 *Amount Due:* ${totalAmount}\n` +
    `📅 *Due Date:* ${dueDate}\n` +
    `⚡ *Status:* ${formData.status}\n\n` +
    `Thank you for your business!`;

  // Render temp container for PDF Blob generation
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '-9999px';
  container.style.width = '800px';
  container.innerHTML = generateInvoiceHTML();
  document.body.appendChild(container);

  let pdfFile = null;
  const pdfFilename = `Lenzora_Invoice_${invoiceNo}.pdf`;

  if (window.html2pdf) {
    try {
      const opt = {
        margin: [10, 10, 10, 10],
        filename: pdfFilename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      const pdfBlob = await html2pdf().set(opt).from(container.firstElementChild).output('blob');
      pdfFile = new File([pdfBlob], pdfFilename, { type: 'application/pdf' });
    } catch (err) {
      console.warn('PDF generation error for WhatsApp share:', err);
    }
  }

  document.body.removeChild(container);

  // Check if Native Web Share API supports file sharing (Mobile browsers)
  if (pdfFile && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
    try {
      await navigator.share({
        title: `Invoice ${invoiceNo}`,
        text: message,
        files: [pdfFile]
      });
      return;
    } catch (shareErr) {
      if (shareErr.name !== 'AbortError') {
        console.warn('Web share failed, falling back to direct WhatsApp link:', shareErr);
      } else {
        return;
      }
    }
  }

  // Desktop / Web Fallback:
  // 1. Trigger PDF download
  savePDF();

  // 2. Open WhatsApp Web / App with pre-filled message
  let waUrl = '';
  if (cleanPhone) {
    waUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(message)}`;
  } else {
    waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  }

  setTimeout(() => {
    window.open(waUrl, '_blank');
  }, 500);
}

function printInvoice() {
  const formData = getFormData();
  const printWin = window.open('', '_blank');
  printWin.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Invoice - ${formData.invoiceNo}</title>
        <style>
          body { font-family: sans-serif; margin: 0; padding: 20px; background: #fff; }
          @page { margin: 10mm; size: A4; }
        </style>
      </head>
      <body>${generateInvoiceHTML()}</body>
    </html>
  `);
  printWin.document.close();
  printWin.focus();
  setTimeout(() => { printWin.print(); }, 600);
}

// Modal Backdrop Close Handler
window.onclick = function(e) {
  const previewModal = document.getElementById('previewModal');
  const settingsModal = document.getElementById('settingsModal');
  if (e.target === previewModal) previewModal.style.display = 'none';
  if (e.target === settingsModal) settingsModal.style.display = 'none';
};
