/**
 * PANELL PERSONAL · Fase 1: Finances
 * Part interna (Google Apps Script). Les dades viuen en aquest mateix full de càlcul.
 * Primera vegada: executa la funció "instalar" des de l'editor.
 */
const VERSIO = '1.3';
// Adreça on està publicada l'app (s'omple quan sapiguem on s'allotja).
const APP_URL = 'https://polrigoferrer.github.io/panelpersonal/';
// Enganxa aquí, entre les cometes, la "URL de la aplicación web" (acaba en /exec).
const WEB_URL = '';

const D = 'Despesa', I = 'Ingrés', T = 'Traspàs';
const PER_CLASSIFICAR = 'Per classificar';
const RETIRADA = 'Retirada d\'efectiu';
const INGRES_CAIXER = 'Ingrés al caixer';
const TRASPAS = 'Traspàs entre comptes';
const CADA_ANY = 'Cada any', UN_COP = 'Un cop', CADA_6 = 'Cada 6 mesos';

const PESTANYES = {
  Moviments: ['ID', 'Data', 'Tipus', 'Import', 'Categoria', 'Concepte', 'Mètode', 'Origen', 'Nota', 'Creat', 'Empremta', 'Compte', 'Destí'],
  Categories: ['Nom', 'Tipus', 'Pressupost', 'Icona', 'Paraules clau', 'Setmanal'],
  Comptes: ['Nom', 'Tipus', 'Saldo', 'Actualitzat'],
  Saldos: ['Data', 'Compte', 'Saldo'],
  Objectius: ['ID', 'Nom', 'Meta', 'Estalviat', 'Data límit', 'Icona', 'Nota', 'Creat', 'Mensual'],
  Extres: ['ID', 'Nom', 'Import', 'Data', 'Repeteix', 'Objectiu', 'Actiu'],
  Aportacions: ['Data', 'ObjectiuID', 'Import', 'Nota'],
  Fixos: ['ID', 'Nom', 'Tipus', 'Import', 'Dia', 'Categoria', 'Actiu', 'Compte'],
  Previstos: ['ID', 'Nom', 'Import', 'Data', 'Repeteix', 'Categoria', 'Compte', 'Avís dies', 'Actiu', 'Nota'],
  Informes: ['Mes', 'Generat', 'Puntuació', 'Ingressos', 'Despeses', 'Estalvi', 'Consells'],
  Config: ['Clau', 'Valor']
};
const EDITABLES = { Categories: 'Nom', Comptes: 'Nom', Objectius: 'ID', Fixos: 'ID', Previstos: 'ID', Extres: 'ID' };
const NUMERIQUES = ['Import', 'Pressupost', 'Saldo', 'Meta', 'Estalviat', 'Dia', 'Avís dies', 'Mensual'];
const DATES = ['Data', 'Data límit', 'Actualitzat', 'Creat'];

// Nom, tipus, pressupost, icona, paraules clau, compta per al límit setmanal
const CATEGORIES_INICIALS = [
  ['Supermercat', D, '', '🛒', 'mercadona, carrefour, lidl, aldi, dia , consum, bonpreu, bon preu, caprabo, eroski, condis, alcampo, esclat, supermerc, fruiteria, forn, pa ', 'sí'],
  ['Restaurants i bars', D, '', '🍽️', 'restaur, bar , cafe, cafeteria, glovo, just eat, uber eats, mcdonald, burger, pizz, kebab, sushi, cervesa, canya, dinar, sopar, esmorzar, vermut, entrepa, menu', 'sí'],
  ['Transport', D, '', '🚌', 'renfe, rodalies, tmb, metro, fgc, gasolin, benzin, repsol, cepsa, galp, shell, parking, parquing, aparcament, uber, cabify, taxi, peatge, autopist, bicing, bus ', 'sí'],
  ['Habitatge', D, '', '🏠', 'lloguer, alquiler, comunitat, hipoteca', 'no'],
  ['Subministraments', D, '', '💡', 'endesa, iberdrola, naturgy, aigues, aguas, movistar, vodafone, orange, digi, fibra, yoigo, o2 , pepephone, holaluz', 'no'],
  ['Compres', D, '', '🛍️', 'amazon, zara, decathlon, ikea, aliexpress, corte ingles, mediamarkt, primark, mango, shein, roba, sabates', 'sí'],
  ['Oci', D, '', '🎉', 'cine, cinema, entrades, ticketmaster, steam, playstation, discoteca, concert, festa, copes', 'sí'],
  ['Subscripcions', D, '', '🔁', 'spotify, netflix, hbo, disney, prime video, youtube, icloud, google one, chatgpt, claude, dazn', 'no'],
  ['Salut', D, '', '💊', 'farmac, dentista, clinica, mutua, optica, fisio, hospital, metge', 'sí'],
  ['Esport', D, '', '🏋️', 'gimnas, gym, padel, crossfit, piscina', 'sí'],
  ['Formació', D, '', '📚', 'curs, universi, academia, llibreria, libreria, llibre, udemy', 'sí'],
  ['Viatges', D, '', '✈️', 'booking, vueling, ryanair, airbnb, hotel, iberia, easyjet', 'no'],
  ['Regals', D, '', '🎁', 'regal', 'sí'],
  ['Cura personal', D, '', '💈', 'perruqu, barber, tabac, estanc', 'sí'],
  ['Impostos i comissions', D, '', '🏛️', 'comissio, comision, hisenda, hacienda, agencia tributaria, impost, taxa ', 'no'],
  ['Altres despeses', D, '', '📦', '', 'sí'],
  [PER_CLASSIFICAR, D, '', '❓', '', 'sí'],
  ['Nòmina', I, '', '💼', 'nomina, salari, sou ', ''],
  ['Ingressos extra', I, '', '✨', '', ''],
  ['Altres ingressos', I, '', '💶', '', ''],
  [RETIRADA, T, '', '🏧', 'caixer, cajero, reintegr, retirada efectiu, disposicio efectiu, reint.', ''],
  [INGRES_CAIXER, T, '', '🏧', 'ingres caixer, ingreso cajero, ingres efectiu, ingreso efectivo', ''],
  [TRASPAS, T, '', '🔄', 'traspas', ''],
  ['Assegurances', D, '', '🛡️', 'occident, qualitas, asseguranc, seguro, mapfre, allianz, mutua madrilena, linea directa', 'no']
];
// Paraules clau que s'afegeixen a les categories que ja tens (només si cap categoria les té ja).
const PARAULES_NOVES = {
  'Supermercat': 'guisson, cistella, bonarea',
  'Restaurants i bars': 'viena, ramen, mister pan, bowls, bistro, frankfurt, granja, tapes, mc donald',
  'Transport': 'nuroil, benzinera, gasolinera, bolt',
  'Oci': 'cinesa, enterticket, oktoberfest, entradas',
  'Subscripcions': 'google, paypal',
  'Esport': 'wellhub, gympass',
  'Subministraments': 'simyo'
};

/* ───────────────────────── Entrada de l'app ───────────────────────── */

const API = {
  getDades: getDades, getInforme: getInforme, guardarMoviment: guardarMoviment, esborrarMoviment: esborrarMoviment,
  sincronitza: sincronitza, guardarFila: guardarFila, esborrarFila: esborrarFila, aportar: aportar, repartir: repartir, pagarPrevist: pagarPrevist,
  guardarConfig: guardarConfig, importarMoviments: importarMoviments, enviarInforme: enviarInforme, ping: function () { return VERSIO; }
};

function doPost(e) {
  let out;
  try {
    const req = JSON.parse(e.postData.contents);
    const clau = PropertiesService.getScriptProperties().getProperty('CLAU');
    if (!clau || String(req.k) !== clau) throw new Error('Clau incorrecta');
    const fn = API[req.fn];
    if (!fn) throw new Error('Funció desconeguda');
    migraSiCal_();
    out = { ok: true, data: fn.apply(null, req.args || []) };
    if (req.mes) out.dades = getDades(req.mes);
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput('Panell Personal ' + VERSIO + ': connexió correcta.');
}

/* ───────────────────────── Instal·lació ───────────────────────── */

/** Executar un cop des de l'editor. Crea les pestanyes que faltin. Es pot repetir sense perdre dades. */
function instalar() {
  const ss = ss_();
  try { ss.setSpreadsheetTimeZone('Europe/Madrid'); } catch (err) {}
  Object.keys(PESTANYES).forEach(function (nom) {
    let sh = ss.getSheetByName(nom);
    if (!sh) sh = ss.insertSheet(nom);
    const cap = PESTANYES[nom];
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, cap.length).setValues([cap]).setFontWeight('bold').setBackground('#4f46e5').setFontColor('#ffffff');
      sh.setFrozenRows(1);
    }
  });
  const cats = ss.getSheetByName('Categories');
  if (cats.getLastRow() < 2) cats.getRange(2, 1, CATEGORIES_INICIALS.length, 6).setValues(CATEGORIES_INICIALS);
  const ctes = ss.getSheetByName('Comptes');
  if (ctes.getLastRow() < 2) ctes.getRange(2, 1, 2, 4).setValues([
    ['imagin', 'Corrent', 0, new Date()], ['Estalvis en efectiu', 'Estalvi', 0, new Date()]]);
  const cfg = ss.getSheetByName('Config');
  if (cfg.getLastRow() < 2) cfg.getRange(2, 1, 3, 2).setValues([
    ['limit_setmanal', 0], ['ingres_mensual_previst', 0], ['objectiu_estalvi_mensual', 0]]);
  migra_();
  ss.getSheetByName('Moviments').getRange('B:B').setNumberFormat('dd/mm/yyyy');
  ss.getSheetByName('Moviments').getRange('D:D').setNumberFormat('#,##0.00');
  ['Hoja 1', 'Hoja1', 'Sheet1', 'Full 1', 'Full1'].forEach(function (n) {
    const buida = ss.getSheetByName(n);
    if (buida && buida.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(buida);
  });
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('CLAU')) props.setProperty('CLAU', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 40));
  // Cada matinada: reclassifica el que ha quedat pendent i, el dia 1, desa l'informe del mes anterior.
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'tascaDiaria') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('tascaDiaria').timeBased().everyDays(1).atHour(5).create();
  Logger.log('Instal·lació completada.');
  return 'ok';
}

