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
// Aviso interno por cada registro nuevo (separa varios correos con coma)
const NOTIFY_TO = 'kenneth.chinchilla@xtt.com.mx';
const EVENT_NAME = 'XTT CX Academy 2027';

// Datos del evento para el correo de confirmación
const SITE_URL = 'https://xtt-mx.github.io/xtt-cx-academy/';
const LOGO_URL = SITE_URL + 'brand/xtt-email.png';
const FORMAT = 'En línea';
const DURATION = '1 h 30 min por sesión';
const TIME = 'Por confirmar'; // cámbialo cuando se confirme, p. ej. '10:00 a.m. (hora CDMX)'

// Una columna con casilla por sesión. `key` es el prefijo que manda la landing ("6 ene: Five9").
const SESSIONS = [
  {
    key: '6 ene', header: 'Día 1 · 6 ene (Five9)',
    day: '06', weekday: 'Miércoles', title: 'Five9', category: 'Contact Center Cloud',
  },
  {
    key: '7 ene', header: 'Día 2 · 7 ene (Heynow + Khomp)',
    day: '07', weekday: 'Jueves', title: 'Heynow + Khomp', category: 'Soluciones complementarias para CX',
  },
  {
    key: '14 ene', header: 'Día 3 · 14 ene (Ecosistema XTT)',
    day: '14', weekday: 'Jueves', title: 'Integración del ecosistema XTT',
    category: 'Arquitectura y dimensionamiento de soluciones CX',
  },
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
        sendConfirmation(p, flags);
      } catch (mailErr) {
        console.error('Correo de confirmación no enviado: ' + mailErr);
      }
    }
    if (NOTIFY_TO) {
      try {
        sendNotification(p, flags, row - 1); // row - 1 = registros sin contar el encabezado
      } catch (notifyErr) {
        console.error('Aviso interno no enviado: ' + notifyErr);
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

function sendConfirmation(p, flags) {
  const name = String(p.nombre || '').trim();
  const chosen = SESSIONS.filter((s, i) => flags[i]);
  MailApp.sendEmail({
    to: p.email,
    name: 'XTT CX Academy',
    subject: 'Registro confirmado: ' + EVENT_NAME,
    body: buildEmailText(name, chosen), // versión de solo texto (clientes sin HTML)
    htmlBody: buildEmailHtml(name, chosen),
  });
}

function buildEmailText(name, chosen) {
  return (
    'Hola ' + name + ',\n\n' +
    'Tu registro a ' + EVENT_NAME + ' quedó confirmado para:\n\n' +
    chosen.map((s) => '• ' + s.day + ' ene: ' + s.title + ' (' + s.category + ')').join('\n') + '\n\n' +
    'Modalidad: ' + FORMAT + '\nDuración: ' + DURATION + '\nHorario: ' + TIME + '\n\n' +
    'Te enviaremos el enlace de acceso antes de cada sesión.\n' +
    'Programa completo: ' + SITE_URL + '#programa\n\n' +
    'Equipo XTT'
  );
}

/**
 * Plantilla HTML del correo. Hecha con tablas y estilos en línea para que se vea igual
 * en Gmail, Outlook y Apple Mail. Misma línea visual que la landing: negro, azul XTT,
 * fechas grandes en bloques.
 */
function buildEmailHtml(name, chosen) {
  const INK = '#060607';
  const PAPER = '#f4f4f1';
  const BLUE = '#0a2dff';
  const GRAPHITE = '#4a4a52';
  const DISPLAY = "'League Gothic','Arial Narrow','Helvetica Neue',Arial,sans-serif";
  const TEXT = "Lato,'Helvetica Neue',Helvetica,Arial,sans-serif";

  const rows = chosen.map((s) => (
    '<tr><td style="padding:0 0 12px 0;">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;background:#ffffff;">' +
        '<tr>' +
          '<td width="84" align="center" valign="middle" style="background:' + BLUE + ';padding:14px 0;">' +
            '<div style="font-family:' + DISPLAY + ';font-size:40px;line-height:40px;color:#ffffff;font-weight:bold;">' + s.day + '</div>' +
            '<div style="font-family:' + DISPLAY + ';font-size:15px;line-height:18px;color:#ffffff;letter-spacing:1px;">ENE</div>' +
          '</td>' +
          '<td valign="middle" style="padding:14px 18px;font-family:' + TEXT + ';">' +
            '<div style="font-size:12px;line-height:16px;color:' + GRAPHITE + ';">' + s.weekday + ' ' + Number(s.day) + ' de enero</div>' +
            '<div style="font-size:17px;line-height:22px;color:' + INK + ';font-weight:bold;padding-top:2px;">' + esc(s.title) + '</div>' +
            '<div style="font-size:14px;line-height:19px;color:' + GRAPHITE + ';">' + esc(s.category) + '</div>' +
          '</td>' +
        '</tr>' +
      '</table>' +
    '</td></tr>'
  )).join('');

  const fact = (label, value) => (
    '<td valign="top" style="padding:0 16px 0 0;font-family:' + TEXT + ';">' +
      '<div style="font-size:12px;line-height:16px;color:#a3a3ad;">' + label + '</div>' +
      '<div style="font-size:14px;line-height:20px;color:#ffffff;font-weight:bold;">' + esc(value) + '</div>' +
    '</td>'
  );

  return (
    '<!doctype html><html lang="es"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="color-scheme" content="light only"><title>' + EVENT_NAME + '</title>' +
    '<link href="https://fonts.googleapis.com/css2?family=League+Gothic&family=Lato:wght@400;700&display=swap" rel="stylesheet">' +
    '</head>' +
    '<body style="margin:0;padding:0;background:' + PAPER + ';">' +
    // Texto de vista previa (bandeja de entrada)
    '<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Tu lugar en ' + EVENT_NAME + ' está reservado. Estas son tus sesiones.</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:' + PAPER + ';">' +
    '<tr><td align="center" style="padding:24px 12px;">' +
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;border-collapse:collapse;">' +

      // Cabecera: logo + evento
      '<tr><td style="background:' + INK + ';padding:28px 32px 0 32px;">' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
          '<td valign="middle"><img src="' + LOGO_URL + '" width="48" height="48" alt="XTT" style="display:block;border:0;"></td>' +
          '<td align="right" valign="middle" style="font-family:' + DISPLAY + ';font-size:18px;letter-spacing:1px;color:#a3a3ad;">CX ACADEMY 2027</td>' +
        '</tr></table>' +
      '</td></tr>' +

      // Titular
      '<tr><td style="background:' + INK + ';padding:36px 32px 8px 32px;">' +
        '<div style="font-family:' + DISPLAY + ';font-size:52px;line-height:50px;color:#ffffff;text-transform:uppercase;">Tu lugar está<br><span style="color:#8fa6ff;">reservado</span></div>' +
      '</td></tr>' +
      '<tr><td style="background:' + INK + ';padding:16px 32px 28px 32px;font-family:' + TEXT + ';font-size:16px;line-height:24px;color:#e6e6ea;">' +
        'Hola ' + esc(name) + ', tu registro a <strong style="color:#ffffff;">' + EVENT_NAME + '</strong> quedó confirmado. ' +
        'Te esperamos para conocer a fondo nuestro ecosistema CX.' +
      '</td></tr>' +

      // Datos clave
      '<tr><td style="background:' + INK + ';padding:0 32px 32px 32px;">' +
        '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #2a2a2e;"><tr>' +
          '<td colspan="3" style="height:16px;line-height:16px;font-size:0;">&nbsp;</td></tr><tr>' +
          fact('Modalidad', FORMAT) + fact('Duración', DURATION) + fact('Horario', TIME) +
        '</tr></table>' +
      '</td></tr>' +

      // Franja azul (bloques)
      '<tr><td style="background:' + BLUE + ';height:8px;line-height:8px;font-size:0;">&nbsp;</td></tr>' +

      // Sesiones
      '<tr><td style="background:' + PAPER + ';padding:32px 32px 8px 32px;">' +
        '<div style="font-family:' + DISPLAY + ';font-size:26px;line-height:30px;color:' + INK + ';text-transform:uppercase;padding-bottom:14px;">Tus sesiones</div>' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + rows + '</table>' +
      '</td></tr>' +

      // Próximos pasos + botón
      '<tr><td style="background:' + PAPER + ';padding:8px 32px 32px 32px;font-family:' + TEXT + ';font-size:15px;line-height:23px;color:' + GRAPHITE + ';">' +
        'Te enviaremos el enlace de acceso a este correo antes de cada sesión. Mientras tanto, puedes revisar el programa completo.' +
        '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px;"><tr>' +
          '<td style="background:' + BLUE + ';">' +
            '<a href="' + SITE_URL + '#programa" style="display:inline-block;padding:14px 26px;font-family:' + TEXT + ';font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none;">Ver el programa</a>' +
          '</td>' +
        '</tr></table>' +
      '</td></tr>' +

      // Pie
      '<tr><td style="background:' + INK + ';padding:24px 32px;font-family:' + TEXT + ';font-size:12px;line-height:18px;color:#a3a3ad;">' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
          '<td valign="top" width="44"><img src="' + LOGO_URL + '" width="28" height="28" alt="XTT" style="display:block;border:0;"></td>' +
          '<td valign="top">XTT CX Academy es un programa de capacitación comercial de XTT para su red de partners.<br>' +
            'Recibes este correo porque te registraste en <a href="' + SITE_URL + '" style="color:#ffffff;">' + SITE_URL.replace('https://', '').replace(/\/$/, '') + '</a>.<br>' +
            '<a href="https://xtt.com.mx/" style="color:#ffffff;">xtt.com.mx</a>' +
          '</td>' +
        '</tr></table>' +
      '</td></tr>' +

    '</table></td></tr></table></body></html>'
  );
}

/** Aviso interno: datos del registro, sesiones, total acumulado y enlace a la hoja. */
function sendNotification(p, flags, total) {
  const name = String(p.nombre || '').trim();
  const company = String(p.empresa || '').trim();
  const chosen = SESSIONS.filter((s, i) => flags[i]);
  const sheetUrl = 'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit';
  const fields = [
    ['Nombre', name],
    ['Email', String(p.email || '').trim().toLowerCase()],
    ['Empresa', company],
    ['Cargo', p.cargo],
    ['País', p.pais],
    ['Teléfono', p.telefono || '(no indicó)'],
    ['Sesiones', chosen.map((s) => 'Día ' + (SESSIONS.indexOf(s) + 1) + ' · ' + Number(s.day) + ' ene: ' + s.title).join('\n')],
  ];

  MailApp.sendEmail({
    to: NOTIFY_TO,
    name: 'XTT CX Academy',
    replyTo: String(p.email || '').trim(), // responder le escribe directo al partner
    subject: 'Nuevo registro: ' + name + (company ? ' (' + company + ')' : '') + ' · ' + EVENT_NAME,
    body:
      'Nuevo registro en ' + EVENT_NAME + ' (total: ' + total + ').\n\n' +
      fields.map(([k, v]) => k + ': ' + String(v || '').replace(/\n/g, '; ')).join('\n') +
      '\n\nVer todos los registros: ' + sheetUrl,
    htmlBody: buildNotificationHtml(fields, total, sheetUrl),
  });
}

function buildNotificationHtml(fields, total, sheetUrl) {
  const INK = '#060607';
  const BLUE = '#0a2dff';
  const GRAPHITE = '#4a4a52';
  const TEXT = "Lato,'Helvetica Neue',Helvetica,Arial,sans-serif";
  const DISPLAY = "'League Gothic','Arial Narrow','Helvetica Neue',Arial,sans-serif";

  const rows = fields.map(([k, v]) => (
    '<tr>' +
      '<td valign="top" width="110" style="padding:10px 12px 10px 0;border-bottom:1px solid #e2e2dd;font-family:' + TEXT + ';font-size:13px;color:' + GRAPHITE + ';">' + esc(k) + '</td>' +
      '<td valign="top" style="padding:10px 0;border-bottom:1px solid #e2e2dd;font-family:' + TEXT + ';font-size:14px;line-height:20px;color:' + INK + ';font-weight:bold;">' +
        esc(v).replace(/\n/g, '<br>') +
      '</td>' +
    '</tr>'
  )).join('');

  return (
    '<!doctype html><html lang="es"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
    '<body style="margin:0;padding:0;background:#f4f4f1;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f4f1;">' +
    '<tr><td align="center" style="padding:24px 12px;">' +
    '<table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;border-collapse:collapse;">' +
      '<tr><td style="background:' + INK + ';padding:20px 28px;">' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
          '<td valign="middle"><img src="' + LOGO_URL + '" width="36" height="36" alt="XTT" style="display:block;border:0;"></td>' +
          '<td align="right" valign="middle" style="font-family:' + DISPLAY + ';font-size:16px;letter-spacing:1px;color:#a3a3ad;">CX ACADEMY 2027</td>' +
        '</tr></table>' +
      '</td></tr>' +
      '<tr><td style="background:' + INK + ';padding:4px 28px 24px 28px;">' +
        '<div style="font-family:' + DISPLAY + ';font-size:34px;line-height:36px;color:#ffffff;text-transform:uppercase;">Nuevo registro</div>' +
        '<div style="font-family:' + TEXT + ';font-size:14px;line-height:20px;color:#a3a3ad;padding-top:4px;">' +
          'Llevan <strong style="color:#ffffff;">' + total + '</strong> ' + (total === 1 ? 'registro' : 'registros') + ' en total.' +
        '</div>' +
      '</td></tr>' +
      '<tr><td style="background:' + BLUE + ';height:6px;line-height:6px;font-size:0;">&nbsp;</td></tr>' +
      '<tr><td style="background:#ffffff;padding:16px 28px 8px 28px;">' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">' + rows + '</table>' +
      '</td></tr>' +
      '<tr><td style="background:#ffffff;padding:16px 28px 28px 28px;">' +
        '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>' +
          '<td style="background:' + BLUE + ';">' +
            '<a href="' + sheetUrl + '" style="display:inline-block;padding:12px 22px;font-family:' + TEXT + ';font-size:14px;font-weight:bold;color:#ffffff;text-decoration:none;">Ver todos los registros</a>' +
          '</td>' +
        '</tr></table>' +
        '<div style="font-family:' + TEXT + ';font-size:12px;line-height:18px;color:' + GRAPHITE + ';padding-top:14px;">' +
          'Si respondes este correo, la respuesta le llega directamente a la persona registrada.' +
        '</div>' +
      '</td></tr>' +
    '</table></td></tr></table></body></html>'
  );
}

/** Escapa texto para insertarlo en HTML. */
function esc(v) {
  return String(v || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
