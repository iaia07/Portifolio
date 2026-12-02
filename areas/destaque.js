// Botão "Atividade Escolhida": abre a imagem do eixo em zoom com blur no resto da página.
const botoesDestaque = document.querySelectorAll('.botao-destaque');

if (botoesDestaque.length) {
    const overlay = document.createElement('div');
    overlay.className = 'zoom-overlay';

    const painel = document.createElement('div');
    painel.className = 'zoom-painel';
    painel.setAttribute('role', 'dialog');
    painel.setAttribute('aria-modal', 'true');

    const titulo = document.createElement('h3');
    titulo.className = 'zoom-titulo';

    const imagem = document.createElement('img');
    imagem.alt = '';

    const imagemBox = document.createElement('div');
    imagemBox.className = 'zoom-imagem';
    imagemBox.appendChild(imagem);

    const fechar = document.createElement('button');
    fechar.className = 'zoom-fechar';
    fechar.type = 'button';
    fechar.setAttribute('aria-label', 'Fechar zoom');
    fechar.textContent = '×';

    painel.append(titulo, fechar, imagemBox);
    overlay.appendChild(painel);
    document.body.appendChild(overlay);

    const conteudo = document.querySelector('.container');

    function abrirZoom(botao) {
        const eixo = botao.closest('.eixo');
        const card = eixo.querySelector('.card.destaque img');
        const nomeEixo = eixo.querySelector('h2').textContent.trim();

        if (!card) return;

        imagem.src = card.src;
        imagem.alt = card.alt;
        titulo.textContent = `${nomeEixo} — Atividade escolhida`;

        if (conteudo) conteudo.classList.add('conteudo-zoom');
        document.body.classList.add('zoom-aberto');
        overlay.classList.add('aberto');
        fechar.focus();
    }

    function fecharZoom() {
        overlay.classList.remove('aberto');
        document.body.classList.remove('zoom-aberto');

        if (conteudo) conteudo.classList.remove('conteudo-zoom');

        setTimeout(() => {
            if (!overlay.classList.contains('aberto')) imagem.removeAttribute('src');
        }, 400);
    }

    botoesDestaque.forEach((botao) => {
        botao.addEventListener('click', () => abrirZoom(botao));
    });

    fechar.addEventListener('click', fecharZoom);

    overlay.addEventListener('click', (evento) => {
        if (evento.target === overlay) fecharZoom();
    });

    document.addEventListener('keydown', (evento) => {
        if (evento.key === 'Escape' && overlay.classList.contains('aberto')) {
            fecharZoom();
        }
    });
}
