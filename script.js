let itemIndex = 0;

document.addEventListener('DOMContentLoaded', () => {
  loadLogoAsBase64();
  document.getElementById('invoiceNo').value = 'INV-' + Date.now().toString().slice(-6);
  document.getElementById('invoiceDate').value = new Date().toISOString().slice(0, 10);
  const due = new Date();
  due.setDate(due.getDate() + 30);
  document.getElementById('dueDate').value = due.toISOString().slice(0, 10);
  addItem();
});

function loadLogoAsBase64() {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = 'Lenzora logo.png';
  img.onload = function() {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const dataUrl = canvas.toDataURL('image/png');
    localStorage.setItem('lenzoraLogo', dataUrl);
    const wm = document.getElementById('watermarkImg');
    if (wm) wm.src = dataUrl;
  };

  const card = new Image();
  card.crossOrigin = 'anonymous';
  card.src = 'Lenzora Card.png';
  card.onload = function() {
    const canvas = document.createElement('canvas');
    canvas.width = card.naturalWidth;
    canvas.height = card.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(card, 0, 0);
    localStorage.setItem('lenzoraCard', canvas.toDataURL('image/png'));
  };
}

function addItem() {
  itemIndex++;
  const tbody = document.getElementById('itemsBody');
  const tr = document.createElement('tr');
  tr.id = 'item-' + itemIndex;
  tr.innerHTML = `
    <td class="col-no">${itemIndex}</td>
    <td><input type="text" placeholder="Item description" oninput="calcTotals()"></td>
    <td><input type="number" value="1" min="1" oninput="calcTotals()"></td>
    <td><input type="number" value="0" min="0" step="0.01" oninput="calcTotals()"></td>
    <td class="col-amount"><span class="item-total">0.00</span></td>
    <td><button class="btn-remove" onclick="removeItem(this)">&times;</button></td>
  `;
  tbody.appendChild(tr);
  calcTotals();
}

function removeItem(btn) {
  const row = btn.closest('tr');
  row.remove();
  renumberItems();
  calcTotals();
}

function renumberItems() {
  const rows = document.querySelectorAll('#itemsBody tr');
  rows.forEach((row, i) => {
    row.querySelector('.col-no').textContent = i + 1;
  });
}

function calcTotals() {
  const rows = document.querySelectorAll('#itemsBody tr');
  let subtotal = 0;
  rows.forEach(row => {
    const qty = parseFloat(row.querySelectorAll('input')[1]?.value) || 0;
    const rate = parseFloat(row.querySelectorAll('input')[2]?.value) || 0;
    const amount = qty * rate;
    row.querySelector('.item-total').textContent = amount.toFixed(2);
    subtotal += amount;
  });

  const discount = parseFloat(document.getElementById('discount').value) || 0;
  const tax = parseFloat(document.getElementById('tax').value) || 0;

  const afterDiscount = subtotal - (subtotal * discount / 100);
  const total = afterDiscount + (afterDiscount * tax / 100);

  document.getElementById('subtotal').textContent = subtotal.toFixed(2);
  document.getElementById('total').textContent = total.toFixed(2);
}

function previewInvoice() {
  const previewArea = document.getElementById('previewArea');
  previewArea.innerHTML = generateInvoiceHTML();
  document.getElementById('previewModal').style.display = 'block';
}

function closePreview() {
  document.getElementById('previewModal').style.display = 'none';
}

function printInvoice() {
  const invoiceNo = document.getElementById('invoiceNo').value;
  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html>
      <head>
        <title>${invoiceNo}</title>
        <link rel="stylesheet" href="style.css">
        <style>
          body { padding: 20px; background: #fff; }
          .actions, .btn-add, .btn-remove, .close, .modal { display: none !important; }
          .watermark-logo { display: block !important; }
          @page { margin: 12mm; }
        </style>
      </head>
      <body>${generateInvoiceHTML()}</body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => { printWindow.print(); }, 800);
}

function savePDF() {
  const invoiceNo = document.getElementById('invoiceNo').value;
  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html>
      <head>
        <title>${invoiceNo}</title>
        <link rel="stylesheet" href="style.css">
        <style>
          body { padding: 20px; background: #fff; }
          .actions, .btn-add, .btn-remove, .close, .modal { display: none !important; }
          .watermark-logo { display: block !important; }
          @page { margin: 12mm; }
        </style>
      </head>
      <body>${generateInvoiceHTML()}</body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => { printWindow.print(); }, 800);
}

