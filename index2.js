require('dotenv').config();
const Imap = require('node-imap');
const { simpleParser } = require('mailparser');
const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');

const DOWNLOADS_DIR = path.join(__dirname, 'downloads');
const JSONS_DIR = path.join(__dirname, 'jsons');

// Criar pastas se não existirem
if (!fs.existsSync(DOWNLOADS_DIR)) fs.mkdirSync(DOWNLOADS_DIR);
if (!fs.existsSync(JSONS_DIR)) fs.mkdirSync(JSONS_DIR);

function formatDateForFilename(date) {
  const pad = (n) => n.toString().padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}.${pad(date.getMinutes())}.${pad(date.getSeconds())}`;
}

const imap = new Imap({
  user: process.env.EMAIL_USER,
  password: process.env.EMAIL_PASS,
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  tls: true
});

function openInbox(cb) {
  imap.openBox('INBOX', false, cb);
}

function extrairCampos(texto) {
  const resultado = {};

  resultado.referente = (texto.match(/(\w+\s\/\s\d{4})/) || [])[1]?.trim() || '';
  resultado.vencimento = (texto.match(/(\d{2}\/\d{2}\/\d{4})\s+R\$ [\d.,]+/) || [])[1]?.trim() || '';
  resultado.valor_total = (texto.match(/TOTAL:\s*([\d.,]+)/i) || [])[1]?.trim() || '';
  resultado.consumo_kwh = (texto.match(/KWH\s+(\d{1,4},\d{2})/) || [])[1]?.trim() || '';
  resultado.energia_injetada_gdii = (texto.match(/Energia Atv Injetada.*?-\s*([\d.,]+)/i) || [])[1]?.trim() || '';
  resultado.ajuste_gdii = (texto.match(/Ajuste GDII.*?-\s*([\d.,]+)/i) || [])[1]?.trim() || '';
  resultado.saldo_acumulado = (texto.match(/Saldo Acumulado:\s*([\d.,]+)/i) || [])[1]?.trim() || '';
  resultado.saldo_expirar_proximo_ciclo = (texto.match(/A expirar no próximo ciclo:\s*(\d+)/i) || [])[1]?.trim() || '';

  return resultado;
}

imap.once('ready', function () {
  openInbox(function (err, box) {
    if (err) throw err;

    imap.search(['UNSEEN', ['SINCE', new Date(Date.now() - 7 * 24 * 3600 * 1000)]], function (err, results) {
      if (err || !results || results.length === 0) {
        console.log('Nenhum e-mail encontrado.');
        imap.end();
        return;
      }

      const f = imap.fetch(results.slice(-10), { bodies: '', struct: true });

      f.on('message', function (msg) {
        msg.on('body', function (stream) {
          simpleParser(stream, async (err, parsed) => {
            if (err) {
              console.error('Erro no parser:', err);
              return;
            }

            for (const attachment of parsed.attachments || []) {
              if (attachment.contentType === 'application/pdf') {
                const filename = attachment.filename || `fatura_${Date.now()}.pdf`;
                const filePath = path.join(DOWNLOADS_DIR, filename);

                fs.writeFileSync(filePath, attachment.content);
                console.log('📥 PDF salvo:', filename);

                try {
                  const dataBuffer = fs.readFileSync(filePath);
                  const pdfData = await pdf(dataBuffer);
                  const campos = extrairCampos(pdfData.text);

                  // Verificar se ao menos um campo foi extraído
                  const hasValidData = Object.values(campos).some(value => value && value.trim() !== '');
                  if (!hasValidData) {
                    console.log('⚠️ Nenhum dado relevante extraído. JSON não será criado.');
                    return;
                  }

                  const dateStr = formatDateForFilename(new Date());
                  const jsonFilename = `${dateStr}.json`;
                  const jsonPath = path.join(JSONS_DIR, jsonFilename);

                  fs.writeFileSync(jsonPath, JSON.stringify(campos, null, 2), 'utf-8');
                  console.log('✅ JSON gerado:', jsonPath);

                } catch (erro) {
                  console.error('❌ Erro ao processar o PDF:', erro.message);
                }
              }
            }
          });
        });
      });

      f.once('end', function () {
        console.log('🚀 Processamento finalizado.');
        imap.end();
      });
    });
  });
});

imap.once('error', function (err) {
  console.error('Erro IMAP:', err);
});

imap.once('end', function () {
  console.log('📴 Conexão encerrada.');
});

imap.connect();
