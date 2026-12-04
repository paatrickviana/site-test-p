/* =============================================================================
   AGENDA · PRANDIANO MUSEU DA MATEMATICA
   -----------------------------------------------------------------------------
   ESTE E O UNICO ARQUIVO QUE PRECISA SER EDITADO DE TEMPOS EM TEMPOS.

   Ele controla, em todas as paginas de uma vez:
     - as datas das palestras gratuitas  -> index.html e matematica.html
     - o folheto (flyer) das palestras   -> index.html e matematica.html
     - o cartaz do curso de Estatistica  -> estatistica.html
     - a mensagem e o numero do WhatsApp do botao de inscricao

   COMO EDITAR
     1. Mexa so no bloco abaixo, ate a linha "FIM DO BLOCO EDITAVEL".
     2. Mantenha as aspas, as virgulas entre as linhas e as chaves { }.
        A ultima linha de cada lista NAO leva virgula no fim.
     3. Acentos podem (e devem) ser usados nos textos que aparecem na tela.
     4. Salve e recarregue a pagina no navegador - na primeira vez use Ctrl+F5,
        para o navegador nao reaproveitar a versao antiga do arquivo.

   SE ALGO SUMIR DA TELA depois de uma edicao, foi erro de digitacao aqui.
   Abra a pagina no navegador, aperte F12 e veja a aba "Console": a mensagem
   comeca com [agenda] e diz o que esta errado.
   ============================================================================= */