function resetInvoice() {
  if (!confirm('Reset all invoice data?')) return;
  document.getElementById('itemsBody').innerHTML = '';
  itemIndex = 0;
  addItem();
  document.getElementById('discount').value = 0;
  document.getElementById('tax').value = 0;
  document.getElementById('notes').value = '';
  document.getElementById('invoiceNo').value = 'INV-' + Date.now().toString().slice(-6);
  document.getElementById('invoiceDate').value = new Date().toISOString().slice(0, 10);
  const due = new Date();
  due.setDate(due.getDate() + 30);
  document.getElementById('dueDate').value = due.toISOString().slice(0, 10);
  document.querySelectorAll('.to input').forEach(i => i.value = '');
  calcTotals();
}

function generateInvoiceHTML() {
  const get = id => document.getElementById(id).value;
  const getVal = id => document.getElementById(id).textContent;

  let itemsHtml = '';
  document.querySelectorAll('#itemsBody tr').forEach((row, i) => {
    const desc = row.querySelectorAll('input')[0]?.value || '';
    const qty = row.querySelectorAll('input')[1]?.value || 0;
    const rate = row.querySelectorAll('input')[2]?.value || 0;
    const amt = row.querySelector('.item-total')?.textContent || '0.00';
    itemsHtml += `<tr>
      <td style="padding:8px 10px;border-bottom:1px solid #f0f0f0;text-align:center;background:#fff">${i + 1}</td>
      <td style="padding:8px 10px;border-bottom:1px solid #f0f0f0;background:#fff">${desc}</td>
      <td style="padding:8px 10px;border-bottom:1px solid #f0f0f0;text-align:center;background:#fff">${qty}</td>
      <td style="padding:8px 10px;border-bottom:1px solid #f0f0f0;text-align:right;background:#fff">LKR ${parseFloat(rate).toFixed(2)}</td>
      <td style="padding:8px 10px;border-bottom:1px solid #f0f0f0;text-align:right;font-weight:600;background:#fff">LKR ${amt}</td>
    </tr>`;
  });

  const logoBase64 = localStorage.getItem('lenzoraLogo') || 'Lenzora logo.png';

  const subtotal = parseFloat(getVal('subtotal')) || 0;
  const discountPct = parseFloat(get('discount')) || 0;
  const taxPct = parseFloat(get('tax')) || 0;
  const discountAmt = subtotal * discountPct / 100;
  const afterDiscount = subtotal - discountAmt;
  const taxAmt = afterDiscount * taxPct / 100;

  const cardBase64 = localStorage.getItem('lenzoraCard') || 'Lenzora Card.png';

  return `
    <div style="background:#fff;border-radius:12px;overflow:hidden;position:relative;border:1px solid rgba(0,0,0,0.05)">
      <img src="${logoBase64}" alt="" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-15deg);opacity:0.05;pointer-events:none;z-index:0;user-select:none;max-width:350px;width:55%">

      <div style="background:#1a1a1a;padding:22px 32px 18px;display:flex;justify-content:space-between;align-items:flex-start;gap:16px;position:relative;z-index:1">
        <div style="position:absolute;bottom:0;left:0;right:0;height:4px;background:#FF6B00"></div>
        <div style="display:flex;align-items:center;gap:14px">
          <img src="${logoBase64}" alt="Lenzora Logo" style="max-height:60px;width:auto;display:block;border-radius:8px">
          <div>
            <div style="font-size:18px;font-weight:800;color:#fff;letter-spacing:-0.3px">Lenzora</div>
            <div style="font-size:10px;color:#FF6B00;font-weight:600;text-transform:uppercase;letter-spacing:1.5px;margin-top:2px">Invoice / Receipt</div>
          </div>
        </div>
        <div style="text-align:right;flex-shrink:0">
          <div style="display:inline-block;background:#FF6B00;color:#fff;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;padding:3px 10px;border-radius:4px;margin-bottom:8px">INVOICE</div>
          <div style="margin-bottom:3px;display:flex;justify-content:flex-end;align-items:center;gap:6px">
            <span style="font-size:9px;font-weight:700;color:rgba(255,255,255,0.5);text-transform:uppercase;letter-spacing:0.5px">Invoice No:</span>
            <span style="font-size:13px;font-weight:700;color:#fff">${get('invoiceNo')}</span>
          </div>
          <div style="margin-bottom:3px;display:flex;justify-content:flex-end;align-items:center;gap:6px">
            <span style="font-size:9px;font-weight:700;color:rgba(255,255,255,0.5);text-transform:uppercase;letter-spacing:0.5px">Date:</span>
            <span style="font-size:12px;font-weight:600;color:#fff">${get('invoiceDate')}</span>
          </div>
          <div style="display:flex;justify-content:flex-end;align-items:center;gap:6px">
            <span style="font-size:9px;font-weight:700;color:rgba(255,255,255,0.5);text-transform:uppercase;letter-spacing:0.5px">Due Date:</span>
            <span style="font-size:12px;font-weight:600;color:#fff">${get('dueDate')}</span>
          </div>
        </div>
      </div>

      <div style="padding:24px 32px 8px;position:relative;z-index:1">
        <div style="max-width:420px;margin-bottom:24px">
          <div style="font-size:11px;font-weight:800;color:#FF6B00;margin-bottom:8px;text-transform:uppercase;letter-spacing:1.5px;padding-left:14px;position:relative">
            <span style="position:absolute;left:0;top:2px;bottom:2px;width:3px;background:#FF6B00;border-radius:2px"></span>Bill To
          </div>
          <p style="font-size:15px;font-weight:700;color:#1a1a1a;margin-bottom:3px">${get('clientName')}</p>
          <p style="font-size:13px;color:#636e72">${get('clientAddress')}</p>
          <p style="font-size:13px;color:#636e72">${get('clientEmail')}</p>
          <p style="font-size:13px;color:#636e72">${get('clientPhone')}</p>
        </div>

        <table style="width:100%;border-collapse:separate;border-spacing:0;border-radius:8px;overflow:hidden;border:1.5px solid #e8e8e8;margin-bottom:20px">
          <thead>
            <tr style="background:#1a1a1a">
              <th style="padding:10px 12px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#fff;text-align:center">#</th>
              <th style="padding:10px 12px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#fff;text-align:left">Description</th>
              <th style="padding:10px 12px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#fff;text-align:center">Qty</th>
              <th style="padding:10px 12px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#fff;text-align:right">Rate</th>
              <th style="padding:10px 12px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#fff;text-align:right">Amount</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>

        <div style="display:grid;grid-template-columns:1fr 260px;gap:24px;position:relative;z-index:1">
          <div>
            <p style="font-size:11px;font-weight:800;color:#FF6B00;margin-bottom:6px;text-transform:uppercase;letter-spacing:1px">Notes</p>
            <p style="font-size:13px;color:#636e72">${get('notes') || 'Thank you for your business'}</p>
          </div>
          <div style="background:#1a1a1a;border-radius:12px;padding:16px 20px">
            <div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;color:#ccc">
              <span>Subtotal</span><span>LKR ${getVal('subtotal')}</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;color:#ccc">
              <span>Discount (${get('discount')}%)</span><span>-LKR ${discountAmt.toFixed(2)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;color:#ccc">
              <span>Tax (${get('tax')}%)</span><span>LKR ${taxAmt.toFixed(2)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;border-top:2px solid rgba(255,107,0,0.3);margin-top:6px;padding-top:12px;font-size:18px;font-weight:800;color:#fff">
              <span>Total</span><span style="color:#FF6B00">LKR ${getVal('total')}</span>
            </div>
          </div>
        </div>
      </div>

      <div style="background:#1a1a1a;padding:16px 32px 18px;margin-top:6px;position:relative;z-index:1">
        <div style="position:absolute;top:0;left:0;right:0;height:4px;background:#FF6B00"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:center">
          <div>
            <div style="font-size:9px;font-weight:700;color:#FF6B00;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:4px">Contact</div>
            <p style="font-size:13px;color:rgba(255,255,255,0.85);line-height:1.5;font-weight:500">+94 76 1736 756</p>
          </div>
          <div style="text-align:center">
            <img src="${cardBase64}" alt="Payment Cards" style="max-width:100%;width:auto;max-height:90px;display:inline-block;border-radius:8px">
          </div>
        </div>
      </div>
    </div>
  `;
}

window.onclick = function(e) {
  const modal = document.getElementById('previewModal');
  if (e.target === modal) modal.style.display = 'none';
};