/** Posa el full al dia quan canvia la versió: pestanyes i columnes noves, categories i paraules clau. No esborra res. */
function migra_() {
  const ss = ss_();
  Object.keys(PESTANYES).forEach(function (nom) {
    const cap = PESTANYES[nom];
    let sh = ss.getSheetByName(nom);
    if (!sh) sh = ss.insertSheet(nom);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, cap.length).setValues([cap]).setFontWeight('bold').setBackground('#4f46e5').setFontColor('#ffffff');
      sh.setFrozenRows(1);
      return;
    }
    const actual = sh.getDataRange().getValues()[0].map(String).filter(function (x) { return x !== ''; });
    if (actual.length < cap.length && actual.every(function (x, i) { return x === cap[i]; })) {
      sh.getRange(1, actual.length + 1, 1, cap.length - actual.length).setValues([cap.slice(actual.length)])
        .setFontWeight('bold').setBackground('#4f46e5').setFontColor('#ffffff');
    }
  });
  // Categories noves i paraules clau noves
  const shC = ss.getSheetByName('Categories');
  let cats = llegir_('Categories');
  CATEGORIES_INICIALS.forEach(function (c) {
    if ([INGRES_CAIXER, 'Assegurances'].indexOf(c[0]) < 0) return;
    if (!cats.some(function (r) { return String(r['Nom']) === c[0]; })) shC.appendRow(c);
  });
  cats = llegir_('Categories');
  const totes = function () {
    const o = {};
    cats.forEach(function (r) { net_(r['Paraules clau']).split(',').forEach(function (k) { o[k.trim()] = 1; }); });
    return o;
  };
  Object.keys(PARAULES_NOVES).forEach(function (nom) {
    const r = cats.filter(function (x) { return String(x['Nom']) === nom; })[0];
    if (!r) return;
    const ja = totes();
    const falten = PARAULES_NOVES[nom].split(',').map(function (k) { return k.trim(); })
      .filter(function (k) { return k && !ja[k]; });
    if (!falten.length) return;
    const actuals = String(r['Paraules clau'] || '').trim();
    r['Paraules clau'] = (actuals ? actuals.replace(/,\s*$/, '') + ', ' : '') + falten.join(', ');
    shC.getRange(r._fila, 5).setValue(r['Paraules clau']);
  });
  // Comptes: cal una cartera d'efectiu, i els saldos compten a partir d'ara
  const shM = ss.getSheetByName('Comptes'), props = PropertiesService.getScriptProperties();
  if (!llegir_('Comptes').some(function (r) { return String(r['Tipus']) === 'Efectiu'; })) shM.appendRow(['Efectiu', 'Efectiu', 0, new Date()]);
  if (!props.getProperty('SALDOS_AUTO')) {
    const ara = new Date();
    llegir_('Comptes').forEach(function (r) { shM.getRange(r._fila, 4).setValue(ara); });
    props.setProperty('SALDOS_AUTO', String(ara.getTime()));
  }
  if (config_().avisos_correu === undefined) ss.getSheetByName('Config').appendRow(['avisos_correu', 'sí']);
  props.setProperty('VERSIO_DADES', VERSIO);
}
function migraSiCal_() {
  if (PropertiesService.getScriptProperties().getProperty('VERSIO_DADES') === VERSIO) return;
  ambBloqueig_(function () { migra_(); });
}

/** Després de publicar l'aplicació web: t'envia al correu l'enllaç per connectar el mòbil. */
function enviarEnllac() {
  const url = String(WEB_URL || ScriptApp.getService().getUrl() || '').trim();
  const clau = PropertiesService.getScriptProperties().getProperty('CLAU');
  if (!clau) throw new Error('Primer executa "instalar".');
  if (!/\/exec$/.test(url)) throw new Error('Falta l\'adreça de l\'aplicació web. Copia-la a Implementar > Gestionar implementaciones i enganxa-la a WEB_URL (línia 10). Ha d\'acabar en /exec.');
  const enllac = APP_URL + '#u=' + encodeURIComponent(url) + '&k=' + clau;
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: 'Panell Personal: connecta el mòbil',
    htmlBody: '<p>Obre aquest enllaç des del Chrome del mòbil per connectar l\'app:</p><p><a href="' + enllac + '">Connectar el Panell Personal</a></p>' +
      '<p>Si te la demana a mà:<br>Adreça: ' + url + '<br>Clau: ' + clau + '</p><p>No reenviïs aquest correu: la clau dona accés a les teves dades.</p>' });
  Logger.log('Enllaç enviat al teu correu.');
}

/* ───────────────────────── Utilitats ───────────────────────── */