window.PRANDIANO_AGENDA = {

  /* ===========================================================================
     1) PALESTRAS GRATUITAS DE MATEMATICA APLICADA
     =========================================================================== */
  palestra: {

    /* -------------------------------------------------------------------------
       DATAS
       Acrescente ou remova linhas a vontade: a grade se reorganiza sozinha,
       com 2, 4, 6 ou quantas datas houver.

         data -> sempre no formato ANO-MES-DIA, com dois digitos no mes e no dia.
                 Ex.: '2027-03-07' para 7 de marco de 2027.
         hora -> escrita exatamente como deve aparecer na tela.
         aula -> OPCIONAL, so nos cursos: o numero da aula na turma. Serve
                 para quando a turma ja comecou e o calendario mostra, por
                 exemplo, a oitava aula. Sem ele a contagem recomeca do 01.

       O dia da semana (Sabado, Domingo, ...) e calculado sozinho a partir da
       data. Nao e preciso escrever nem conferir.
       ------------------------------------------------------------------------- */
    datas: [
      { data: '2026-09-12', hora: '08h00' },
      { data: '2026-09-13', hora: '08h00' },
      { data: '2026-09-19', hora: '08h00' },
      { data: '2026-09-20', hora: '08h00' }
    ],

    /* -------------------------------------------------------------------------
       FOLHETO OFICIAL (a foto do cartaz da palestra)
       Para trocar: coloque o arquivo novo em assets/img/ e escreva o nome dele
       em "imagem". Confira a largura e a altura reais da foto em pixels - sao
       elas que reservam o espaco na tela e evitam que a pagina "pule" ao
       carregar. No Windows: botao direito no arquivo > Propriedades > Detalhes.
       ------------------------------------------------------------------------- */
    flyer: {
      imagem: 'assets/img/flyer-palestra-setembro.jpg',
      largura: 685,
      altura: 1000,

      /* Texto lido por quem nao enxerga a imagem - e pelo Google. */
      alt: 'Folheto oficial da Palestra de Matemática Aplicada do Prof. Aguinaldo Prandini Ricieri, com horários de sábados e domingos de setembro às 8h e mapa do museu próximo ao Metrô Ana Rosa',

      /* Titulo e descricao que aparecem quando se clica para ampliar. */
      titulo: 'Palestra de Matemática Aplicada',
      descricao: 'Folheto oficial do Curso Prandiano com os horários das palestras de setembro e o mapa de acesso pelo Metrô Ana Rosa.',

      /* Linha curta sob o folheto, na pagina do curso de Matematica. */
      legenda: 'Sábados e domingos, 8h'
    },

    /* -------------------------------------------------------------------------
       BOTAO DE INSCRICAO (WhatsApp)
       Em "mensagem", o trecho {data} e trocado pela data que o visitante
       escolher na tela. Mantenha o {data} em algum lugar da frase.
       ------------------------------------------------------------------------- */
    whatsapp: '5511963354224',
    mensagem: 'Olá! Gostaria de me inscrever na Palestra Gratuita de Matemática Aplicada do Prof. Ricieri no dia: {data}.'
  },

  /* ===========================================================================
     2) CURSO PRESENCIAL DE ESTATISTICA
     Mesma ideia do folheto acima, para o cartaz com o calendario das aulas.
     =========================================================================== */
  estatistica: {
    cartaz: {
      imagem: 'assets/img/cartaz-inteligencia-estatistica.jpg',
      largura: 715,
      altura: 1000,
      alt: 'Cartaz com o calendário das dez aulas do curso Inteligência Estatística de Lousa 2026-2027',
      titulo: 'Inteligência Estatística de Lousa 2026–2027',
      descricao: 'Calendário oficial das dez aulas do curso, aos domingos às 16h.',

      /* As duas linhas da plaquinha sob o cartaz. */
      placaTitulo: 'Calendário 2026 – 2027',
      legenda: 'Dez aulas · domingos, 16h'
    }
  },

  /* ===========================================================================
     3) CALENDARIO DOS DEMAIS CURSOS PRESENCIAIS
     Uma entrada por curso. A "chave" (big-data, blockchain, signomatema) e o
     que liga esta lista a pagina: na pagina existe um bloco escrito
     data-curso="big-data". Nao mude as chaves.

     datas -> mesma regra das palestras: ANO-MES-DIA.
              DEIXE A LISTA VAZIA ( [] ) enquanto a turma nao tiver data
              marcada: a pagina mostra sozinha o recado de procurar o
              WhatsApp, em vez de um calendario velho.
     preco -> escrito como deve aparecer. Deixe '' para a pagina omitir.
     =========================================================================== */
  cursos: {

    'inteligencia-estatistica': {
      /* As datas deste curso tambem aparecem no cartaz (item 2 acima). Se
         preencher a lista abaixo, a pagina passa a mostrar o calendario
         escrito, alem do cartaz.

         O cartaz oficial 2026-2027 traz dez aulas, todas aos domingos as
         16h00:  19/jul, 16/ago, 30/ago, 04/out, 25/out, 08/nov, 29/nov e
         06/dez de 2026, e 17/jan e 14/fev de 2027.  Ficam abaixo so as que
         ainda estao por vir - a pagina esconde sozinha qualquer data que ja
         tenha passado. */
      datas: [
        { data: '2026-12-06', hora: '16h00', aula: '08' },
        { data: '2027-01-17', hora: '16h00', aula: '09' },
        { data: '2027-02-14', hora: '16h00', aula: '10' }
      ],
      aulas: 'Dez aulas, aos domingos, às 16h — quatorze módulos no total',
      preco: 'R$ 5.000,00 à vista',
      parcelas: 'Até 10x em cheque pré-datado (o primeiro no ato da inscrição, ' +
                'os demais a cada 30 dias) ou até 5x no cartão, com correção de 5%. ' +
                'Material já incluso.'
    },

    'big-data': {
      datas: [],
      aulas: 'Doze aulas de quatro horas, aos domingos, às 16h',
      preco: 'R$ 5.000,00 à vista',
      parcelas: 'Até 10x em cheque pré-datado (o primeiro no ato da inscrição, ' +
                'os demais a cada 30 dias) ou até 5x no cartão, com correção de 5%. ' +
                'Material já incluso.'
    },

    'blockchain': {
      datas: [],
      aulas: 'Sete aulas, aos domingos, às 16h',
      preco: 'R$ 2.900,00 à vista',
      parcelas: 'Até 10x em cheque pré-datado (o primeiro no ato da inscrição, ' +
                'os demais a cada 30 dias) ou até 5x no cartão, com correção de 5%. ' +
                'Material já incluso.'
    },

    'signomatema': {
      datas: [],
      aulas: 'Dez aulas de cinco horas, aos sábados, às 7h30',
      preco: 'R$ 2.900,00 à vista',
      parcelas: 'Até 10x em cheque pré-datado (o primeiro no ato da inscrição, ' +
                'os demais a cada 30 dias) ou até 5x no cartão, com correção de 5%. ' +
                'Material já incluso.'
    }
  }
};

