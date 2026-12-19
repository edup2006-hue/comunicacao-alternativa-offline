# Comunicação Alternativa Offline — app Android (sem domínio, sem internet)

Este projeto empacota o AsTeRICS Grid (com bloqueio total por PIN numérico, sem login) dentro de um
**APK Android**. Todos os arquivos ficam dentro do app: não precisa de hospedagem, de domínio nem de internet.

## Gerar o APK — opção A: Android Studio (recomendado, sem instalar Node nem npm)
O projeto já vem completo e pronto para compilar.
1. Instale o Android Studio (inclui o Android SDK e o JDK).
2. Descompacte o zip e, no Android Studio: **File → Open** → escolha a pasta **`android`** (a que está dentro de `comunicacao-alternativa-offline`).
3. Espere o Gradle terminar de sincronizar (barra de progresso no canto inferior; precisa de internet na primeira vez).
4. Menu **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. Quando terminar, clique em "locate" na mensagem que aparece: o arquivo é o `app-debug.apk`.

## Gerar o APK — opção B: GitHub Actions (sem instalar nada)
1. Crie um repositório **privado** no GitHub e envie o conteúdo desta pasta (sem `node_modules`).
2. Aba **Actions** → "Gerar APK" → **Run workflow**.
3. Ao terminar, baixe o artefato `comunicacao-alternativa-offline-apk` (contém o `app-debug.apk`).

## Instalar no Xiaomi Pad
1. Copie o `app-debug.apk` para o tablet (cabo USB, Google Drive etc.) e abra o arquivo.
2. Se pedir, permita "instalar apps desconhecidos" para o app usado (Arquivos/Chrome).
3. Abra o app "Comunicação Alternativa Offline".

## Primeiro uso
1. Gerir tabelas → **Restaurar backup de arquivo** → escolha o `.grd` exportado do AsTeRICS original
   (copie o arquivo para o tablet antes).
2. Toque no cadeado (**Bloquear**) e crie o PIN de 4 a 6 dígitos. Depois disso, importação, edição e
   configurações só abrem com o PIN. O bloqueio continua após fechar e reabrir o app.
3. Para impedir também que ele saia do app: Configurações do tablet → Fixar tela/app, e fixe o "Comunicação Alternativa Offline".

## Importante
- Os dados ficam no app. **Desinstalar o app ou limpar os dados apaga as grades**: guarde sempre o `.grd`.
- A voz usa a síntese de voz do tablet. Para funcionar sem internet, instale a voz em português nas
  configurações de Texto para fala do Android (baixar o pacote de voz offline).
- Este APK é de depuração (debug), ideal para uso pessoal. Atualizar = instalar um APK novo por cima
  (os dados são mantidos se o pacote for o mesmo).
- Licença: o AsTeRICS Grid é AGPL-3.0; se você distribuir o app a terceiros, deve oferecer o código-fonte.

## Observação
Não é necessário rodar `npm install`. Só rode `npm install` + `npx cap sync android` se você alterar a pasta `www`.

## Novidades desta versão
- **Som offline:** usa a voz do próprio Android (plugin de texto para fala), sem internet.
- **Imagens offline:** imagens que o backup referencia por endereço da internet (ex.: pictogramas ARASAAC) são
  baixadas e gravadas dentro do app na primeira vez que houver internet (logo após restaurar o backup, ou nas
  próximas aberturas com internet). Depois disso aparecem sem internet. Conecte o tablet ao Wi-Fi ao restaurar o backup.
- **Botão de voltar:** seta fixa no canto inferior esquerdo, **sempre visível**, com o app bloqueado ou não. Sobe um nível; se não houver nível anterior (ex.: o app foi reaberto dentro de uma pasta), leva ao grid principal.
- **Sempre começa no grid principal:** ao abrir o app e, com o app bloqueado, ao fechar e abrir de novo, ele volta ao grid principal (o grid inicial definido no AsTeRICS ou, se não houver, o primeiro da estrutura).
- **Pesquisa removida** do menu superior e da barra flutuante.
- Removido o aviso "carregando imagens 0%".

## Versão 1.1
- **Botão de voltar menor:** 56 px (antes, cerca de 120 px). Para ajustar: `www/app/css/custom.css`, regra `.grid-back-button`.
- **Identidade própria:** nome, logotipo, tela "Sobre", textos e nomes dos arquivos de backup não citam mais o AsTeRICS.
  O item "Ajuda" saiu do menu porque só levava ao manual externo.
- O aviso de licença (AGPL-3.0) permanece na tela "Sobre".

## Versão 1.2
- **Tela de boas-vindas:** na primeira abertura depois de instalar, mostra as informações e instruções principais.
  O mesmo conteúdo fica em **Sobre o aplicativo**, no menu lateral, com o app desbloqueado. Texto em `www/guia.js`.
- **Novo identificador:** `br.com.comunicacaoalternativa.offline`. O Android trata como um app novo: faça uma cópia de segurança no app
  antigo, restaure no novo e só depois desinstale o antigo.

## Versão 1.2.2

- Corrigido: nas versões 1.1 a 1.2.1, tocar em uma figura não emitia a fala.
- Ajuste no dicionário de espanhol. Instala por cima da 1.2 e mantém os dados.
