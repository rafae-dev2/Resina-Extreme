/* Checador de cobertura por CEP (Resina Extreme) */
(function () {
  var list = window.RESINA_COBERTURA || [];
  function norm(s) {
    return (s || '').toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();
  }
  var COVER = {};
  list.forEach(function (it) { COVER[norm(it[0]) + '|' + it[1]] = true; });

  var cta = document.getElementById('buyBoxCta');
  if (!cta || !cta.parentNode) return;
  var wrap = document.createElement('div');
  wrap.className = 'cep-check';
  wrap.innerHTML =
    '<label class="cep-check-label" for="cepInput">Veja se entregamos na sua cidade (só com o CEP):</label>' +
    '<div class="cep-check-row">' +
    '  <input id="cepInput" class="cep-check-input" type="tel" inputmode="numeric" maxlength="9" placeholder="Digite seu CEP" autocomplete="postal-code" aria-label="Seu CEP">' +
    '  <button id="cepBtn" class="btn btn-outline btn-sm" type="button">Verificar</button>' +
    '</div>' +
    '<p id="cepResult" class="cep-check-result" role="status" aria-live="polite"></p>';
  var note = cta.parentNode.querySelector('.checkout-note');
  if (note && note.nextSibling) cta.parentNode.insertBefore(wrap, note.nextSibling);
  else cta.parentNode.insertBefore(wrap, cta.nextSibling);

  var input = wrap.querySelector('#cepInput');
  var btn = wrap.querySelector('#cepBtn');
  var res = wrap.querySelector('#cepResult');

  function mask(v) {
    v = v.replace(/\D/g, '').slice(0, 8);
    return v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v;
  }
  input.addEventListener('input', function () { input.value = mask(input.value); });
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(); } });
  btn.addEventListener('click', check);

  function track(result, city, uf) {
    try {
      if (window.fbq) window.fbq('trackCustom', 'CoberturaCEP', { produto: 'Resina Extreme 500 ml', resultado: result, cidade: city, uf: uf });
    } catch (e) {}
  }

  function show(kind, html) {
    res.className = 'cep-check-result is-' + kind;
    res.innerHTML = html;
  }

  function check() {
    var cep = input.value.replace(/\D/g, '');
    if (cep.length !== 8) { show('warn', 'Digite o CEP completo (8 números).'); input.focus(); return; }
    btn.disabled = true; show('loading', 'Consultando…');
    fetch('https://viacep.com.br/ws/' + cep + '/json/')
      .then(function (r) { return r.json(); })
      .then(function (d) {
        btn.disabled = false;
        if (!d || d.erro) { show('warn', 'CEP não encontrado. Confira os números.'); track('cep_invalido', '', ''); return; }
        var city = d.localidade || '', uf = (d.uf || '').toUpperCase();
        var ok = !!COVER[norm(city) + '|' + uf];
        if (ok) {
          show('ok', 'Boa notícia: <strong>entregamos em ' + city + '-' + uf + '</strong>. Toque no botão abaixo, confira seu CEP na Logzz e escolha o dia da entrega. Você paga na entrega.');
          track('atendida', city, uf);
        } else {
          show('no', 'Ainda não temos entrega em <strong>' + city + '-' + uf + '</strong>. Para não gerar um pedido que não pode ser entregue, recomendamos não concluir agora.');
          track('nao_atendida', city, uf);
        }
      })
      .catch(function () {
        btn.disabled = false;
        show('warn', 'Não foi possível consultar agora. Você também pode confirmar o CEP direto na Logzz pelo botão abaixo.');
      });
  }
})();