/* =============================================================================
   FIM DO BLOCO EDITAVEL
   Daqui para baixo e so o mecanismo que leva os valores acima para a tela.
   Nao e preciso alterar nada.
   ============================================================================= */

(function () {
  'use strict';

  var CFG = window.PRANDIANO_AGENDA;
  if (!CFG) return;

  var MES_LONGO = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var MES_CURTO = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun',
    'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var DIA_LONGO = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira',
    'quinta-feira', 'sexta-feira', 'sábado'];
  var DIA_CURTO = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

  var TRAVESSAO = '—';   /* — : o mesmo tracinho usado no texto do site */

  function maiuscula(txt) {
    return txt.charAt(0).toUpperCase() + txt.slice(1);
  }

  function aviso(msg, valor) {
    if (!window.console || !console.warn) return;
    /* so manda o segundo argumento quando ele existe, para o console nao
       terminar a frase com um "undefined" solto */
    if (arguments.length > 1) console.warn('[agenda] ' + msg, valor);
    else console.warn('[agenda] ' + msg);
  }

  /* Transforma { data: '2026-09-12', hora: '08h00' } em todas as formas que as
     paginas usam. Devolve null quando a data esta mal escrita, para que uma
     linha errada nao derrube as demais. */
  function interpreta(item) {
    if (!item || !item.data) {
      aviso('faltou a data em uma das linhas de "datas".');
      return null;
    }

    var partes = String(item.data).split('-');
    var ano = parseInt(partes[0], 10);
    var mes = parseInt(partes[1], 10) - 1;
    var dia = parseInt(partes[2], 10);

    if (partes.length !== 3 || isNaN(ano) || isNaN(mes) || isNaN(dia)) {
      aviso('data fora do formato ANO-MES-DIA (ex.: 2026-09-12):', item.data);
      return null;
    }

    /* new Date(2026, 8, 31) viraria 1 de outubro em silencio: conferimos se o
       dia sobreviveu, para avisar em vez de mostrar uma data que nao existe. */
    var d = new Date(ano, mes, dia);
    if (d.getFullYear() !== ano || d.getMonth() !== mes || d.getDate() !== dia) {
      aviso('essa data nao existe no calendario:', item.data);
      return null;
    }

    var hora = item.hora || '';
    var semana = DIA_LONGO[d.getDay()];

    /* Hoje de madrugada: uma aula que acontece HOJE ainda conta como futura. */
    var agora = new Date();
    var hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());

    return {
      /* usado para esconder datas que ja passaram */
      passou: d < hoje,
      /* 2026-09-12, de volta como veio, para as mensagens de aviso */
      crua: item.data,
      /* numero escrito a mao em "aula", quando a turma nao comeca na 1a */
      rotulo: item.aula ? String(item.aula) : '',
      /* 12 SET */
      diaMes: dia + ' ' + MES_CURTO[mes].toUpperCase(),
      /* Sábado */
      semana: maiuscula(semana),
      /* 08h00 */
      hora: hora,
      /* 12 de setembro — sábado, 08h00  (vai no texto do WhatsApp) */
      completa: dia + ' de ' + MES_LONGO[mes] + ' ' + TRAVESSAO + ' ' + semana +
        (hora ? ', ' + hora : ''),
      /* 12/set (sáb)  (vai no rotulo do botao) */
      resumo: dia + '/' + MES_CURTO[mes] + ' (' + DIA_CURTO[d.getDay()] + ')'
    };
  }

  /* Le uma lista de datas da configuracao e devolve so as que ainda estao por
     vir. Data vencida nunca aparece na tela: se o calendario nao for
     atualizado, e melhor a pagina pedir para falar pelo WhatsApp do que
     anunciar uma aula que ja aconteceu. */
  function listaDeDatas(cru, onde) {
    cru = cru || [];
    var saida = [];
    var vencidas = 0;
    for (var i = 0; i < cru.length; i++) {
      var info = interpreta(cru[i]);
      if (!info) continue;
      if (info.passou) { vencidas++; continue; }
      saida.push(info);
    }
    if (vencidas) {
      aviso('em "' + onde + '": ' + vencidas + ' data(s) ja passaram e foram ' +
        'escondidas. Atualize o calendario no assets/js/agenda.js.');
    }
    if (!saida.length && cru.length) {
      aviso('em "' + onde + '": nenhuma data futura - a pagina vai pedir ' +
        'para falar pelo WhatsApp.');
    }
    return saida;
  }

  function elemento(tag, classe, texto) {
    var el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto != null) el.textContent = texto;
    return el;
  }

  function icone(classe) {
    var i = document.createElement('i');
    i.className = classe;
    i.setAttribute('aria-hidden', 'true');
    return i;
  }

  function limpa(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  /* Recado que entra no lugar do calendario quando nao ha data futura. */
  function semDatas(container, frase) {
    limpa(container);
    var p = elemento('p', 'agenda-vazia', frase ||
      'As datas da próxima turma ainda não foram anunciadas. ' +
      'Confirme pelo WhatsApp (11) 96335-4224.');
    container.appendChild(p);
  }

  /* Grade clicavel da home (.date-item), ligada ao botao do WhatsApp. */
  function montaGradeClicavel(container, datas) {
    if (!datas.length) {
      semDatas(container, 'As datas das próximas palestras ainda não foram ' +
        'anunciadas. Confirme pelo WhatsApp (11) 96335-4224.');
      return;
    }
    limpa(container);
    datas.forEach(function (info, i) {
      var item = elemento('div', 'date-item' + (i === 0 ? ' selected' : ''));
      item.setAttribute('data-date-str', info.completa);
      item.setAttribute('data-day-short', info.resumo);

      item.appendChild(elemento('span', 'date-day', info.diaMes));
      item.appendChild(elemento('span', 'date-weekday', info.semana));

      var hora = elemento('span', 'date-time');
      hora.appendChild(icone('far fa-clock'));
      hora.appendChild(document.createTextNode(' ' + info.hora));
      item.appendChild(hora);

      container.appendChild(item);
    });
  }

  /* Lista estatica da pagina de Matematica (.u-metric). */
  function montaListaSimples(container, datas) {
    if (!datas.length) {
      semDatas(container, 'As datas das próximas palestras ainda não foram ' +
        'anunciadas. Confirme pelo WhatsApp (11) 96335-4224.');
      return;
    }
    limpa(container);
    datas.forEach(function (info) {
      var item = elemento('div', 'u-metric');
      item.appendChild(elemento('span', 'u-count', info.diaMes));
      item.appendChild(elemento('small', null, info.semana + ' · ' + info.hora));
      container.appendChild(item);
    });
  }

  function linkWhatsapp(dataPorExtenso) {
    var p = CFG.palestra || {};
    var fone = p.whatsapp || '5511963354224';
    var texto = (p.mensagem || 'Olá! Gostaria de me inscrever na palestra no dia: {data}.')
      .replace('{data}', dataPorExtenso);
    return 'https://wa.me/' + fone + '?text=' + encodeURIComponent(texto);
  }

  /* Estado inicial do botao: a primeira data da lista ja vem escolhida.
     Os cliques seguintes sao tratados pelo unlumen.js. */
  function ajustaBotao(info) {
    var btn = document.getElementById('bookingWhatsappBtn');
    if (!btn || !info) return;
    btn.href = linkWhatsapp(info.completa);
    limpa(btn);
    btn.appendChild(icone('fab fa-whatsapp'));
    btn.appendChild(document.createTextNode(' Confirmar inscrição para ' + info.resumo + ' '));
    btn.appendChild(icone('fas fa-arrow-right'));
  }

  /* Rede de protecao para quem trocar a foto e esquecer de atualizar a largura
     e a altura: a imagem sairia esticada. Avisa no console (F12) ja com os
     numeros certos para colar la em cima. */
  function confereDimensoes(img, cfg) {
    if (!cfg.largura || !cfg.altura) return;

    function checa() {
      if (!img.naturalWidth || !img.naturalHeight) return;
      if (img.naturalWidth === Number(cfg.largura) &&
        img.naturalHeight === Number(cfg.altura)) return;
      aviso('a imagem ' + cfg.imagem + ' mede ' + img.naturalWidth + 'x' +
        img.naturalHeight + ' px, mas a agenda declara ' + cfg.largura + 'x' +
        cfg.altura + '. Acerte "largura" e "altura" no agenda.js para a foto ' +
        'nao sair distorcida.');
    }

    if (img.complete) checa();
    else img.addEventListener('load', checa);
  }

  /* Troca a imagem de uma <figure class="u-frame"> e os textos da ampliacao. */
  function aplicaFigura(figura, cfg) {
    if (!figura || !cfg) return;
    if (cfg.imagem) figura.setAttribute('data-lightbox', cfg.imagem);
    if (cfg.titulo) figura.setAttribute('data-title', cfg.titulo);
    if (cfg.descricao) figura.setAttribute('data-desc', cfg.descricao);

    var img = figura.tagName === 'IMG' ? figura : figura.querySelector('img');
    if (!img) { aviso('figura sem <img> dentro:', figura); return; }
    if (cfg.imagem) img.setAttribute('src', cfg.imagem);
    if (cfg.largura) img.setAttribute('width', cfg.largura);
    if (cfg.altura) img.setAttribute('height', cfg.altura);
    if (cfg.alt) img.setAttribute('alt', cfg.alt);
    confereDimensoes(img, cfg);
  }

  function escreve(el, valor) {
    if (el && valor) el.textContent = valor;
  }

  /* Calendario de um curso presencial: "Aula 01 — 18 de janeiro, 16h". */
  function montaAulas(container, datas) {
    if (!datas.length) { semDatas(container); return; }
    limpa(container);
    var ol = elemento('ol', 'curso-aulas');
    datas.forEach(function (info, i) {
      var li = elemento('li');
      var n = info.rotulo || ((i + 1) < 10 ? '0' + (i + 1) : String(i + 1));
      li.appendChild(elemento('b', null, 'Aula ' + n));
      li.appendChild(elemento('span', null, info.completa));
      ol.appendChild(li);
    });
    container.appendChild(ol);
  }

  /* Dados de um curso presencial a partir do atributo data-curso do bloco. */
  function cursoDe(el) {
    var chave = el.getAttribute('data-curso');
    var curso = (CFG.cursos && CFG.cursos[chave]) || null;
    if (!curso) aviso('nao existe curso com a chave:', chave);
    return curso;
  }

  function aplica() {
    var datas = listaDeDatas(CFG.palestra && CFG.palestra.datas, 'palestra.datas');
    var flyer = (CFG.palestra && CFG.palestra.flyer) || null;
    var cartaz = (CFG.estatistica && CFG.estatistica.cartaz) || null;

    var alvos = document.querySelectorAll('[data-agenda]');
    for (var i = 0; i < alvos.length; i++) {
      var el = alvos[i];
      var curso;
      switch (el.getAttribute('data-agenda')) {
        case 'palestra-datas': montaGradeClicavel(el, datas); break;
        case 'palestra-datas-simples': montaListaSimples(el, datas); break;
        case 'palestra-flyer': aplicaFigura(el, flyer); break;
        case 'palestra-legenda': escreve(el, flyer && flyer.legenda); break;
        case 'estatistica-cartaz': aplicaFigura(el, cartaz); break;
        case 'estatistica-placa': escreve(el, cartaz && cartaz.placaTitulo); break;
        case 'estatistica-legenda': escreve(el, cartaz && cartaz.legenda); break;
        case 'curso-datas':
          curso = cursoDe(el);
          if (curso) {
            montaAulas(el, listaDeDatas(
              curso.datas, 'cursos.' + el.getAttribute('data-curso') + '.datas'));
          }
          break;
        case 'curso-aulas':
          curso = cursoDe(el);
          if (curso) escreve(el, curso.aulas);
          break;
        case 'curso-preco':
          curso = cursoDe(el);
          if (curso) escreve(el, curso.preco);
          break;
        case 'curso-parcelas':
          curso = cursoDe(el);
          if (curso) escreve(el, curso.parcelas);
          break;
        default: aviso('data-agenda desconhecido:', el.getAttribute('data-agenda'));
      }
    }

    if (datas.length) ajustaBotao(datas[0]);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', aplica);
  } else {
    aplica();
  }
})();
