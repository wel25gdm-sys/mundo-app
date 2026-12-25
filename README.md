# MUNDO APP — endereço curto

Porta de entrada de **https://mundo-app.onrender.com**.

Este serviço não tem banco nem dados próprios: ele repassa (proxy) todas as
requisições para o serviço principal do MUNDO APP em
`https://portal-de-jogos-e-apps.onrender.com`, preservando caminho, query
(`?adm=1`, `?item=`), método, corpo e cookies de sessão do ADM, e enviando
`x-forwarded-host: mundo-app.onrender.com` para a prévia de compartilhamento
(OG/canonical) usar o endereço curto.

O visitante nunca é redirecionado para o endereço antigo: a barra do
navegador fica em `mundo-app.onrender.com`. Os dois endereços mostram o
mesmo app e os mesmos dados.

## Render (Web Service Free)

- Nome: `mundo-app` → https://mundo-app.onrender.com
- Repositório: `wel25gdm-sys/mundo-app`, branch `main`
- Build Command: `npm install`
- Start Command: `npm start`
- Sem variáveis de ambiente, sem disco, sem banco, sem cartão.

Se o serviço principal estiver acordando (plano grátis) ou fora do ar, o
visitante vê uma página simples do MUNDO APP pedindo para tentar de novo.
