/**
 * TZ Viagens · Danilo Azevedo — recebe as pré-reservas da landing page numa Planilha Google.
 * Como usar: veja o LEIA-ME.txt (Extensões > Apps Script > colar > Implantar como App da Web, acesso "Qualquer pessoa").
 */
var ABA = 'Leads';
var CAMPOS = ['data_hora','pacote','valor','datas_pacote','nome','whatsapp','email','viajantes','saida','datas',
              'investimento','prazo','pagamento','temperatura','score','lgpd',
              'utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','pagina'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(ABA) || ss.insertSheet(ABA);
    if (sh.getLastRow() === 0) {
      sh.appendRow(CAMPOS);
      sh.getRange(1, 1, 1, CAMPOS.length).setFontWeight('bold').setBackground('#0A1A3F').setFontColor('#FFFFFF');
      sh.setFrozenRows(1);
    }
    var p = (e && e.parameter) || {};
    var linha = CAMPOS.map(function (c) {
      if (c === 'data_hora') return Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm:ss');
      var v = p[c] || '';
      if (c === 'whatsapp') v = "'" + v; // mantém como texto
      return v;
    });
    sh.appendRow(linha);
    // Destaca leads quentes
    if (p.temperatura === 'QUENTE') sh.getRange(sh.getLastRow(), 1, 1, CAMPOS.length).setBackground('#FDE7E8');
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, erro: String(err) })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput('OK — endpoint de leads TZ Viagens ativo.');
}
