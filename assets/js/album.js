/* ==========================================================================
   PRANDIANO · O ÁLBUM DE FOTOGRAFIAS
   --------------------------------------------------------------------------
   Transforma a parede de fotos antigas do Curso Prandiano num álbum que se
   folheia: papel envelhecido, a fotografia presa por cantinhos, o tombo e a
   legenda escritos embaixo, e a folha virando quando se passa de uma para a
   outra.

   Feito só com HTML e CSS (transformações 3D). Nada de WebGL, nada de canvas,
   nada de biblioteca baixada de fora. Isso importa por três razões:

     · funciona igual aberto de um servidor (GitHub Pages, hospedagem comum) e
       aberto direto da pasta, com duplo clique no .html. O canvas do WebGL era
       proibido de usar fotos de file://, e o álbum ficava preto;
     · as páginas são texto de verdade: a legenda fica nítida em qualquer tela,
       pode ser lida por leitor de tela e selecionada com o mouse;
     · nada a baixar além das próprias fotos.

   Como ele se comporta:

     · a parede de fotos continua no HTML, sempre. Sem JavaScript ela é o que a
       pessoa vê — nada se perde;
     · as fotos são lidas da própria parede. Ela é a fonte: mexer no HTML da
       seção muda o álbum junto, sem tocar neste arquivo;
     · clicar numa foto abre o mesmo visualizador de imagens do resto do
       acervo, em tamanho grande;
     · no celular o álbum mostra uma página por vez, para a foto não ficar
       pequena; no computador, as duas páginas abertas;
     · quem pediu menos movimento ao sistema folheia sem a animação da virada.

   Carregado só por matematica.html.
   ========================================================================== */