function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function tz_() { return ss_().getSpreadsheetTimeZone() || 'Europe/Madrid'; }
function ymd_(d) {
  if (!d) return '';
  if (d instanceof Date) return Utilities.formatDate(d, tz_(), 'yyyy-MM-dd');
  return String(d).slice(0, 10);
}
function avui_() { return ymd_(new Date()); }
function aData_(s) {
  if (!s) return '';
  const p = String(s).slice(0, 10).split('-');
  return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0);
}
function sumaDies_(ymd, n) {
  const p = ymd.split('-'), d = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + n));
  return d.toISOString().slice(0, 10);
}
function dilluns_(ymd) {
  const p = ymd.split('-'), dow = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]))).getUTCDay();
  return sumaDies_(ymd, -((dow + 6) % 7));
}
function num_(v) {
  if (typeof v === 'number') return v;
  const n = parseFloat(String(v == null ? '' : v).replace(/\s|€/g, '').replace(',', '.'));
  return isNaN(n) ? 0 : n;
}
function r2_(n) { return Math.round(n * 100) / 100; }
function id_() { return Utilities.getUuid().slice(0, 8); }
function mesAnterior_(mes, n) {
  const p = mes.split('-'), d = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1 - (n === undefined ? 1 : n), 1));
  return d.toISOString().slice(0, 7);
}
function diesEntre_(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 86400000); }
function mesosEntre_(a, b) { return (Number(b.slice(0, 4)) - Number(a.slice(0, 4))) * 12 + Number(b.slice(5, 7)) - Number(a.slice(5, 7)); }
function ms_(d) { return d instanceof Date ? d.getTime() : 0; }
function diesDelMes_(mes) { const p = mes.split('-'); return new Date(Date.UTC(Number(p[0]), Number(p[1]), 0)).getUTCDate(); }
function net_(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function eur_(n) { return r2_(n).toFixed(2).replace('.', ',') + ' €'; }
function esNo_(v) { return net_(v).trim() === 'no'; }

function llegir_(pestanya) {
  const sh = ss_().getSheetByName(pestanya);
  if (!sh || sh.getLastRow() < 2) return [];
  const v = sh.getDataRange().getValues(), cap = v[0], out = [];
  for (let i = 1; i < v.length; i++) {
    if (v[i].join('') === '') continue;
    const o = { _fila: i + 1 };
    cap.forEach(function (k, j) { o[k] = v[i][j]; });
    out.push(o);
  }
  return out;
}
function ambBloqueig_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function movs_() {
  return llegir_('Moviments').map(function (r) {
    return { id: String(r['ID']), data: ymd_(r['Data']), tipus: String(r['Tipus']), imp: Math.abs(num_(r['Import'])),
      cat: String(r['Categoria']), concepte: String(r['Concepte']), metode: String(r['Mètode']),
      origen: String(r['Origen']), nota: String(r['Nota']), empremta: String(r['Empremta'] || ''),
      compte: String(r['Compte'] || ''), desti: String(r['Destí'] || ''), creat: ms_(r['Creat']), _fila: r._fila };
  });
}
function cats_() {
  return llegir_('Categories').map(function (r) {
    return { Nom: String(r['Nom']), Tipus: String(r['Tipus'] || D), Pressupost: num_(r['Pressupost']),
      Icona: String(r['Icona'] || ''), 'Paraules clau': String(r['Paraules clau'] || ''), Setmanal: esNo_(r['Setmanal']) ? 'no' : 'sí' };
  });
}
function fixos_() {
  return llegir_('Fixos').map(function (r) {
    return { ID: String(r['ID']), Nom: String(r['Nom']), Tipus: String(r['Tipus'] || D), Import: num_(r['Import']),
      Dia: num_(r['Dia']) || 1, Categoria: String(r['Categoria'] || ''), Actiu: esNo_(r['Actiu']) ? 'no' : 'sí', Compte: String(r['Compte'] || '') };
  });
}
function comptes_() {
  return llegir_('Comptes').map(function (r) {
    return { Nom: String(r['Nom']), Tipus: String(r['Tipus'] || ''), Saldo: num_(r['Saldo']), Actualitzat: ymd_(r['Actualitzat']), _ancora: ms_(r['Actualitzat']) };
  });
}
function previstos_() {
  return llegir_('Previstos').map(function (r) {
    return { ID: String(r['ID']), Nom: String(r['Nom']), Import: num_(r['Import']), Data: ymd_(r['Data']),
      Repeteix: String(r['Repeteix']) === UN_COP ? UN_COP : CADA_ANY, Categoria: String(r['Categoria'] || ''), Compte: String(r['Compte'] || ''),
      'Avís dies': r['Avís dies'] === '' || r['Avís dies'] == null ? 15 : num_(r['Avís dies']), Actiu: esNo_(r['Actiu']) ? 'no' : 'sí', Nota: String(r['Nota'] || '') };
  });
}

/* ───────────────────────── Comptes: Banc, Efectiu i Estalvis ───────────────────────── */

function rols_(comptes) {
  const de = function (t) { const c = comptes.filter(function (x) { return x.Tipus === t; })[0]; return c ? c.Nom : ''; };
  return { banc: de('Corrent'), efectiu: de('Efectiu'), estalvi: de('Estalvi') };
}
/** De quin compte surten (o a quin entren) els diners d'un moviment. */
function compteDe_(m, rols) {
  if (m.compte) return m.compte;
  if (m.tipus === I) return m.origen === 'Banc' ? rols.banc : rols.efectiu;
  if (m.tipus === T) return m.cat === INGRES_CAIXER ? rols.efectiu : rols.banc;
  return m.metode === 'Efectiu' ? rols.efectiu : rols.banc;
}
function destiDe_(m, rols) {
  if (m.tipus !== T) return '';
  if (m.desti) return m.desti;
  return m.cat === INGRES_CAIXER ? rols.banc : m.cat === RETIRADA ? rols.efectiu : '';
}
/**
 * Saldo actual de cada compte = l'últim saldo que hi vas posar + els moviments apuntats després.
 * Al compte del banc, el que ve de l'extracte només compta si és posterior al dia del saldo.
 */
function saldos_(comptes, movs) {
  const rols = rols_(comptes);
  return comptes.map(function (c) {
    let s = c.Saldo;
    const dia = c._ancora ? ymd_(new Date(c._ancora)) : '';
    movs.forEach(function (m) {
      if (c._ancora && (m.creat < c._ancora || (m.empremta && c.Nom === rols.banc ? m.data <= dia : m.data < dia))) return;
      const de = compteDe_(m, rols);
      if (m.tipus === D) { if (de === c.Nom) s -= m.imp; }
      else if (m.tipus === I) { if (de === c.Nom) s += m.imp; }
      else if (m.tipus === T) { if (de === c.Nom) s -= m.imp; if (destiDe_(m, rols) === c.Nom) s += m.imp; }
    });
    return { Nom: c.Nom, Tipus: c.Tipus, Saldo: r2_(s), Actualitzat: c.Actualitzat };
  });
}

/* ───────────────────────── Càrrecs previstos i provisions ───────────────────────── */

/** Per a cada càrrec previst: propera data, quant apartar al mes i quant hauries de tenir apartat ja. */
function provisions_(previstos, avui) {
  const items = [];
  previstos.forEach(function (p) {
    if (p.Actiu === 'no' || !p.Data || !(p.Import > 0)) return;
    let propera = p.Data, anterior = '';
    if (p.Repeteix === CADA_ANY) {
      while (propera < avui) { anterior = propera; propera = (Number(propera.slice(0, 4)) + 1) + propera.slice(4); }
      if (!anterior) anterior = (Number(propera.slice(0, 4)) - 1) + propera.slice(4);
    }
    // "Un cop": queda reservat fins que es marca com a pagat (encara que hagi passat el dia)
    const mesos = propera ? Math.max(0, mesosEntre_(avui, propera)) : 0;
    const anual = p.Repeteix === CADA_ANY;
    const mensual = !propera ? 0 : anual ? p.Import / 12 : p.Import / Math.max(1, mesos);
    items.push({ ID: p.ID, nom: p.Nom, imp: p.Import, data: propera, anterior: anterior, dies: propera ? diesEntre_(avui, propera) : -1,
      mesos: mesos, mensual: r2_(mensual), acumulat: anual && propera ? r2_(p.Import * Math.max(0, 12 - mesos) / 12) : 0,
      categoria: p.Categoria, compte: p.Compte, avis: p['Avís dies'], repeteix: p.Repeteix, reserva: !anual && mesos === 0 });
  });
  items.sort(function (a, b) { return (a.data || '9') < (b.data || '9') ? -1 : 1; });
  const vius = items.filter(function (x) { return x.data; });
  return { items: vius, tots: items,
    mensual: r2_(vius.reduce(function (s, x) { return s + (x.reserva ? 0 : x.mensual); }, 0)),
    reservat: r2_(vius.reduce(function (s, x) { return s + (x.reserva ? x.imp : 0); }, 0)),
    acumulat: r2_(vius.reduce(function (s, x) { return s + x.acumulat; }, 0)) };
}

/** Càrrecs dels propers 30 dies (fixos i previstos) i si el saldo del banc arriba per als de 10 dies. */
function propers_(fixos, prov, comptes, avui) {
  const rols = rols_(comptes), mes = avui.slice(0, 7), dia = Number(avui.slice(8, 10)), items = [];
  fixos.forEach(function (f) {
    if (f.Actiu === 'no' || f.Tipus !== D || !(f.Import > 0)) return;
    let m = mes;
    if (Math.min(f.Dia, diesDelMes_(m)) <= dia) m = mesAnterior_(mes, -1);
    const data = m + '-' + ('0' + Math.min(f.Dia, diesDelMes_(m))).slice(-2);
    items.push({ nom: f.Nom, imp: f.Import, data: data, dies: diesEntre_(avui, data), compte: f.Compte || rols.banc, origen: 'fix' });
  });
  prov.items.forEach(function (p) {
    if (p.dies <= 30) items.push({ nom: p.nom, imp: p.imp, data: p.data, dies: p.dies, compte: p.compte || rols.banc, origen: 'previst', reserva: !!p.reserva });
  });
  items.sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : 0; });
  const banc = comptes.filter(function (c) { return c.Nom === rols.banc; })[0];
  const saldo = banc ? banc.Saldo : 0;
  const cobertura = function (nDies) {
    let acum = 0, abans = '';
    items.forEach(function (x) {
      if (x.compte !== rols.banc || x.dies > nDies) return;
      acum += x.imp;
      if (!abans && acum > saldo + 0.004) abans = x.data;
    });
    return { total: r2_(acum), falta: r2_(Math.max(0, acum - saldo)), abans: abans };
  };
  const c10 = cobertura(10);
  return { items: items, banc: rols.banc, saldoBanc: saldo, total10: c10.total, falta: banc ? c10.falta : 0, abans: banc ? c10.abans : '',
    falta3: banc ? cobertura(3).falta : 0 };
}
function objectius_() {
  return llegir_('Objectius').map(function (r) {
    return { ID: String(r['ID']), Nom: String(r['Nom']), Meta: num_(r['Meta']), Estalviat: num_(r['Estalviat']),
      'Data límit': ymd_(r['Data límit']), Icona: String(r['Icona'] || '🎯'), Nota: String(r['Nota'] || ''), Mensual: num_(r['Mensual']) };
  });
}
function extres_() {
  return llegir_('Extres').map(function (r) {
    const rp = String(r['Repeteix']);
    return { ID: String(r['ID']), Nom: String(r['Nom']), Import: num_(r['Import']), Data: ymd_(r['Data']),
      Repeteix: rp === CADA_6 || rp === CADA_ANY ? rp : UN_COP, Objectiu: String(r['Objectiu'] || ''), Actiu: esNo_(r['Actiu']) ? 'no' : 'sí' };
  });
}

/* ───────────────────────── Pla d'estalvi: repartiment i data estimada ───────────────────────── */

/** L'objectiu incomplet al qual li falta més (rep el que sobra dels altres). */
function mesLluny_(estat, q) {
  let millor = null;
  estat.forEach(function (o) {
    if (!(o.meta > 0)) return;
    const falta = o.meta - o.est - ((q && q[o.id]) || 0);
    if (falta > 0.005 && (!millor || falta > millor.falta)) millor = { o: o, falta: falta };
  });
  return millor;
}
/**
 * Quant toca a cada objectiu aquest mes. Cada un rep la seva aportació mensual sense passar de la meta;
 * el que sobra (objectius ja complets) va a l'objectiu al qual li falta més.
 */
