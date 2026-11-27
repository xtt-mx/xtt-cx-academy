/**
 * XTT CX Academy 2027: receptor de registros.
 *
 * Proyecto de Apps Script implementado como "Aplicación web" (ver README.md).
 * Escribe en la hoja indicada por SHEET_ID; si SHEET_ID está vacío y el script
 * está vinculado a una hoja (Extensiones > Apps Script), usa esa hoja.
 */

// Hoja "XTT CX Academy 2027 · Registros"
const SHEET_ID = '1BlUV59ol0x4eh7jYoB2iRq_NOEHsfeBdpKsEQsG0jf8';
const SHEET_NAME = 'Registros';
const SEND_CONFIRMATION = true; // envía un correo de confirmación al partner registrado
const EVENT_NAME = 'XTT CX Academy 2027';

// Una columna con casilla por sesión. `key` es el prefijo que manda la landing ("6 ene: Five9").
const SESSIONS = [
  { key: '6 ene', header: 'Día 1 · 6 ene (Five9)' },
  { key: '7 ene', header: 'Día 2 · 7 ene (Heynow + Khomp)' },
  { key: '14 ene', header: 'Día 3 · 14 ene (Ecosistema XTT)' },
];
const FIRST_SESSION_COL = 8; // columna H

const HEADERS = [
  'Fecha de registro', 'Nombre', 'Email', 'Empresa', 'Cargo', 'País', 'Teléfono',
  ...SESSIONS.map((s) => s.header),
  'Origen',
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

    // "6 ene: Five9 | 7 ene: Heynow + Khomp" → [true, true, false]
    const chosen = String(p.sesiones).split('|').map((s) => s.split(':')[0].trim());
    const flags = SESSIONS.map((s) => chosen.includes(s.key));

    const sheet = getSheet();
    sheet.appendRow([
      new Date(),
      clean(p.nombre), clean(p.email).toLowerCase(), clean(p.empresa), clean(p.cargo),
      clean(p.pais), asText(p.telefono),
      ...flags,
      clean(p.origen),
    ]);
    // Muestra las sesiones como casillas marcadas / sin marcar
    const row = sheet.getLastRow();
    sheet.getRange(row, FIRST_SESSION_COL, 1, SESSIONS.length).insertCheckboxes().setValues([flags]);

    // Si el correo falla (p. ej. cuota diaria), el registro ya quedó guardado.
    if (SEND_CONFIRMATION) {
      try {
        sendConfirmation(p);
      } catch (mailErr) {
        console.error('Correo de confirmación no enviado: ' + mailErr);
      }
    }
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
  const ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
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

/** Guarda el valor como texto (teléfonos: conserva +, ceros y espacios). */
function asText(v) {
  const s = String(v || '').trim().slice(0, 40);
  return s ? "'" + s : '';
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
