/**
 * Heynow Partner Academy 2027: receptor de registros.
 *
 * Pega este archivo en Extensiones > Apps Script de la hoja de cálculo
 * donde quieres recibir los registros e impleméntalo como "Aplicación web"
 * (ver README.md del proyecto).
 */

const SHEET_NAME = 'Registros';
const SEND_CONFIRMATION = true; // envía un correo de confirmación al partner registrado
const EVENT_NAME = 'Heynow Partner Academy 2027';

const HEADERS = [
  'Fecha de registro', 'Nombre', 'Email', 'Empresa', 'Cargo', 'País', 'Teléfono', 'Sesiones', 'Origen',
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const p = (e && e.parameter) || {};

    // Validación mínima del lado del servidor
    const required = ['nombre', 'email', 'empresa', 'cargo', 'pais', 'sesiones'];
    const missing = required.filter((k) => !String(p[k] || '').trim());
    if (missing.length) return json({ result: 'error', error: 'missing:' + missing.join(',') });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) return json({ result: 'error', error: 'invalid-email' });

    const sheet = getSheet();
    sheet.appendRow([
      new Date(),
      clean(p.nombre), clean(p.email).toLowerCase(), clean(p.empresa), clean(p.cargo),
      clean(p.pais), clean(p.telefono), clean(p.sesiones), clean(p.origen),
    ]);

    if (SEND_CONFIRMATION) sendConfirmation(p);
    return json({ result: 'success' });
  } catch (err) {
    return json({ result: 'error', error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Permite comprobar en el navegador que la implementación responde. */
function doGet() {
  return json({ result: 'ok', service: EVENT_NAME });
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

function sendConfirmation(p) {
  const sesiones = String(p.sesiones).split(' | ').map((s) => '• ' + s).join('\n');
  MailApp.sendEmail({
    to: p.email,
    subject: 'Registro confirmado: ' + EVENT_NAME,
    body:
      'Hola ' + clean(p.nombre) + ',\n\n' +
      'Tu registro a ' + EVENT_NAME + ' quedó confirmado para:\n\n' + sesiones + '\n\n' +
      'Modalidad: en línea · 1 h 30 min por sesión.\n' +
      'Te enviaremos el enlace de acceso antes de cada sesión.\n\n' +
      'Equipo XTT',
  });
}

/** Evita inyección de fórmulas en Sheets (=, +, -, @ al inicio). */
function clean(v) {
  const s = String(v || '').trim().slice(0, 300);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