function quotes_(estat) {
  const q = {}; let sobra = 0;
  estat.forEach(function (o) {
    if (!(o.mensual > 0)) return;
    const falta = o.meta > 0 ? Math.max(0, o.meta - o.est) : Infinity, p = Math.min(o.mensual, falta);
    if (p > 0) q[o.id] = p;
    sobra += o.mensual - p;
  });
  while (sobra > 0.005) {
    const m = mesLluny_(estat, q);
    if (!m) break;
    const p = Math.min(sobra, m.falta);
    q[m.o.id] = (q[m.o.id] || 0) + p; sobra -= p;
  }
  return q;
}
/** Mes (yyyy-mm) en què arribaria cada objectiu, comptant les aportacions mensuals i els ingressos extra previstos. */
function projeccio_(objs, extres, avui, cal) {
  const estat = objs.map(function (o) { return { id: o.ID, meta: o.Meta, est: o.Estalviat, mensual: o.Mensual }; });
  const out = {}, mesAra = avui.slice(0, 7);
  const posa = function (id, imp) {
    let o = estat.filter(function (x) { return x.id === id; })[0];
    while (imp > 0.005) {
      if (!o || (o.meta > 0 && o.est >= o.meta - 0.005)) { const m = mesLluny_(estat); if (!m) return; o = m.o; }
      const p = o.meta > 0 ? Math.min(imp, o.meta - o.est) : imp;
      o.est += p; imp -= p;
      if (imp > 0.005) o = null;
    }
  };
  const marca = function (mes) { estat.forEach(function (o) { if (o.meta > 0 && o.est >= o.meta - 0.005 && !out[o.id]) out[o.id] = mes; }); };
  estat.forEach(function (o) { if (o.meta > 0 && o.est >= o.meta - 0.005) out[o.id] = 'fet'; });
  for (let i = 0; i <= 480; i++) {
    const mes = mesAnterior_(mesAra, -i), abans = {}, fila = { mes: mes, quota: 0, extra: 0, extres: [], parts: [] };
    estat.forEach(function (o) { abans[o.id] = o.est; });
    if (i > 0) { const q = quotes_(estat); estat.forEach(function (o) { if (q[o.id]) { o.est += q[o.id]; fila.quota += q[o.id]; } }); }
    extres.forEach(function (e) {
      if (e.Actiu === 'no' || !e.Data || !(e.Import > 0)) return;
      const dif = mesosEntre_(e.Data, mes + '-01'), pas = e.Repeteix === CADA_6 ? 6 : e.Repeteix === CADA_ANY ? 12 : 0;
      if (dif < 0 || (pas ? dif % pas !== 0 : dif !== 0)) return;
      if (i === 0 && mes + e.Data.slice(7) < avui) return; // ja ha passat aquest mes
      posa(e.Objectiu, e.Import); fila.extra += e.Import; fila.extres.push(e.Nom);
    });
    if (cal && cal.length < 12 && (i > 0 || fila.extra > 0)) {
      estat.forEach(function (o) { const d = r2_(o.est - abans[o.id]); if (d > 0) fila.parts.push({ id: o.id, imp: d, acumulat: r2_(o.est), complet: o.meta > 0 && o.est >= o.meta - 0.005 }); });
      fila.quota = r2_(fila.quota); fila.extra = r2_(fila.extra); fila.total = r2_(estat.reduce(function (t, o) { return t + o.est; }, 0));
      if (fila.parts.length) cal.push(fila);
    }
    marca(mes);
    if (estat.every(function (o) { return !(o.meta > 0) || out[o.id]; })) break;
  }
  return out;
}
/** Resum de l'estalvi: què hi ha als comptes d'estalvi, què està assignat a objectius i la proposta del mes. */
function plaEstalvi_(objs, extres, comptes, cfg, avui) {
  const estat = objs.map(function (o) { return { id: o.ID, meta: o.Meta, est: o.Estalviat, mensual: o.Mensual }; });
  const cal = [], q = quotes_(estat), proj = projeccio_(objs, extres, avui, cal);
  const saldo = comptes.filter(function (c) { return c.Tipus !== 'Corrent' && c.Tipus !== 'Efectiu'; }).reduce(function (s, c) { return s + c.Saldo; }, 0);
  const assignat = objs.reduce(function (s, o) { return s + o.Estalviat; }, 0);
  const proposta = objs.filter(function (o) { return q[o.ID] > 0; }).map(function (o) { return { id: o.ID, nom: o.Nom, icona: o.Icona, imp: r2_(q[o.ID]) }; });
  return { saldo: r2_(saldo), assignat: r2_(assignat), senseAssignar: r2_(saldo - assignat), proposta: proposta,
    total: r2_(proposta.reduce(function (s, x) { return s + x.imp; }, 0)), fetAquestMes: String(cfg.ultim_repartiment || '').indexOf('mes ' + periode_(avui)) === 0,
    saltat: String(cfg.ultim_repartiment || '') === 'mes ' + periode_(avui) + ' saltat', periode: periode_(avui), estimat: proj, calendari: cal };
}
/** Mes al qual compta l'estalvi: la nòmina cobrada del dia 25 en endavant ja és del mes següent. */
function periode_(data) {
  const p = String(data).split('-'); let a = Number(p[0]), m = Number(p[1]);
  if (Number(p[2]) >= 25) { m++; if (m > 12) { m = 1; a++; } }
  return a + '-' + (m < 10 ? '0' : '') + m;
}
function config_() {
  const o = {};
  llegir_('Config').forEach(function (r) { o[String(r['Clau'])] = r['Valor']; });
  return o;
}

/* ───────────────────────── Càlculs (funcions pures) ───────────────────────── */

function resumMes_(movs, mes, cats) {
  const delMes = movs.filter(function (m) { return m.data.slice(0, 7) === mes; });
  const info = {}; cats.forEach(function (c) { info[c.Nom] = c; });
  let ingressos = 0, despeses = 0, efectiu = 0, retirades = 0, perClassificar = 0;
  const perCat = {}, perMetode = {};
  delMes.forEach(function (m) {
    if (m.tipus === I) ingressos += m.imp;
    else if (m.tipus === D) {
      despeses += m.imp;
      perCat[m.cat] = (perCat[m.cat] || 0) + m.imp;
      const met = m.metode || 'Banc';
      perMetode[met] = r2_((perMetode[met] || 0) + m.imp);
      if (met === 'Efectiu') efectiu += m.imp;
      if (m.cat === PER_CLASSIFICAR || !m.cat) perClassificar++;
    } else if (m.tipus === T && m.cat === RETIRADA) retirades += m.imp;
  });
  const noms = Object.keys(perCat);
  cats.forEach(function (c) { if (c.Tipus === D && c.Pressupost > 0 && noms.indexOf(c.Nom) < 0) noms.push(c.Nom); });
  const perCategoria = noms.map(function (n) {
    const c = info[n] || {};
    return { nom: n || 'Sense categoria', total: r2_(perCat[n] || 0), pressupost: c.Pressupost || 0, icona: c.Icona || '📦' };
  }).sort(function (a, b) { return b.total - a.total; });
  const majors = delMes.filter(function (m) { return m.tipus === D; })
    .sort(function (a, b) { return b.imp - a.imp; }).slice(0, 5)
    .map(function (m) { return { data: m.data, concepte: m.concepte || m.cat, imp: m.imp, cat: m.cat }; });
  return { mes: mes, ingressos: r2_(ingressos), despeses: r2_(despeses), estalvi: r2_(ingressos - despeses),
    taxaEstalvi: ingressos > 0 ? Math.round((ingressos - despeses) / ingressos * 100) : null,
    efectiu: r2_(efectiu), retirades: r2_(retirades), perCategoria: perCategoria, perMetode: perMetode,
    majors: majors, nMoviments: delMes.length, perClassificar: perClassificar };
}

/** Quant queda per gastar aquesta setmana (de dilluns a diumenge). */
function setmana_(movs, cats, cfg, avui) {
  const inici = dilluns_(avui), fi = sumaDies_(inici, 6);
  const fora = {}; cats.forEach(function (c) { if (c.Setmanal === 'no') fora[c.Nom] = 1; });
  let gastat = 0;
  const perDia = [0, 0, 0, 0, 0, 0, 0];
  movs.forEach(function (m) {
    if (m.tipus !== D || m.data < inici || m.data > fi || fora[m.cat] || m.nota.indexOf('#previst') >= 0) return;
    gastat += m.imp;
    perDia[Math.round((Date.parse(m.data) - Date.parse(inici)) / 86400000)] += m.imp;
  });
  const limit = num_(cfg.limit_setmanal);
  const diesQueden = Math.round((Date.parse(fi) - Date.parse(avui)) / 86400000) + 1;
  return { inici: inici, fi: fi, limit: limit, gastat: r2_(gastat), queda: r2_(limit - gastat), diesQueden: diesQueden,
    perDia: perDia.map(r2_), perDiaQueda: limit > 0 ? r2_(Math.max(0, limit - gastat) / diesQueden) : 0 };
}

