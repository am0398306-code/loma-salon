/**
 * Loma Salon — Google Sheets Auto-Sync (+1 Forever, No Limit)
 *
 * Setup (takes 30 seconds):
 * 1. Open your Google Sheet:
 *    https://docs.google.com/spreadsheets/d/1vaskWVTzKt2PcsmiZDXu2vwdAQkytnEU6rDnG7vkEgE/edit
 * 2. Click Extensions -> Apps Script
 * 3. Delete any existing code and paste this entire file, then Save (Ctrl+S).
 * 4. Click Deploy -> New deployment -> Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Click Deploy, authorize, copy the Web App URL, and paste it into
 *    SHEET_WEBHOOK_URL in js/db.js (or send it to me and I will wire it live!).
 */

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];

    // Temporary manager wipe action (clears all client rows, keeps header row 1)
    if (data.action === 'clear_all') {
      var lastRow = sheet.getLastRow();
      if (lastRow > 1) {
        sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).clearContent();
      }
      return ContentService.createTextOutput(JSON.stringify({ ok: true, cleared: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var rawPhone = String(data.clientPhone || '').trim();
    var phoneDigits = rawPhone.replace(/\D/g, '');
    if (!phoneDigits) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'NO_PHONE' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var values = sheet.getDataRange().getValues();
    var foundRow = -1;
    for (var i = 1; i < values.length; i++) {
      var rowDigits = String(values[i][0] || '').replace(/\D/g, '');
      if (rowDigits === phoneDigits) {
        foundRow = i + 1; // 1-indexed row
        break;
      }
    }

    var nowStr = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd HH:mm');
    var clientName = String(data.clientName || '');
    var barber = String(data.barberNameAr || data.barberNameEn || '');
    var service = String(data.serviceNameAr || data.serviceNameEn || '');
    var dateStr = String(data.date || '');

    if (foundRow > 0) {
      // Existing client -> increment total haircuts by +1 forever (no limit!)
      var currentCount = Number(sheet.getRange(foundRow, 3).getValue()) || 0;
      var newCount = currentCount + 1;
      sheet.getRange(foundRow, 1, 1, 7).setValues([[
        "'" + phoneDigits,
        clientName || values[foundRow - 1][1],
        newCount,
        barber,
        service,
        dateStr,
        nowStr
      ]]);
    } else {
      // New client -> append row starting at 1
      sheet.appendRow([
        "'" + phoneDigits,
        clientName,
        1,
        barber,
        service,
        dateStr,
        nowStr
      ]);
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
