/* ==========================================================================
   PRANDIANO · SALAS DO ACERVO
   Busca dentro de uma sala: filtra as pecas da parede pelo nome, sem recarregar
   a pagina. Sem JavaScript a parede continua inteira e visivel.
   ========================================================================== */
(function () {
  'use strict';

  /* "Máquina de Multiplicar" e "maquina de multiplicar" devem dar no mesmo
     resultado: tira acentos e caixa antes de comparar. */
  function simplifica(txt) {
    return (txt || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');
  }

  function iniciaSala(sala) {
    var campo = sala.querySelector('[data-acervo-busca]');
    var pecas = Array.prototype.slice.call(sala.querySelectorAll('.peca'));
    var contador = sala.querySelector('[data-acervo-conta]');
    var vazio = sala.querySelector('[data-acervo-vazio]');
    if (!campo || !pecas.length) return;

    var total = pecas.length;
    var chaves = pecas.map(function (p) {
      return simplifica(p.getAttribute('data-nome') || p.textContent);
    });

    function escreveConta(n) {
      if (!contador) return;
      var palavra = n === 1 ? 'peça' : 'peças';
      contador.innerHTML = '<b>' + n + '</b>' +
        (n === total ? palavra + ' nesta sala' : palavra + ' de ' + total);
    }

    function filtra() {
      var termo = simplifica(campo.value.trim());
      var mostradas = 0;
      for (var i = 0; i < pecas.length; i++) {
        var cabe = !termo || chaves[i].indexOf(termo) !== -1;
        if (cabe) {
          pecas[i].removeAttribute('hidden');
          mostradas++;
        } else {
          pecas[i].setAttribute('hidden', '');
        }
      }
      escreveConta(mostradas);
      if (vazio) vazio.classList.toggle('is-on', mostradas === 0);
      try {
        sala.dispatchEvent(new CustomEvent('acervo:filtrado', { bubbles: true }));
      } catch (err) { /* navegadores sem CustomEvent */ }
    }

    var espera = null;
    campo.addEventListener('input', function () {
      clearTimeout(espera);
      espera = setTimeout(filtra, 90);
    });
    campo.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { campo.value = ''; filtra(); }
    });

    escreveConta(total);
  }

  /* Fachada de video: a pagina mostra so o quadro de abertura e o botao de
     play. O YouTube so e carregado quando alguem clica - sem isso, cada video
     da pagina traria junto o rastreamento e o peso do player. */
  function iniciaFitas() {
    var fitas = document.querySelectorAll('.fita[data-yt]');
    for (var i = 0; i < fitas.length; i++) {
      (function (fita) {
        function tocar() {
          var id = fita.getAttribute('data-yt');
          if (!id || fita.querySelector('iframe')) return;
          /* Aberto direto da pasta (file://) nao ha endereco de origem, e o
             YouTube recusa o player com "Erro 153". Nesse caso abrimos o
             video no proprio YouTube em vez de mostrar o erro. No site
             publicado, servido por http(s), isto nunca acontece. */
          if (location.protocol === 'file:') {
            window.open('https://www.youtube.com/watch?v=' + encodeURIComponent(id),
                        '_blank', 'noopener');
            return;
          }
          var q = document.createElement('iframe');
          q.src = 'https://www.youtube-nocookie.com/embed/' + id +
                  '?autoplay=1&rel=0&modestbranding=1';
          q.title = fita.getAttribute('aria-label') || 'Vídeo';
          q.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; ' +
                    'gyroscope; picture-in-picture; web-share';
          q.setAttribute('allowfullscreen', '');
          q.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
          fita.innerHTML = '';
          fita.appendChild(q);
          fita.style.cursor = 'default';
        }
        fita.addEventListener('click', tocar);
        fita.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(); }
        });
      })(fitas[i]);
    }
  }

  function inicia() {
    var salas = document.querySelectorAll('[data-acervo-sala]');
    for (var i = 0; i < salas.length; i++) iniciaSala(salas[i]);
    iniciaFitas();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicia);
  } else {
    inicia();
  }
})();
