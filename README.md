# SS Vidros & Esquadrias

Site de página única em React e Vite para a vidraçaria de Cuiabá. A navegação usa âncoras locais. O pedido de orçamento abre uma conversa com a empresa no WhatsApp. A mensagem só é enviada pelo visitante.

## Publicação na Hostinger

A raiz da `main` já contém o site compilado para a integração Git da Hostinger. A implantação direta precisa de `index.html`, `assets/` e `public/` no mesmo diretório. O navegador recebe JavaScript compilado mesmo se o servidor não executar o build.

[Baixar o pacote estático](https://github.com/RodNegocios/SS-VIDROS/raw/refs/heads/main/hostinger.zip)

O pacote contém a versão de produção com os caminhos relativos. Extraia o conteúdo no diretório do site, normalmente `public_html`, com `index.html`, `assets/` e `public/` no mesmo nível. Preserve uma cópia do site anterior antes de substituí-lo. O servidor não precisa executar Node.js.

Se a hospedagem compilar a partir do Git, selecione a branch `main`, use Node.js 24, execute `npm ci && npm run build` e publique somente `dist/`. Para atualizar o pacote após uma alteração, execute `npm run hostinger` com o utilitário Info-ZIP instalado e inclua `index.html`, `assets/`, `public/` e `hostinger.zip` no commit junto com os fontes.

## Desenvolvimento e testes

```sh
npm ci
npm run dev
```

Edite `app.html` e os arquivos em `src/`. O Vite usa `app.html` no desenvolvimento. O comando `npm run build` gera `dist/` e sincroniza a entrada de produção `index.html` e seus recursos em `assets/` na raiz. A pasta `assets/` é reservada aos arquivos gerados.

Para validar os arquivos de produção, use os navegadores do Playwright.

```sh
npm run build
npx playwright install --with-deps chromium firefox webkit
npm test
```

O Playwright inicia um servidor local na porta 4173. Para usar um Chromium já instalado, defina `CHROMIUM_PATH` com o caminho do executável. Os testes conferem layout, navegação, pausa e retomada do mural, movimento reduzido, teclado, toque simulado, fotos, links e acessibilidade com axe. O teste em `tests/static.spec.js` também abre a raiz do repositório sem transformação do Vite e confere o contato com JavaScript desativado. Nenhuma mensagem é enviada nos testes.

## Conteúdo e mídia

- `src/data.js` reúne as fotos, descrições, serviços e links de orçamento. Ao alterar dados de contato, revise também o rodapé em `src/main.jsx` e os dados estruturados em `app.html`.
- Os dados comerciais e a avaliação informada vieram do arquivo institucional da raiz. A nota e a contagem de avaliações são estáticas.
- As sete fotos distintas foram convertidas para WebP em dois tamanhos. Os PNGs originais estão preservados. As duas imagens da fachada têm o mesmo conteúdo. O acervo recebido não contém vídeos.
- O mural adapta o componente DriftWall do React Bits fornecido para o projeto. A animação pausa fora de vista, durante a ampliação e por escolha do visitante. Com redução de movimento ou economia de dados detectada, o mural começa parado.
- O encaixe vertical só atua com ponteiro preciso em telas grandes, na direção do movimento e a até 88 pixels da seção. A galeria horizontal usa CSS Scroll Snap. As fontes Inter e Manrope são locais. Os avisos de licença ficam em `public/licencas.txt`.
