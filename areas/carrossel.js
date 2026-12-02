const carrossel = document.querySelector('.carrossel');

if (carrossel) {
    const slides = [...carrossel.querySelectorAll('.carrossel-slide')];
    const pontosBox = carrossel.querySelector('.carrossel-pontos');
    const contador = carrossel.querySelector('.carrossel-contador');
    const anterior = carrossel.querySelector('.carrossel-seta.anterior');
    const proxima = carrossel.querySelector('.carrossel-seta.proxima');

    let atual = 0;

    const pontos = slides.map((slide, indice) => {
        const ponto = document.createElement('button');

        ponto.type = 'button';
        ponto.className = 'carrossel-ponto';
        ponto.setAttribute('aria-label', `Ir para a foto ${indice + 1}`);

        ponto.addEventListener('click', () => mostrar(indice));

        pontosBox.appendChild(ponto);

        return ponto;
    });

    function mostrar(indice) {
        atual = (indice + slides.length) % slides.length;

        slides.forEach((slide, i) => {
            slide.classList.toggle('ativo', i === atual);
        });

        pontos.forEach((ponto, i) => {
            ponto.classList.toggle('ativo', i === atual);
        });

        if (contador) {
            contador.textContent = `${atual + 1} / ${slides.length}`;
        }
    }

    anterior.addEventListener('click', () => mostrar(atual - 1));
    proxima.addEventListener('click', () => mostrar(atual + 1));

    carrossel.addEventListener('keydown', (evento) => {
        if (evento.key === 'ArrowLeft') mostrar(atual - 1);
        if (evento.key === 'ArrowRight') mostrar(atual + 1);
    });

    let inicioX = null;

    carrossel.addEventListener('touchstart', (evento) => {
        inicioX = evento.touches[0].clientX;
    }, { passive: true });

    carrossel.addEventListener('touchend', (evento) => {
        if (inicioX === null) return;

        const fimX = evento.changedTouches[0].clientX;

        if (Math.abs(fimX - inicioX) > 50) {
            mostrar(atual + (fimX < inicioX ? 1 : -1));
        }

        inicioX = null;
    }, { passive: true });

    mostrar(0);
}
