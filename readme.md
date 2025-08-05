# 📬 Mail Bot - Extrator de Dados de PDFs via E-mail

Este é um bot automatizado que acessa sua caixa de e-mails, baixa os anexos em PDF não lidos e extrai automaticamente informações específicas desses arquivos — salvando tudo em arquivos `.json`.

Ideal para contas que recebem faturas, relatórios ou qualquer documento padronizado em PDF. 🤖📄

---

## 🚀 O que este bot faz

1. Conecta-se à sua caixa de entrada (IMAP).
2. Verifica os últimos 7 dias de e-mails **não lidos**.
3. Procura por **PDFs anexados**.
4. Lê o conteúdo do PDF (mesmo se for digitalizado em texto).
5. **Extrai campos importantes** como:
   - Referente (mês/ano)
   - Data de vencimento
   - Valor total
   - Consumo em kWh
   - Energia injetada GDII
   - Ajuste GDII
   - Saldo acumulado
   - Saldo prestes a expirar
6. Cria um arquivo `.json` com os dados extraídos.
7. Salva os PDFs e JSONs localmente, em pastas organizadas.

---

## 🛠️ Como usar

### 1. Instale as dependências

```bash
npm install
2. Crie um arquivo .env com suas credenciais de e-mail
Exemplo de .env:

ini
Copiar
Editar
EMAIL_USER=seu-email@dominio.com
EMAIL_PASS=sua-senha-ou-senha-aplicativo
EMAIL_HOST=imap.dominio.com
EMAIL_PORT=993
⚠️ Recomenda-se usar senhas de aplicativo para segurança, especialmente no Gmail ou Outlook.

3. Execute o bot
bash
Copiar
Editar
node index2.js
✅ O terminal vai mostrar logs detalhados sobre PDFs salvos e JSONs gerados.

📁 Estrutura de pastas
pgsql
Copiar
Editar
mail_bot/
├── downloads/   → PDFs recebidos
├── jsons/       → Arquivos .json com os dados extraídos
├── index2.js    → Código principal do bot
├── .env         → Suas credenciais (não subir no GitHub!)
├── .gitignore   → Evita subir dados sensíveis
🧠 Tecnologias usadas
Node.js

imap

mailparser

pdf-parse

dotenv

🧪 Exemplo de saída (JSON gerado)
json
Copiar
Editar
{
  "referente": "Julho / 2025",
  "vencimento": "10/08/2025",
  "valor_total": "230,45",
  "consumo_kwh": "250,00",
  "energia_injetada_gdii": "120,50",
  "ajuste_gdii": "10,00",
  "saldo_acumulado": "50,00",
  "saldo_expirar_proximo_ciclo": "0"
}
💡 Dicas e observações
O bot não gera JSONs vazios: se nenhum dado útil for encontrado, ele apenas salva o PDF e pula a criação do JSON.

Você pode adaptar os campos extraídos na função extrairCampos para outras necessidades.

O código ignora e-mails já lidos para evitar duplicatas.

📬 Ajuda para configurar seu e-mail IMAP?
Gmail:

Habilite IMAP nas configurações: https://mail.google.com/mail/u/0/#settings/fwdandpop

Use senha de aplicativo: https://myaccount.google.com/apppasswords

Outlook / Hotmail:

IMAP: imap-mail.outlook.com, porta 993, TLS