(function () {
  'use strict';

  var DUR = 760;        /* duração da virada, em ms */
  var LIMIAR = 0.26;    /* arrasto mínimo para a folha completar a virada */
  var UMA_PAG = '(max-width: 680px)';

  function pronto(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function calmo() {
    return !!(window.matchMedia &&
              window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* Sem transformações 3D a folha não teria como virar. É o único requisito do
     álbum, e qualquer navegador dos últimos dez anos o cumpre; se faltar,
     ficamos com a parede de fotos. */
  function tem3d() {
    return !!(window.CSS && CSS.supports &&
              CSS.supports('transform-style', 'preserve-3d'));
  }

  /* Aceleração e desaceleração da virada: a folha sai devagar, ganha corpo no
     meio e assenta de leve, como papel. */
  function suave(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /* Um número estável a partir de um texto: a mesma foto fica sempre torta
     para o mesmo lado, em vez de mudar a cada recarga. */
  function semente(txt) {
    var h = 0;
    for (var i = 0; i < txt.length; i++) {
      h = (h * 31 + txt.charCodeAt(i)) % 100003;
    }
    return h / 100003;
  }

  function escapa(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------
     As fotos, lidas da parede que já está no HTML
     ------------------------------------------------------------------ */
  function leFotos(parede) {
    var out = [];
    var pecas = parede.querySelectorAll('.peca');
    for (var i = 0; i < pecas.length; i++) {
      var moldura = pecas[i].querySelector('[data-lightbox]');
      var img = pecas[i].querySelector('img');
      if (!moldura || !img) continue;
      var tombo = pecas[i].querySelector('.peca-tombo');
      var nome = pecas[i].querySelector('.peca-nome');

      /* A descrição da peça é o que a parede guarda de mais valioso: o que a
         fotografia mostra, de onde veio, o ano quando se sabe. Ela vai para a
         página do álbum junto com o título — era o que faltava.

         Só o crédito do arquivo, que se repete igual nas dezenove e já está
         escrito na folha de rosto, fica de fora: dentro do álbum ele vira
         ruído. Continua inteiro no visualizador de imagens. */
      var desc = (moldura.getAttribute('data-desc') || '').trim();
      desc = desc.replace(/\s*[·.]\s*arquivo do Curso Prandiano\.?\s*$/i, '')
                 .trim();

      out.push({
        grande: moldura.getAttribute('data-lightbox'),
        mini: img.getAttribute('src') || img.getAttribute('data-src') || '',
        descricao: img.getAttribute('alt') || '',
        larguraPx: img.getAttribute('width') || '480',
        alturaPx: img.getAttribute('height') || '360',
        titulo: (moldura.getAttribute('data-title') ||
                 (nome ? nome.textContent : '')).trim(),
        sobre: desc,
        tombo: tombo ? tombo.textContent.trim() : '',
        gatilho: moldura
      });
    }
    return out;
  }

  /* ==================================================================
     O ÁLBUM
     ================================================================== */
  function monta(caixa, fotos) {
    var palco = caixa.querySelector('.album-palco');
    var livro = caixa.querySelector('.album-livro');
    var conta = caixa.querySelector('.album-conta');
    var fala = caixa.querySelector('.album-fala');
    var btPrev = caixa.querySelector('[data-album-ir="-1"]');
    var btProx = caixa.querySelector('[data-album-ir="1"]');

    /* ---------------- as faces ----------------
       Cada folha do álbum tem duas faces. A face 0 é a folha de rosto; dali em
       diante cada face recebe uma fotografia, na ordem da parede. Se o número
       de faces der ímpar, a última folha fica com o verso em branco — como num
       álbum de verdade. */
    var N = fotos.length + 1;
    var FOLHAS = Math.ceil(N / 2);

    function dados(f) {
      if (typeof f !== 'number' || f < 0 || f >= FOLHAS * 2) return null;
      if (f === 0) return { tipo: 'rosto' };
      if (f - 1 < fotos.length) {
        return { tipo: 'foto', foto: fotos[f - 1], numero: f };
      }
      return { tipo: 'branca' };
    }

    /* ---------------- as vistas ----------------
       No computador, uma vista é um par de páginas abertas (0 a FOLHAS). No
       celular, uma vista é uma página só (0 a N-1): a foto fica com o dobro do
       tamanho, que é o que importa numa tela estreita. */
    var uma = !!(window.matchMedia && window.matchMedia(UMA_PAG).matches);
    var v = 0;

    function nVistas() { return uma ? N : FOLHAS + 1; }
    function fEsq(i) { return uma ? null : (i >= 1 ? 2 * i - 1 : null); }
    function fDir(i) {
      if (uma) return (i >= 0 && i < N) ? i : null;
      return i <= FOLHAS - 1 ? 2 * i : null;
    }

    /* ---------------- as páginas, em HTML ---------------- */
    function htmlRosto() {
      return '<div class="album-rosto">' +
        '<span class="album-rosto-selo">Acervo fotogr&aacute;fico</span>' +
        '<strong class="album-rosto-nome">Curso<br>Prandiano</strong>' +
        '<span class="album-rosto-regua" aria-hidden="true"></span>' +
        '<em class="album-rosto-sub">As turmas que passaram por aqui</em>' +
        '<span class="album-rosto-conta">' + fotos.length +
          ' fotografias</span>' +
        '</div>';
    }

    function htmlFoto(d) {
      var ft = d.foto;
      var giro = (semente(ft.titulo + ft.tombo) * 2 - 1) * 1.1;
      return '<figure class="album-quadro" style="--giro:' +
        giro.toFixed(2) + 'deg">' +
        '<button type="button" class="album-retrato" tabindex="-1"' +
          ' aria-label="Ampliar a fotografia: ' + escapa(ft.titulo) + '">' +
          '<img src="' + escapa(ft.mini) + '" width="' + escapa(ft.larguraPx) +
            '" height="' + escapa(ft.alturaPx) + '" decoding="async"' +
            ' alt="' + escapa(ft.descricao) + '">' +
          '<span class="album-cantos" aria-hidden="true"></span>' +
        '</button>' +
        '<figcaption class="album-cap">' +
          (ft.tombo ? '<b>' + escapa(ft.tombo) + '</b>' : '') +
          '<span>' + escapa(ft.titulo) + '</span>' +
          (ft.sobre ? '<small>' + escapa(ft.sobre) + '</small>' : '') +
        '</figcaption>' +
        '</figure>';
    }

    /* Cada face é montada uma vez e guardada. Enquanto ninguém chega nela, a
       foto dela nem é baixada: é assim que o álbum não custa as 19 imagens de
       uma vez. */
    var nos = {};
    function noDaFace(f) {
      var k = 'f' + f;
      if (nos[k]) return nos[k];
      var d = dados(f);
      var el = document.createElement('div');
      el.className = 'album-pag';
      if (!d || d.tipo === 'branca') {
        el.className += ' album-pag--branca';
      } else if (d.tipo === 'rosto') {
        el.className += ' album-pag--rosto';
        el.innerHTML = htmlRosto();
      } else {
        el.className += ' album-pag--foto';
        el.setAttribute('data-foto', String(d.numero - 1));
        el.innerHTML = htmlFoto(d);
      }
      nos[k] = el;
      return el;
    }

    /* Uma folha em branco por encaixe: o mesmo nó não pode estar em dois
       lugares, e no celular o verso da folha e a página escondida da esquerda
       são as duas em branco ao mesmo tempo. */
    function branco(encaixe) {
      if (!encaixe.__branco) {
        var e = document.createElement('div');
        e.className = 'album-pag album-pag--branca';
        encaixe.__branco = e;
      }
      return encaixe.__branco;
    }

    function poe(encaixe, f) {
      var no = (typeof f === 'number') ? noDaFace(f) : branco(encaixe);
      if (encaixe.firstChild === no) return;
      while (encaixe.firstChild) encaixe.removeChild(encaixe.firstChild);
      encaixe.appendChild(no);
    }

    /* ---------------- a armação do livro ----------------
       A capa por fora; o miolo por dentro, com os dois encaixes das páginas
       paradas e, por cima deles, a folha que vira. É no miolo que mora a
       perspectiva — a folha precisa ser filha direta de quem a tem. */
    livro.innerHTML =
      '<div class="album-miolo">' +
        '<div class="album-encaixe album-encaixe--esq"></div>' +
        '<div class="album-encaixe album-encaixe--dir"></div>' +
        '<div class="album-lombada" aria-hidden="true"></div>' +
        '<div class="album-folha">' +
          '<div class="album-lado album-lado--frente"></div>' +
          '<div class="album-lado album-lado--verso"></div>' +
        '</div>' +
      '</div>';

    var miolo = livro.querySelector('.album-miolo');
    var encEsq = livro.querySelector('.album-encaixe--esq');
    var encDir = livro.querySelector('.album-encaixe--dir');
    var folha = livro.querySelector('.album-folha');
    var frente = livro.querySelector('.album-lado--frente');
    var verso = livro.querySelector('.album-lado--verso');

    /* ---------------- o que a página diz ---------------- */
    function nomeDe(f) {
      var d = dados(f);
      if (!d) return null;
      if (d.tipo === 'rosto') return 'folha de rosto';
      if (d.tipo === 'branca') return null;
      return (d.foto.tombo ? d.foto.tombo + ', ' : '') + d.foto.titulo;
    }

    function atualizaUI() {
      conta.textContent = (v + 1) + ' de ' + nVistas();
      btPrev.disabled = v <= 0;
      btProx.disabled = v >= nVistas() - 1;
      if (fala) {
        var e = nomeDe(fEsq(v)), d = nomeDe(fDir(v));
        var p = [];
        if (e) p.push('à esquerda, ' + e);
        if (d) p.push(uma ? d : 'à direita, ' + d);
        fala.textContent = (uma ? 'Página ' : 'Folha ') +
          (v + 1) + ' de ' + nVistas() +
          (p.length ? '. ' + p.join('; ') + '.' : '.');
      }
    }

    /* Só as fotos das páginas à vista entram na ordem do teclado. As que estão
       guardadas no verso da folha, ou fora da vista, ficam de fora: o Tab não
       deve cair numa foto que ninguém está vendo. */
    function atualizaFoco() {
      for (var k in nos) {
        if (!Object.prototype.hasOwnProperty.call(nos, k)) continue;
        var bt = nos[k].querySelector('.album-retrato');
        if (!bt) continue;
        var pai = nos[k].parentNode;
        var vendo = !virando && (pai === encEsq || pai === encDir);
        bt.setAttribute('tabindex', vendo ? '0' : '-1');
      }
    }

    /* Deixa a vista seguinte pronta de véspera, sem pressa, para a virada não
       mostrar um retângulo vazio enquanto a foto chega. */
    function adianta() {
      var seguintes = uma
        ? [fDir(v + 1), fDir(v + 2)]
        : [fEsq(v + 1), fDir(v + 1)];
      for (var i = 0; i < seguintes.length; i++) {
        if (typeof seguintes[i] === 'number') noDaFace(seguintes[i]);
      }
    }

    /* ---------------- assentar a vista ---------------- */
    function assenta() {
      poe(encEsq, fEsq(v));
      poe(encDir, fDir(v));
      folha.classList.remove('is-no-ar');
      folha.style.transform = '';
      livro.style.setProperty('--sombra', '0');
      atualizaUI();
      atualizaFoco();
      if (window.requestIdleCallback) window.requestIdleCallback(adianta);
      else setTimeout(adianta, 400);
    }

    /* ---------------- a virada ----------------
       A folha que vira é uma só, com duas caras. Indo para a frente ela parte
       da direita (0°) e deita na esquerda (-180°); voltando, o contrário. Por
       baixo dela os dois encaixes já mostram a vista de destino, e é isso que
       faz a página nova aparecer debaixo do papel que levanta. */
    var virando = null;

    function arma(dir) {
      if (dir > 0 && v >= nVistas() - 1) return false;
      if (dir < 0 && v <= 0) return false;

      var destino = v + dir;
      if (dir > 0) {
        poe(frente, fDir(v));
        poe(verso, fEsq(destino));
        poe(encEsq, fEsq(v));
        poe(encDir, fDir(destino));
      } else {
        poe(frente, fDir(destino));
        poe(verso, fEsq(v));
        poe(encEsq, fEsq(destino));
        poe(encDir, fDir(v));
      }
      folha.classList.add('is-no-ar');
      return true;
    }

    function desenha(prog) {
      var ang = -180 * prog;
      folha.style.transform = 'rotateY(' + ang.toFixed(2) + 'deg)';
      /* Quanto mais de lado a folha está, menos luz pega: a sombra é máxima
         com ela de pé, a 90°, e desaparece deitada. */
      livro.style.setProperty(
        '--sombra', Math.sin(Math.abs(ang) * Math.PI / 180).toFixed(3));
      livro.style.setProperty('--prog', prog.toFixed(3));
    }

    function termina(completa) {
      var st = virando;
      virando = null;
      if (!st) return;
      if (completa) v = st.destino;
      palco.classList.remove('is-virando');
      assenta();
    }

    function comeca(dir, naMao) {
      if (!arma(dir)) return false;
      virando = {
        dir: dir,
        destino: v + dir,
        prog: dir > 0 ? 0 : 1,
        naMao: !!naMao,
        aceno: false,
        t0: null,
        desde: dir > 0 ? 0 : 1
      };
      palco.classList.add('is-virando');
      desenha(virando.prog);
      if (!naMao) pede();
      return true;
    }

    /* O relógio da animação vem do próprio requestAnimationFrame, e só começa
       no primeiro quadro: assim uma virada que nasce de um arrasto continua de
       onde a mão parou, sem salto. */
    var pedido = false;
    function pede() {
      if (pedido) return;
      pedido = true;
      requestAnimationFrame(quadro);
    }

    function quadro(ts) {
      pedido = false;
      if (!virando || virando.naMao || virando.aceno) return;
      var st = virando;
      var ini = st.desde;
      var alvo = st.dir > 0 ? 1 : 0;
      /* O quanto da virada já foi feito pela mão não precisa ser refeito pelo
         relógio: o tempo começa adiantado nessa fração. */
      if (st.t0 === null) st.t0 = ts;
      var falta = Math.abs(alvo - ini);
      var dur = Math.max(120, DUR * falta);
      var t = Math.max(0, Math.min(1, (ts - st.t0) / dur));
      st.prog = ini + (alvo - ini) * suave(t);
      desenha(st.prog);
      if (t >= 1) termina(true);
      else pede();
    }

    function paraAceno() {
      if (virando && virando.aceno) termina(false);
    }

    /* A folha vira mesmo com "reduzir movimento" ligado. São 760 ms, sempre
       a pedido de quem clicou ou arrastou, e é a virada que faz disto um
       álbum e não uma grade — sem ela a seção perde o sentido.

       O que respeita o pedido do sistema é o aceno lá embaixo: aquele, sim,
       acontece sozinho, e quem não quer movimento não o vê. */
    function vai(dir) {
      paraAceno();
      if (virando) return;
      comeca(dir, false);
    }

    /* ---------------- a mão ---------------- */
    var mao = null;

    palco.addEventListener('pointerdown', function (ev) {
      if (ev.button !== undefined && ev.button !== 0) return;
      paraAceno();
      if (virando) return;
      mao = { x: ev.clientX, y: ev.clientY, puxou: false, dir: 0 };
    });

    palco.addEventListener('pointermove', function (ev) {
      if (!mao) return;
      var dx = ev.clientX - mao.x;
      var dy = ev.clientY - mao.y;

      if (!mao.puxou) {
        /* Até ter certeza de que o gesto é horizontal, a página do site rola
           normalmente: no celular ninguém fica preso dentro do álbum. */
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
        mao.dir = dx < 0 ? 1 : -1;
        if (!comeca(mao.dir, true)) { mao = null; return; }
        mao.puxou = true;
        palco.classList.add('is-arrastando');
      }

      if (ev.cancelable) ev.preventDefault();
      var larg = miolo.getBoundingClientRect().width * (uma ? 1 : 0.5) || 1;
      var and = Math.max(0, Math.min(1, (mao.dir > 0 ? -dx : dx) / larg));
      virando.prog = mao.dir > 0 ? and : 1 - and;
      desenha(virando.prog);
    });

    var fimDoArrasto = 0;

    function solta() {
      if (!mao) return;
      var puxou = mao.puxou;
      mao = null;
      palco.classList.remove('is-arrastando');
      if (!puxou || !virando) return;
      /* O navegador ainda manda um clique depois do arrasto. Ele não deve
         abrir a foto: quem arrastou queria virar a página. */
      fimDoArrasto = Date.now();
      var and = virando.dir > 0 ? virando.prog : 1 - virando.prog;
      virando.naMao = false;
      virando.desde = virando.prog;
      virando.t0 = null;
      if (and < LIMIAR) {
        /* Não foi longe: a folha volta para onde estava. */
        virando.dir = -virando.dir;
        virando.destino = v;
      }
      pede();
    }

    palco.addEventListener('pointerup', solta);
    palco.addEventListener('pointercancel', solta);
    palco.addEventListener('pointerleave', solta);

    palco.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight' || ev.key === 'PageDown') {
        ev.preventDefault(); vai(1);
      } else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') {
        ev.preventDefault(); vai(-1);
      }
    });

    btProx.addEventListener('click', function () { vai(1); });
    btPrev.addEventListener('click', function () { vai(-1); });

    /* ---------------- clicar numa foto amplia ----------------
       O visualizador de imagens do acervo já existe e já conhece a parede. Em
       vez de abrir outro, o álbum aciona a peça correspondente da parede: a
       foto grande, a legenda e a contagem saem todas de lá. */
    livro.addEventListener('click', function (ev) {
      var alvo = ev.target;
      if (!alvo || !alvo.closest) return;
      if (virando || Date.now() - fimDoArrasto < 350) return;
      var bt = alvo.closest('.album-retrato');
      if (!bt) return;
      var pag = bt.closest('.album-pag');
      var pai = pag && pag.parentNode;
      if (!pag || (pai !== encEsq && pai !== encDir)) return;
      var i = parseInt(pag.getAttribute('data-foto'), 10);
      if (isNaN(i) || !fotos[i]) return;
      fotos[i].gatilho.click();
    });

    /* ---------------- trocar entre uma e duas páginas ---------------- */
    if (window.matchMedia) {
      var mq = window.matchMedia(UMA_PAG);
      var troca = function () {
        if (mq.matches === uma) return;
        /* Guarda a face que estava à vista, para cair na mesma foto do outro
           lado da troca. */
        var f = fDir(v);
        if (typeof f !== 'number') f = fEsq(v);
        if (typeof f !== 'number') f = 0;
        if (virando) termina(false);
        uma = mq.matches;
        caixa.classList.toggle('album--uma', uma);
        v = Math.max(0, Math.min(nVistas() - 1,
                                 uma ? f : Math.floor((f + 1) / 2)));
        assenta();
      };
      if (mq.addEventListener) mq.addEventListener('change', troca);
      else if (mq.addListener) mq.addListener(troca);
    }

    /* ---------------- entrar em cena ---------------- */
    caixa.classList.toggle('album--uma', uma);
    assenta();
    caixa.classList.add('is-pronto');

    /* Um aceno: a primeira folha levanta um pouco e volta, para que fique
       claro que o álbum se folheia. Qualquer toque cancela. */
    if (!calmo() && nVistas() > 1) {
      setTimeout(function () {
        if (virando || v !== 0) return;
        if (!comeca(1, true)) return;
        virando.aceno = true;
        virando.naMao = false;
        var t0 = null;
        var passo = function (ts) {
          if (!virando || !virando.aceno) return;
          if (t0 === null) t0 = ts;
          var t = (ts - t0) / 1100;
          if (t >= 1) { termina(false); return; }
          desenha(Math.sin(t * Math.PI) * 0.1);
          requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
      }, 900);
    }
  }

  /* ==================================================================
     LIGAÇÃO COM A PÁGINA
     ================================================================== */
  pronto(function () {
    var caixa = document.querySelector('[data-album]');
    var parede = document.querySelector('[data-album-fonte]');
    if (!caixa || !parede) return;

    var fotos = leFotos(parede);
    if (fotos.length < 2 || !tem3d()) return;

    function mostraParede() {
      parede.classList.remove('album-fonte-oculta');
      parede.removeAttribute('aria-hidden');
      for (var i = 0; i < fotos.length; i++) {
        var im = fotos[i].gatilho.querySelector('img');
        if (im && !im.getAttribute('src') && im.getAttribute('data-src')) {
          im.setAttribute('src', im.getAttribute('data-src'));
        }
        fotos[i].gatilho.setAttribute('tabindex', '0');
      }
    }

    function escondeParede() {
      /* A parede sai da vista, mas fica no documento: é dela que o
         visualizador tira as fotos grandes, e é ela que volta quando alguém
         pede a grade. As miniaturas não precisam ser baixadas duas vezes. */
      parede.classList.add('album-fonte-oculta');
      parede.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < fotos.length; i++) {
        var im = fotos[i].gatilho.querySelector('img');
        if (im && im.getAttribute('src')) {
          im.setAttribute('data-src', im.getAttribute('src'));
          im.removeAttribute('src');
        }
        fotos[i].gatilho.setAttribute('tabindex', '-1');
      }
    }

    /* A grade continua sendo uma saída: quem preferir ver tudo de uma vez
       clica e a parede volta, com o álbum saindo de cena. E a porta tem os
       dois sentidos — o caminho de volta fica logo acima da parede.

       Este botão nasce aqui, no JavaScript, e não no HTML: sem JavaScript
       não há álbum nenhum para onde voltar, e um botão que não leva a lugar
       algum seria pior do que nenhum. */
    var volta = document.createElement('p');
    volta.className = 'album-rodape album-volta';
    volta.hidden = true;
    volta.innerHTML = '<i class="fas fa-book-open" aria-hidden="true"></i>';
    var btVolta = document.createElement('button');
    btVolta.type = 'button';
    btVolta.className = 'album-link';
    btVolta.textContent = 'Voltar ao álbum';
    volta.appendChild(btVolta);
    parede.parentNode.insertBefore(volta, parede);

    function paraGrade() {
      mostraParede();
      caixa.setAttribute('hidden', '');
      volta.hidden = false;
      volta.scrollIntoView({ block: 'nearest' });
      btVolta.focus({ preventScroll: true });
    }

    function paraAlbum() {
      volta.hidden = true;
      escondeParede();
      caixa.removeAttribute('hidden');
      caixa.scrollIntoView({ block: 'nearest' });
      var p = caixa.querySelector('.album-palco');
      if (p) p.focus({ preventScroll: true });
    }

    var btGrade = caixa.querySelector('[data-album-grade]');
    if (btGrade) btGrade.addEventListener('click', paraGrade);
    btVolta.addEventListener('click', paraAlbum);

    var ligado = false;
    function liga() {
      if (ligado) return;
      ligado = true;
      escondeParede();
      caixa.removeAttribute('hidden');
      try {
        monta(caixa, fotos);
      } catch (e) {
        /* Deu errado em algum ponto: devolve a parede e esquece o álbum. */
        if (window.console && console.warn) {
          console.warn('Álbum: ' + ((e && e.message) || e));
        }
        caixa.setAttribute('hidden', '');
        mostraParede();
      }
    }

    /* O álbum só se monta quando a seção chega perto da tela. */
    if (window.IntersectionObserver) {
      var obs = new IntersectionObserver(function (es) {
        for (var i = 0; i < es.length; i++) {
          if (es[i].isIntersecting) { obs.disconnect(); liga(); return; }
        }
      }, { rootMargin: '500px' });
      obs.observe(parede.parentNode || parede);
    } else {
      liga();
    }
  });
}());