function previsio_(res, fixos, cfg, avui, prov, movs) {
  const dia = Number(avui.slice(8, 10)), dies = diesDelMes_(res.mes), queden = dies - dia;
  let fixosPend = 0, fixosPassats = 0, ingPend = 0;
  const pendents = [];
  fixos.forEach(function (f) {
    if (f.Actiu === 'no') return;
    const d = Math.min(f.Dia, dies);
    if (f.Tipus === I) { if (d > dia) ingPend += f.Import; return; }
    if (d > dia) { fixosPend += f.Import; pendents.push({ nom: f.Nom, imp: f.Import, dia: d }); }
    else fixosPassats += f.Import;
  });
  // Les despeses reservades ja pagades són puntuals: no compten per al ritme diari.
  let puntuals = 0;
  (movs || []).forEach(function (m) { if (m.tipus === D && m.data.slice(0, 7) === res.mes && m.nota.indexOf('#previst') >= 0) puntuals += m.imp; });
  const variable = Math.max(0, res.despeses - fixosPassats - puntuals);
  const ritme = dia > 0 ? variable / dia : 0;
  let despPrev = res.despeses + ritme * queden + fixosPend;
  const ingPrev = Math.max(res.ingressos + ingPend, num_(cfg.ingres_mensual_previst));
  // Si aquest mes ha decidit no estalviar, l'objectiu d'estalvi no es resta del disponible.
  const objectiu = String(cfg.ultim_repartiment || '') === 'mes ' + res.mes + ' saltat' ? 0 : num_(cfg.objectiu_estalvi_mensual);
  // Càrrecs previstos (assegurances…): cada mes es reserva la part que toca i el mes que es paguen no resten del disponible.
  let provMes = 0, pagats = 0, reservat = 0;
  const mesAra = res.mes, perCat = {};
  res.perCategoria.forEach(function (c) { perCat[c.nom] = c.total; });
  ((prov && prov.tots) || []).forEach(function (p) {
    const venceAra = p.data && p.data.slice(0, 7) === mesAra, pagatAra = p.anterior && p.anterior.slice(0, 7) === mesAra && p.anterior <= avui;
    if (pagatAra) { const tope = p.categoria ? (perCat[p.categoria] || 0) : p.imp; const q = Math.min(p.imp, tope); pagats += q; if (p.categoria) perCat[p.categoria] -= q; }
    else if (p.reserva) { reservat += p.imp; pendents.push({ nom: p.nom, imp: p.imp, dia: Number(p.data.slice(8, 10)), previst: true, reserva: true }); }
    else if (venceAra) pendents.push({ nom: p.nom, imp: p.imp, dia: Number(p.data.slice(8, 10)), previst: true });
    else if (p.data) provMes += p.mensual;
  });
  let previstPend = 0; pendents.forEach(function (x) { if (x.previst) previstPend += x.imp; });
  despPrev += previstPend; // reserves i càrrecs previstos d'aquest mes encara per pagar
  const lliure = ingPrev - objectiu - provMes - reservat - (res.despeses - pagats) - fixosPend;
  return { dia: dia, diesMes: dies, queden: queden, ritmeDiari: r2_(ritme), despesesPrevistes: r2_(despPrev),
    ingressosPrevistos: r2_(ingPrev), estalviPrevist: r2_(ingPrev - despPrev), objectiuEstalvi: objectiu,
    provisions: r2_(provMes), reservat: r2_(reservat), fixosPendents: r2_(fixosPend), pendents: pendents.sort(function (a, b) { return a.dia - b.dia; }),
    disponible: r2_(lliure), disponibleDia: r2_(lliure / Math.max(1, queden + 1)) };
}

function historial_(movs, mes, n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const m = mesAnterior_(mes, i);
    let ing = 0, des = 0;
    movs.forEach(function (x) {
      if (x.data.slice(0, 7) !== m) return;
      if (x.tipus === I) ing += x.imp; else if (x.tipus === D) des += x.imp;
    });
    out.push({ mes: m, ingressos: r2_(ing), despeses: r2_(des) });
  }
  return out;
}

/** Informe mensual: xifres, puntuació de salut econòmica (0-100) i consells. */
function informe_(movs, mes, cats, comptes, objectius, cfg, avui, prov) {
  const res = resumMes_(movs, mes, cats), ant = resumMes_(movs, mesAnterior_(mes), cats);
  const consells = [], encerts = [];
  let punts = 0;

  // 1. Taxa d'estalvi (40 punts)
  if (res.ingressos > 0) {
    const t = res.taxaEstalvi;
    punts += t >= 20 ? 40 : t >= 10 ? 30 : t >= 0 ? 15 : 0;
    if (t < 0) consells.push('Has gastat ' + eur_(-res.estalvi) + ' més del que has ingressat. Revisa les tres categories més altes i posa\'ls un límit per al mes que ve.');
    else if (t < 10) consells.push('Has estalviat el ' + t + ' % dels ingressos. Un bon primer objectiu és arribar al 10 %: serien ' + eur_(res.ingressos * 0.1 - res.estalvi) + ' més al mes.');
    else if (t < 20) consells.push('Has estalviat el ' + t + ' %. Vas bé: el següent esglaó és el 20 %. Prova d\'apartar l\'estalvi el mateix dia que cobres.');
    else encerts.push('Has estalviat el ' + t + ' % dels ingressos, per sobre del 20 % recomanat.');
  } else if (res.despeses > 0 && !(mes === avui.slice(0, 7) && num_(cfg.ingres_mensual_previst) > 0)) {
    consells.push('Aquest mes no hi ha ingressos registrats. Importa els moviments d\'imagin o apunta la nòmina perquè l\'informe sigui complet.');
  }

  // 2. Pressupostos (20 punts)
  const ambPres = res.perCategoria.filter(function (c) { return c.pressupost > 0; });
  if (ambPres.length) {
    const passades = ambPres.filter(function (c) { return c.total > c.pressupost; });
    punts += Math.round(20 * (ambPres.length - passades.length) / ambPres.length);
    passades.forEach(function (c) {
      consells.push('T\'has passat a ' + c.nom + ': ' + eur_(c.total) + ' de ' + eur_(c.pressupost) + ' (' + eur_(c.total - c.pressupost) + ' de més).');
    });
    if (!passades.length) encerts.push('Has respectat tots els pressupostos.');
  } else if (res.perCategoria.length) {
    const top = res.perCategoria.slice(0, 3).map(function (c) { return c.nom; }).join(', ');
    consells.push('Encara no tens límits per categoria. Comença per les més altes (' + top + ') des de Més > Categories i límits.');
  }

  // 3. Coixí d'emergència (20 punts)
  const h = historial_(movs, mes, 3).filter(function (x) { return x.despeses > 0; });
  const despMitjana = h.length ? h.reduce(function (s, x) { return s + x.despeses; }, 0) / h.length : 0;
  const coixi = comptes.reduce(function (s, c) { return s + c.Saldo; }, 0);
  const mesos = despMitjana > 0 ? coixi / despMitjana : 0;
  if (despMitjana > 0 && coixi > 0) {
    punts += mesos >= 6 ? 20 : mesos >= 3 ? 15 : mesos >= 1 ? 8 : 3;
    const txt = mesos.toFixed(1).replace('.', ',');
    if (mesos < 3) consells.push('El teu coixí cobreix ' + txt + ' mesos de despeses. El recomanable són 3 com a mínim (' + eur_(despMitjana * 3) + '), i 6 si has de ser autònom.');
    else if (mesos < 6) consells.push('El teu coixí cobreix ' + txt + ' mesos de despeses. Com a autònom convé arribar a 6 mesos (' + eur_(despMitjana * 6) + ') perquè els ingressos seran irregulars.');
    else encerts.push('El teu coixí cobreix més de 6 mesos de despeses.');
  } else if (despMitjana > 0) {
    consells.push('Actualitza els saldos a Estalvi per saber quants mesos de despeses tens coberts.');
  }
  const enEfectiu = comptes.filter(function (c) { return c.Saldo >= 1000 && /efectiu/.test(net_(c.Nom) + net_(c.Tipus)); })[0];
  if (enEfectiu) consells.push('Tens ' + eur_(enEfectiu.Saldo) + ' estalviats en efectiu. En un compte remunerat estarien més segurs i et donarien interessos.');

  // 4. Constància i objectius (20 punts)
  const diesAmbApunt = {};
  movs.forEach(function (m) { if (m.data.slice(0, 7) === mes && m.origen === 'App') diesAmbApunt[m.data] = 1; });
  punts += Math.min(10, Object.keys(diesAmbApunt).length);
  if (objectius.length) punts += 10;
  else consells.push('Crea almenys un objectiu d\'estalvi (per exemple, el coixí per començar com a autònom). Estalviar amb una meta concreta funciona millor.');
  objectius.forEach(function (o) {
    if (!(o.Meta > 0) || o.Estalviat >= o.Meta || !o['Data límit']) return;
    const f = o['Data límit'], mesosRest = (Number(f.slice(0, 4)) - Number(avui.slice(0, 4))) * 12 + Number(f.slice(5, 7)) - Number(avui.slice(5, 7));
    const falta = o.Meta - o.Estalviat;
    if (mesosRest <= 0) consells.push('L\'objectiu "' + o.Nom + '" ha arribat a la data i hi falten ' + eur_(falta) + '. Canvia la data o la quantitat.');
    else consells.push('Per arribar a "' + o.Nom + '" a temps has d\'apartar ' + eur_(falta / mesosRest) + ' al mes durant ' + mesosRest + (mesosRest === 1 ? ' mes.' : ' mesos.'));
  });

  // Comparació amb el mes anterior
  if (ant.despeses > 0) {
    const antCat = {}; ant.perCategoria.forEach(function (c) { antCat[c.nom] = c.total; });
    res.perCategoria.filter(function (c) {
      const a = antCat[c.nom] || 0;
      return a > 0 && c.total - a > 30 && c.total > a * 1.25;
    }).slice(0, 3).forEach(function (c) {
      consells.push(c.nom + ' ha pujat de ' + eur_(antCat[c.nom]) + ' a ' + eur_(c.total) + ' respecte al mes anterior.');
    });
    if (res.despeses < ant.despeses * 0.95) encerts.push('Has gastat ' + eur_(ant.despeses - res.despeses) + ' menys que el mes anterior.');
  }

  // Efectiu
  if (res.retirades > res.efectiu + 20) {
    consells.push('Has tret ' + eur_(res.retirades) + ' del caixer i n\'has apuntat ' + eur_(res.efectiu) + ' en efectiu. Hi ha ' + eur_(res.retirades - res.efectiu) + ' sense apuntar (o encara són a la cartera).');
  }
  if (prov && prov.mensual > 0) consells.push('Per als càrrecs previstos (' + prov.items.map(function (p) { return p.nom; }).slice(0, 3).join(', ') + ') aparta ' + eur_(prov.mensual) + ' cada mes. Ara hauries de tenir-ne ' + eur_(prov.acumulat) + ' guardats.');
  if (res.perClassificar > 0) consells.push('Tens ' + res.perClassificar + (res.perClassificar === 1 ? ' despesa' : ' despeses') + ' per classificar. Posa\'ls categoria perquè l\'informe sigui precís.');
  const rest = res.perCategoria.filter(function (c) { return c.nom === 'Restaurants i bars'; })[0];
  if (rest && res.despeses > 0 && rest.total / res.despeses > 0.15) {
    consells.push('Restaurants i bars suposa el ' + Math.round(rest.total / res.despeses * 100) + ' % de la despesa (' + eur_(rest.total) + '). És la categoria on acostuma a ser més fàcil retallar.');
  }
  if (!consells.length && res.nMoviments) consells.push('Bon mes. Mantén el ritme i puja una mica l\'aportació als teus objectius.');
  if (!res.nMoviments) consells.push('No hi ha moviments aquest mes. Apunta les despeses o importa l\'extracte del banc.');

  return { mes: mes, resum: res, anterior: { ingressos: ant.ingressos, despeses: ant.despeses, estalvi: ant.estalvi },
    puntuacio: res.nMoviments ? Math.min(100, punts) : null, mesosCoixi: r2_(mesos), consells: consells, encerts: encerts };
}

