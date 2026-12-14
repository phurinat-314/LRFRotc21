// 1. สำหรับรับคำสั่งอ่านข้อมูล (GET) เช่น ?action=getList
function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || 'ping';

    if (action === 'getList') {
      const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Sheet1');
      const rows = sheet.getDataRange().getValues();
      return jsonResponse({ ok: true, data: rows });
    }

    return jsonResponse({ ok: true, message: 'API is ready' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

// 2. สำหรับรับคำสั่งบันทึก/แก้ไข/ลบข้อมูล (POST)
function doPost(e) {
  try {
    // แปลงข้อมูล JSON ที่หน้าเว็บส่งมา
    const body = JSON.parse(e.postData.contents);
    const action = body.action;

    if (action === 'addItem') {
      const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Sheet1');
      sheet.appendRow([new Date(), body.name, body.detail]);
      return jsonResponse({ ok: true, message: 'บันทึกสำเร็จ' });
    }

    return jsonResponse({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

// ฟังก์ชันช่วยส่งผลลัพธ์กลับเป็น JSON
function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}