/*
 * Guia do aplicativo: aparece uma vez, na primeira abertura depois da instalação,
 * e o mesmo conteúdo é exibido na tela "Sobre o aplicativo".
 */
(function () {
    var CHAVE = "GUIA_INICIAL_VISTO";
    function item(icone, titulo, texto) {
        return '<div class="guia-item"><span class="guia-ic" aria-hidden="true"><i class="fas ' + icone + '"></i></span>' +
            '<div><strong>' + titulo + '</strong><p>' + texto + '</p></div></div>';
    }
    window.GUIA_HTML = '<div class="guia">' +
        '<p class="guia-intro">Aplicativo de comunicação alternativa: a pessoa toca nas figuras e o tablet fala. Funciona sem internet e sem cadastro.</p>' +
        item('fa-hand-pointer', 'Usar', 'Toque em uma figura para ouvir a palavra ou abrir outra tabela. A seta no canto inferior esquerdo volta para a tabela anterior.') +
        item('fa-upload', 'Trazer suas tabelas', 'Em <b>Gerir tabelas</b>, escolha <b>Restaurar cópia de segurança</b> e selecione o arquivo salvo no aparelho. Para montar do zero, crie uma nova tabela.') +
        item('fa-pencil-alt', 'Editar', 'Com o app desbloqueado, abra a tabela e toque em <b>Editar</b> para mudar figuras, textos e posições.') +
        item('fa-lock', 'Bloquear', 'Toque em <b>Bloquear</b> e crie um PIN de 4 a 6 números. Bloqueado, o app não deixa editar nem abrir as configurações. Três erros seguidos bloqueiam as tentativas por 1 minuto.') +
        item('fa-thumbtack', 'Fixar a tela', 'O app se fixa na tela ao abrir, para não ser fechado sem querer. Para sair, toque no alfinete no topo e digite o PIN. No primeiro uso, é ali que você cria o PIN.') +
        item('fa-volume-up', 'Voz sem internet', 'O app usa a voz do tablet. Nas configurações do Android, em <b>Texto para fala</b>, baixe a voz em português.') +
        item('fa-image', 'Figuras', 'Depois de restaurar as tabelas, deixe o tablet no Wi-Fi até o app salvar todas as imagens. A partir daí elas aparecem sem internet.') +
        item('fa-save', 'Cópia de segurança', 'Desinstalar o app ou limpar os dados apaga as tabelas. Em <b>Gerir tabelas</b>, guarde uma cópia sempre que fizer mudanças.') +
        '</div>';

    var css = '.guia-tela{position:fixed;top:0;left:0;right:0;bottom:0;z-index:10050;background:#fff;display:flex;flex-direction:column}' +
        '.guia-corpo{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:24px 20px}' +
        '.guia-corpo>div{max-width:900px;margin:0 auto}' +
        '.guia-topo{display:flex;align-items:center;margin-bottom:8px}.guia-topo img{width:56px;height:56px;margin-right:14px}' +
        '.guia-topo h1{font-size:1.6em;line-height:1.2;margin:0}' +
        '.guia-pe{flex:0 0 auto;padding:12px 20px;border-top:1px solid #d5dde4;text-align:center;background:#fff}' +
        '.guia-pe p{margin:0 0 8px;color:#445;font-size:.95em}' +
        '.guia-pe button{height:auto;line-height:1.2;width:100%;max-width:420px;padding:14px 20px;margin:0;border:0;border-radius:12px;background:#266697;color:#fff;font-size:1.15em;font-weight:bold}' +
        '.guia-intro{font-size:1.05em;margin:0 0 14px}' +
        '.guia-item{display:flex;align-items:flex-start;margin-bottom:14px}' +
        '.guia-ic{flex:0 0 44px;height:44px;margin-right:14px;border-radius:12px;background:#DBF4FF;color:#266697;display:flex;align-items:center;justify-content:center;font-size:1.15em}' +
        '.guia-item p{margin:2px 0 0;line-height:1.45}' +
        '@media (min-width:800px){.guia-tela .guia{display:flex;flex-wrap:wrap;justify-content:space-between}.guia-tela .guia-intro{width:100%}.guia-tela .guia-item{width:48%}}';

    function visto() { try { return localStorage.getItem(CHAVE) === "1"; } catch (e) { return false; } }
    function marcar() { try { localStorage.setItem(CHAVE, "1"); } catch (e) { console.warn(e); } }

    function iniciar() {
        var st = document.createElement("style");
        st.textContent = css;
        document.head.appendChild(st);
        if (visto()) { return; }
        var tela = document.createElement("div");
        tela.className = "guia-tela";
        tela.setAttribute("role", "dialog");
        tela.setAttribute("aria-modal", "true");
        tela.setAttribute("aria-label", "Boas-vindas");
        tela.innerHTML = '<div class="guia-corpo"><div><div class="guia-topo"><img src="app/img/app-icon.svg" alt=""><h1>Comunicação Alternativa Offline</h1></div>' +
            window.GUIA_HTML + '</div></div>' +
            '<div class="guia-pe"><p>Para rever, abra <b>Sobre o aplicativo</b> no menu, com o app desbloqueado.</p><button type="button" id="guia-comecar">Começar</button></div>';
        document.body.appendChild(tela);
        document.getElementById("guia-comecar").addEventListener("click", function () {
            marcar();
            tela.remove();
        });
    }
    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", iniciar); } else { iniciar(); }
})();