/** Assigna tipus i categoria a partir de les paraules clau. signe < 0 = despesa. */
function categoritzar_(concepte, signe, cats, perDefecte) {
  const text = ' ' + net_(concepte) + ' ';
  const tipusSigne = signe < 0 ? D : I;
  let millor = null;
  cats.forEach(function (c) {
    if (c.Tipus !== T && c.Tipus !== tipusSigne) return;
    String(c['Paraules clau']).split(',').forEach(function (p) {
      const k = net_(p).replace(/^\s+/, '');
      if (k.replace(/\s/g, '').length < 2) return;
      if (text.indexOf(k) >= 0 && (!millor || k.length > millor.k.length)) millor = { c: c, k: k };
    });
  });
  if (millor) return { tipus: millor.c.Tipus, cat: millor.c.Nom };
  return { tipus: tipusSigne, cat: tipusSigne === D ? (perDefecte || 'Altres despeses') : 'Altres ingressos' };
}

/* ───────────────────────── Funcions que crida l'app ───────────────────────── */

function getDades(mes) {
  const avui = avui_();
  mes = mes || avui.slice(0, 7);
  const movs = movs_(), cats = cats_(), fixos = fixos_(), cfg = config_();
  const res = resumMes_(movs, mes, cats), comptes = saldos_(comptes_(), movs), previstos = previstos_(), prov = provisions_(previstos, avui);
  const objs = objectius_(), extres = extres_(), pla = plaEstalvi_(objs, extres, comptes, cfg, avui);
  objs.forEach(function (o) { o.estimat = pla.estimat[o.ID] || ''; });
  delete pla.estimat;
  return {
    versio: VERSIO, avui: avui, mes: mes, resum: res,
    previsio: mes === avui.slice(0, 7) ? previsio_(res, fixos, cfg, avui, prov, movs) : null,
    setmana: setmana_(movs, cats, cfg, avui),
    historial: historial_(movs, mes, 6),
    moviments: movs.filter(function (m) { return m.data.slice(0, 7) === mes; })
      .sort(function (a, b) { return a.data < b.data ? 1 : a.data > b.data ? -1 : b._fila - a._fila; })
      .map(function (m) { return { id: m.id, data: m.data, tipus: m.tipus, imp: m.imp, cat: m.cat, concepte: m.concepte, metode: m.metode, origen: m.origen, nota: m.nota, compte: m.compte, desti: m.desti }; }),
    categories: cats, fixos: fixos, comptes: comptes, rols: rols_(comptes), previstos: previstos,
    provisions: { mensual: prov.mensual, acumulat: prov.acumulat, items: prov.items }, propers: propers_(fixos, prov, comptes, avui),
    objectius: objs, extres: extres, pla: pla, config: cfg, urlFull: ss_().getUrl()
  };
}

function getInforme(mes) {
  const avui = avui_();
  const movs = movs_();
  return informe_(movs, mes || avui.slice(0, 7), cats_(), saldos_(comptes_(), movs), objectius_(), config_(), avui, provisions_(previstos_(), avui));
}

function guardarMoviment_(sh, existents, cats, m) {
  const imp = Math.abs(num_(m.imp));
  if (!imp) throw new Error('Falta l\'import');
  const data = aData_(m.data || avui_());
  let tipus = m.tipus || D, cat = m.cat || '';
  if (tipus === T && !cat) cat = TRASPAS;
  if (tipus === T && m.compte && m.compte === m.desti) throw new Error('El traspàs ha de ser entre dos comptes diferents');
  if (!cat) { // sense categoria (per exemple, apuntat per veu): s'intenta deduir del concepte
    const c = categoritzar_(m.concepte, tipus === I ? 1 : -1, cats, PER_CLASSIFICAR);
    cat = c.cat; if (c.tipus === T) tipus = T;
  }
  const f = m.id ? existents[String(m.id)] : null;
  if (f) {
    if (m.nou) return m.id; // ja s'havia desat (reintent de sincronització)
    sh.getRange(f, 2, 1, 6).setValues([[data, tipus, imp, cat, m.concepte || '', m.metode || '']]);
    sh.getRange(f, 9).setValue(m.nota || '');
    sh.getRange(f, 12, 1, 2).setValues([[m.compte || '', tipus === T ? (m.desti || '') : '']]);
    return m.id;
  }
  const id = m.id ? String(m.id) : id_();
  sh.appendRow([id, data, tipus, imp, cat, m.concepte || '', tipus === T ? (m.metode || '') : (m.metode || 'Efectiu'), 'App', m.nota || '', new Date(), '',
    m.compte || '', tipus === T ? (m.desti || '') : '']);
  return id;
}

/** Crea o actualitza un moviment. m = {id?, nou?, data, tipus, imp, cat, concepte, metode, nota, apren?} */
function guardarMoviment(m) { return sincronitza([m])[0]; }

/** Desa una llista de moviments (cua del mòbil quan no hi havia cobertura). No duplica. */
function sincronitza(llista) {
  return ambBloqueig_(function () {
    const sh = ss_().getSheetByName('Moviments'), cats = cats_(), existents = {};
    movs_().forEach(function (x) { existents[x.id] = x._fila; });
    return (llista || []).map(function (m) {
      const id = guardarMoviment_(sh, existents, cats, m);
      if (!existents[id]) existents[id] = sh.getLastRow();
      if (m.apren && m.cat && m.concepte) aprendre_(m.concepte, m.cat, cats);
      return id;
    });
  });
}

/** Quan classifiques una despesa a mà, el concepte queda com a paraula clau de la categoria. */
function aprendre_(concepte, cat, cats) {
  const k = net_(concepte).replace(/[,;]/g, ' ').replace(/\s+/g, ' ').trim();
  if (k.length < 3 || k.length > 30 || cat === PER_CLASSIFICAR) return;
  const sh = ss_().getSheetByName('Categories');
  llegir_('Categories').forEach(function (r) {
    if (String(r['Nom']) !== cat) return;
    const actuals = String(r['Paraules clau'] || '');
    if (categoritzar_(k, -1, cats.filter(function (c) { return c.Nom === cat; }), '').cat === cat) return;
    sh.getRange(r._fila, 5).setValue(actuals ? actuals + ', ' + k : k);
  });
}

