function doGet() {
  return HtmlService.createTemplateFromFile('index').evaluate()
    .setTitle('บัญชีบันทึกการลากำลังพล ศฝ.นศท.มทบ.21')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function _file() {
  const p = PropertiesService.getScriptProperties();
  const id = p.getProperty('FILE_ID');
  if (id) return DriveApp.getFileById(id);
  const f = DriveApp.createFile('leave-data.json', '{}', MimeType.PLAIN_TEXT);
  p.setProperty('FILE_ID', f.getId());
  return f;
}

function getData() { return _file().getBlob().getDataAsString(); }

function checkPass(pass) {
  const real = PropertiesService.getScriptProperties().getProperty('EDIT_PASS');
  return !!real && pass === real;
}

function saveData(json, pass) {
  if (!checkPass(pass)) throw new Error('รหัสผ่านไม่ถูกต้อง');
  JSON.parse(json);
  _file().setContent(json);
}

const EVIDENCE_FOLDER_ID = '1cKDgkaCcTn0xQf5qYw0zVyWRNZ0fnDda';
const ALLOWED_EXT = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', bmp: 'image/bmp' };
const MAX_BYTES = 5 * 1024 * 1024;

function uploadEvidence(base64Data, originalName, pass) {
  if (!checkPass(pass)) throw new Error('รหัสผ่านไม่ถูกต้อง');
  const ext = (originalName.split('.').pop() || '').toLowerCase();
  if (!ALLOWED_EXT[ext]) throw new Error('รองรับเฉพาะไฟล์ PDF, JPG, PNG, BMP');
  const bytes = Utilities.base64Decode(base64Data);
  if (bytes.length > MAX_BYTES) throw new Error('ไฟล์ใหญ่เกิน 5 MB');
  const stamp = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd_HHmmss');
  const blob = Utilities.newBlob(bytes, ALLOWED_EXT[ext], stamp + '_' + originalName);
  const file = DriveApp.getFolderById(EVIDENCE_FOLDER_ID).createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { id: file.getId(), url: file.getUrl(), name: file.getName() };
}