/* ==========================================================================
   PRANDIANO · SCRIPT DAS PÁGINAS DE CURSO ONLINE
   --------------------------------------------------------------------------
   Carregado apenas em praxis.html, p-1.html e trigolog.html.

   Única responsabilidade: o player da "Primeira Aula" quando o vídeo está
   no YouTube. Em vez de embutir o iframe de saída (que puxa os scripts do
   YouTube em toda visita, mesmo sem ninguém assistir), a página mostra a
   capa do vídeo e só insere o iframe no clique — padrão "facade".

   O vídeo do PRAXIS é um arquivo MP4 próprio e usa a tag <video> nativa,
   sem precisar deste script.

   Sem JavaScript, o <noscript> de cada página entrega o iframe direto.
   ========================================================================== */
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function initPlayers() {
    var players = document.querySelectorAll('.cp-player[data-yt]');

    Array.prototype.forEach.call(players, function (player) {
      var id = (player.getAttribute('data-yt') || '').trim();
      var btn = player.querySelector('.cp-player-btn');
      if (!id || !btn) return;

      btn.addEventListener('click', function () {
        if (player.classList.contains('is-playing')) return;

        /* Aberto direto da pasta (file://) nao ha endereco de origem, e o
           YouTube recusa o player com "Erro 153". Nesse caso abrimos a aula
           no proprio YouTube em vez de mostrar o erro. No site publicado,
           servido por http(s), isto nunca acontece. */
        if (location.protocol === 'file:') {
          window.open('https://www.youtube.com/watch?v=' + encodeURIComponent(id),
                      '_blank', 'noopener');
          return;
        }

        var frame = document.createElement('iframe');
        frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
                    '?autoplay=1&rel=0&modestbranding=1';
        frame.title = player.getAttribute('data-video-title') || 'Primeira aula do curso';
        frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; ' +
                      'gyroscope; picture-in-picture; web-share';
        frame.setAttribute('allowfullscreen', '');
        frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');

        player.appendChild(frame);
        player.classList.add('is-playing');
      });
    });
  }

  ready(initPlayers);
})();