function esborrarMoviment(id) {
  return ambBloqueig_(function () {
    const f = movs_().filter(function (x) { return x.id === String(id); })[0];
    if (f) ss_().getSheetByName('Moviments').deleteRow(f._fila);
    return true;
  });
}

/** Crea o actualitza una fila de Categories, Comptes, Objectius o Fixos. clauOriginal permet canviar el nom. */
function guardarFila(pestanya, obj, clauOriginal) {
  const colClau = EDITABLES[pestanya];
  if (!colClau) throw new Error('Pestanya no editable');
  return ambBloqueig_(function () {
    const sh = ss_().getSheetByName(pestanya), cap = PESTANYES[pestanya];
    if (colClau === 'ID' && !obj.ID) obj.ID = id_();
    if (!String(obj[colClau] || '').trim()) throw new Error('Falta el nom');
    const clau = String(clauOriginal || obj[colClau]);
    const existent = llegir_(pestanya).filter(function (r) { return String(r[colClau]) === clau; })[0];
    if (pestanya === 'Comptes') {
      // El saldo que poses és el d'ara mateix: a partir d'aquí es mou sol amb els moviments.
      obj.Actualitzat = new Date();
      ss_().getSheetByName('Saldos').appendRow([new Date(), obj.Nom, num_(obj.Saldo)]);
    }
    if (pestanya === 'Objectius' && !existent) obj.Creat = avui_();
    const fila = cap.map(function (k) {
      let v = obj[k];
      if (v === undefined || v === null) v = existent ? existent[k] : '';
      if (NUMERIQUES.indexOf(k) >= 0) return v === '' ? '' : num_(v);
      if (DATES.indexOf(k) >= 0 && v && !(v instanceof Date)) return aData_(v);
      return v;
    });
    if (existent) sh.getRange(existent._fila, 1, 1, cap.length).setValues([fila]);
    else sh.appendRow(fila);
    // Si canvia el nom d'una categoria, els moviments antics la segueixen
    if (pestanya === 'Categories' && existent && clau !== String(obj.Nom)) {
      const mv = ss_().getSheetByName('Moviments');
      movs_().forEach(function (m) { if (m.cat === clau) mv.getRange(m._fila, 5).setValue(obj.Nom); });
    }
    if (pestanya === 'Comptes' && existent && clau !== String(obj.Nom)) {
      const mv = ss_().getSheetByName('Moviments');
      movs_().forEach(function (m) {
        if (m.compte === clau) mv.getRange(m._fila, 12).setValue(obj.Nom);
        if (m.desti === clau) mv.getRange(m._fila, 13).setValue(obj.Nom);
      });
      [['Fixos', 8], ['Previstos', 7]].forEach(function (x) {
        llegir_(x[0]).forEach(function (r) { if (String(r['Compte']) === clau) ss_().getSheetByName(x[0]).getRange(r._fila, x[1]).setValue(obj.Nom); });
      });
    }
    return obj[colClau];
  });
}

function esborrarFila(pestanya, clau) {
  const colClau = EDITABLES[pestanya];
  if (!colClau) throw new Error('Pestanya no editable');
  return ambBloqueig_(function () {
    const f = llegir_(pestanya).filter(function (r) { return String(r[colClau]) === String(clau); })[0];
    if (f) ss_().getSheetByName(pestanya).deleteRow(f._fila);
    return true;
  });
}

/** Suma (o resta, amb import negatiu) diners a un objectiu d'estalvi. */
function aportar(objectiuId, imp, nota) {
  return ambBloqueig_(function () {
    const f = llegir_('Objectius').filter(function (r) { return String(r['ID']) === String(objectiuId); })[0];
    if (!f) throw new Error('No trobo aquest objectiu');
    const nou = r2_(num_(f['Estalviat']) + num_(imp));
    ss_().getSheetByName('Objectius').getRange(f._fila, PESTANYES.Objectius.indexOf('Estalviat') + 1).setValue(nou);
    ss_().getSheetByName('Aportacions').appendRow([new Date(), String(objectiuId), num_(imp), nota || '']);
    return nou;
  });
}

/**
 * Reparteix estalvi entre objectius d'un sol cop i de manera que quadri:
 * o = {id, total, origen, parts: [{id, imp}], data, nota, mensual}
 * Fa el traspàs del compte d'origen al compte d'estalvi i suma a cada objectiu la seva part. Si es repeteix el mateix id, no fa res.
 */
function repartir(o) {
  return ambBloqueig_(function () {
    o = o || {};
    const parts = (o.parts || []).map(function (x) { return { id: String(x.id), imp: r2_(num_(x.imp)) }; }).filter(function (x) { return x.imp; });
    const suma = r2_(parts.reduce(function (s, x) { return s + x.imp; }, 0)), total = r2_(num_(o.total));
    if (total < 0) throw new Error('L\'import no pot ser negatiu');
    if (suma > total + 0.005 && total > 0) throw new Error('Has repartit més del que traspasses');
    const movs = movs_(), id = String(o.id || id_());
    if (movs.some(function (m) { return m.id === id; }) || llegir_('Aportacions').some(function (r) { return String(r['Nota']).indexOf('#' + id) >= 0; })) return { ja: true };
    const rols = rols_(comptes_()), data = o.data || avui_();
    if (o.saltar) { guardarConfig_('ultim_repartiment', 'mes ' + periode_(data) + ' saltat'); return { ja: false, saltat: true }; }
    if (total > 0) {
      if (!rols.estalvi) throw new Error('No tens cap compte de tipus Estalvi');
      if (!o.origen || o.origen === rols.estalvi) throw new Error('Tria de quin compte surten els diners');
      const ex = {}; movs.forEach(function (m) { ex[m.id] = m._fila; });
      guardarMoviment_(ss_().getSheetByName('Moviments'), ex, [], { id: id, nou: true, data: data, tipus: T, imp: total, cat: TRASPAS,
        concepte: o.nota || 'Estalvi', compte: o.origen, desti: rols.estalvi });
    }
    const sh = ss_().getSheetByName('Objectius'), files = llegir_('Objectius'), col = PESTANYES.Objectius.indexOf('Estalviat') + 1;
    parts.forEach(function (x) {
      const f = files.filter(function (r) { return String(r['ID']) === x.id; })[0];
      if (!f) throw new Error('No trobo un dels objectius');
      sh.getRange(f._fila, col).setValue(r2_(num_(f['Estalviat']) + x.imp));
      ss_().getSheetByName('Aportacions').appendRow([new Date(), x.id, x.imp, (o.nota || 'Repartiment') + ' #' + id]);
    });
    if (o.mensual) {
      guardarConfig_('ultim_repartiment', 'mes ' + periode_(data));
    }
    return { ja: false, traspas: total, repartit: suma };
  });
}

/** Marca un càrrec previst com a pagat: apunta la despesa i treu la reserva (o el passa a l'any següent). o = {id, previst, imp, compte, data} */
function pagarPrevist(o) {
  return ambBloqueig_(function () {
    o = o || {};
    const movs = movs_(), id = String(o.id || id_());
    if (movs.some(function (m) { return m.id === id; })) return { ja: true };
    const f = llegir_('Previstos').filter(function (r) { return String(r['ID']) === String(o.previst); })[0];
    if (!f) throw new Error('No trobo aquesta despesa prevista');
    const rols = rols_(comptes_()), compte = o.compte || String(f['Compte'] || '') || rols.banc, data = o.data || avui_();
    const ex = {}; movs.forEach(function (m) { ex[m.id] = m._fila; });
    guardarMoviment_(ss_().getSheetByName('Moviments'), ex, cats_(), { id: id, nou: true, data: data, tipus: D, imp: num_(o.imp) || num_(f['Import']),
      cat: String(f['Categoria'] || '') || PER_CLASSIFICAR, concepte: String(f['Nom']), metode: compte === rols.efectiu ? 'Efectiu' : 'Targeta', compte: compte, nota: '#previst' });
    const sh = ss_().getSheetByName('Previstos'), cols = PESTANYES.Previstos;
    if (String(f['Repeteix']) === UN_COP) sh.getRange(f._fila, cols.indexOf('Actiu') + 1).setValue('no');
    else { let d = ymd_(f['Data']); while (d <= data) d = (Number(d.slice(0, 4)) + 1) + d.slice(4); sh.getRange(f._fila, cols.indexOf('Data') + 1).setValue(aData_(d)); }
    return { ja: false };
  });
}
function guardarConfig_(clau, valor) {
  const sh = ss_().getSheetByName('Config');
  const f = llegir_('Config').filter(function (r) { return String(r['Clau']) === String(clau); })[0];
  if (f) sh.getRange(f._fila, 2).setValue(valor); else sh.appendRow([clau, valor]);
}
function guardarConfig(clau, valor) {
  return ambBloqueig_(function () {
    const sh = ss_().getSheetByName('Config');
    const f = llegir_('Config').filter(function (r) { return String(r['Clau']) === String(clau); })[0];
    if (f) sh.getRange(f._fila, 2).setValue(valor); else sh.appendRow([clau, valor]);
    return true;
  });
}

/**
 * Importa moviments del banc. files = [{data:'yyyy-mm-dd', concepte, imp (negatiu = despesa)}]
 * No duplica: si tornes a importar el mateix extracte, se salta el que ja hi era.
 * Tampoc duplica el que ja havies apuntat a mà (targeta, Bizum, transferència o traspàs amb el banc):
 * si troba un apunt teu del mateix import i de fins a 3 dies de diferència, el dona per bo i no en crea cap de nou.
 * opcions = {saldo, dataSaldo}: saldo del compte segons l'extracte, per posar el Banc al dia.
 */
function importarMoviments(files, opcions) {
  return ambBloqueig_(function () {
    const sh = ss_().getSheetByName('Moviments'), cats = cats_(), comptes = comptes_(), rols = rols_(comptes);
    const existents = {}, movs = movs_();
    movs.forEach(function (m) { if (m.empremta) existents[m.empremta] = 1; });
    const manuals = movs.filter(function (m) { return !m.empremta && m.origen === 'App'; });
    const vegades = {}, noves = [];
    let duplicats = 0, descartats = 0, conciliats = 0;
    (files || []).forEach(function (f) {
      const imp = r2_(num_(f.imp));
      if (!f.data || !/^\d{4}-\d{2}-\d{2}$/.test(f.data) || !imp) { descartats++; return; }
      const base = f.data + '|' + imp.toFixed(2) + '|' + net_(f.concepte).replace(/\s+/g, ' ').trim();
      vegades[base] = (vegades[base] || 0) + 1;
      const empremta = base + '|' + vegades[base];
      if (existents[empremta]) { duplicats++; return; }
      // Ja l'havies apuntat a mà?
      let millor = null;
      manuals.forEach(function (m) {
        if (m._usat || Math.abs(m.imp - Math.abs(imp)) > 0.004) return;
        const dif = Math.abs(diesEntre_(m.data, f.data));
        if (dif > 3) return;
        const surt = (m.tipus === D || m.tipus === T) && compteDe_(m, rols) === rols.banc;
        const entra = (m.tipus === I && compteDe_(m, rols) === rols.banc) || (m.tipus === T && destiDe_(m, rols) === rols.banc);
        if (!(imp < 0 ? surt : entra)) return;
        if (!millor || dif < millor.dif) millor = { m: m, dif: dif };
      });
      if (millor) {
        millor.m._usat = true; conciliats++;
        sh.getRange(millor.m._fila, 11).setValue(empremta);
        if (!millor.m.concepte) sh.getRange(millor.m._fila, 6).setValue(String(f.concepte || '').trim());
        return;
      }
      const c = categoritzar_(f.concepte, imp, cats, PER_CLASSIFICAR);
      let compte = rols.banc, desti = '';
      if (c.tipus === T) {
        if (c.cat === INGRES_CAIXER || (c.cat !== RETIRADA && imp > 0)) { compte = c.cat === INGRES_CAIXER ? rols.efectiu : ''; desti = rols.banc; }
        else if (c.cat === RETIRADA) desti = rols.efectiu;
      }
      noves.push([id_(), aData_(f.data), c.tipus, Math.abs(imp), c.cat, String(f.concepte || '').trim(),
        c.tipus === T ? 'Caixer' : 'Banc', 'Banc', '', new Date(), empremta, compte, desti]);
    });
    if (noves.length) sh.getRange(sh.getLastRow() + 1, 1, noves.length, PESTANYES.Moviments.length).setValues(noves);
    // Saldo del banc segons l'extracte
    let saldoPosat = false;
    const o = opcions || {};
    if (rols.banc && o.saldo !== undefined && o.saldo !== null && o.saldo !== '' && /^\d{4}-\d{2}-\d{2}$/.test(String(o.dataSaldo || ''))) {
      const fiDia = aData_(o.dataSaldo); fiDia.setHours(23, 59, 59, 0);
      const ancora = new Date(Math.min(Date.now() + 1, fiDia.getTime()));
      const fila = llegir_('Comptes').filter(function (r) { return String(r['Nom']) === rols.banc; })[0];
      if (fila) {
        ss_().getSheetByName('Comptes').getRange(fila._fila, 3, 1, 2).setValues([[num_(o.saldo), ancora]]);
        ss_().getSheetByName('Saldos').appendRow([new Date(), rols.banc, num_(o.saldo)]);
        saldoPosat = true;
      }
    }
    return { importats: noves.length, duplicats: duplicats, descartats: descartats, conciliats: conciliats, saldo: saldoPosat };
  });
}

/* ───────────────────────── Informe i tasca diària ───────────────────────── */

/** Botó "Envia'm-ho al correu" de l'app. */
function enviarInforme(mes) {
  const inf = getInforme(mes), r = inf.resum;
  const li = function (a) { return a.map(function (t) { return '<li>' + String(t).replace(/</g, '&lt;') + '</li>'; }).join(''); };
  const html = '<div style="font-family:Arial,sans-serif;max-width:560px">' +
    '<h2>El teu informe de ' + inf.mes + '</h2>' +
    (inf.puntuacio !== null ? '<p style="font-size:18px">Salut econòmica: <b>' + inf.puntuacio + ' / 100</b></p>' : '') +
    '<p>Ingressos: <b>' + eur_(r.ingressos) + '</b><br>Despeses: <b>' + eur_(r.despeses) + '</b><br>Estalvi: <b>' + eur_(r.estalvi) + '</b>' +
    (r.taxaEstalvi !== null ? ' (' + r.taxaEstalvi + ' %)' : '') + '</p>' +
    '<h3>On han anat els diners</h3><ul>' + li(r.perCategoria.filter(function (c) { return c.total > 0; }).slice(0, 8).map(function (c) { return c.nom + ': ' + eur_(c.total); })) + '</ul>' +
    (inf.encerts.length ? '<h3>Ben fet</h3><ul>' + li(inf.encerts) + '</ul>' : '') +
    '<h3>Per millorar</h3><ul>' + li(inf.consells) + '</ul></div>';
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(),
    subject: 'Panell Personal: informe de ' + inf.mes + (inf.puntuacio !== null ? ' (' + inf.puntuacio + '/100)' : ''), htmlBody: html });
  return true;
}

/** S'executa sola cada matinada. */
function tascaDiaria() {
  ambBloqueig_(function () {
    // 1. Torna a mirar les despeses "Per classificar" amb les paraules clau actuals
    const sh = ss_().getSheetByName('Moviments'), cats = cats_();
    movs_().forEach(function (m) {
      if (m.tipus !== D || (m.cat && m.cat !== PER_CLASSIFICAR) || !m.concepte) return;
      const c = categoritzar_(m.concepte, -1, cats, PER_CLASSIFICAR);
      if (c.cat !== PER_CLASSIFICAR) sh.getRange(m._fila, 3, 1, 3).setValues([[c.tipus, m.imp, c.cat]]);
    });
  });
  const avui = avui_();
  try { avisos_(avui); } catch (err) { Logger.log('Avisos: ' + err); }
  // 2. El dia 1 desa l'informe del mes anterior a la pestanya Informes
  if (avui.slice(8, 10) !== '01') return;
  const inf = getInforme(mesAnterior_(avui.slice(0, 7))), r = inf.resum;
  if (r.nMoviments) ss_().getSheetByName('Informes').appendRow([inf.mes, new Date(), inf.puntuacio, r.ingressos, r.despeses, r.estalvi, inf.consells.join('\n')]);
}

/** Correu d'avís: càrrecs previstos que s'acosten i saldo del banc que no arriba per als càrrecs de 3 dies. */
function avisos_(avui) {
  if (esNo_(config_().avisos_correu)) return false;
  const movs = movs_(), comptes = saldos_(comptes_(), movs), prov = provisions_(previstos_(), avui), prop = propers_(fixos_(), prov, comptes, avui);
  const linies = [];
  prov.items.forEach(function (p) {
    if (p.dies === p.avis || p.dies === 3) linies.push('D\'aquí a ' + p.dies + ' dies (' + p.data.split('-').reverse().join('/') + ') toca <b>' + p.nom + '</b>: ' + eur_(p.imp) + '.');
  });
  if (prop.falta3 > 0) {
    const noms = prop.items.filter(function (x) { return x.compte === prop.banc && x.dies <= 3; })
      .map(function (x) { return x.nom + ' (' + eur_(x.imp) + ', dia ' + Number(x.data.slice(8, 10)) + ')'; }).join(', ');
    linies.push('Al banc hi tens ' + eur_(prop.saldoBanc) + ' i en els propers 3 dies et cobraran: ' + noms + '. <b>Ingressa-hi ' + eur_(prop.falta3) + '</b> com a mínim.');
  }
  if (!linies.length) return false;
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: 'Panell Personal: càrrecs que s\'acosten',
    htmlBody: '<div style="font-family:Arial,sans-serif;max-width:560px"><ul>' + linies.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul></div>' });
  return true;
}
