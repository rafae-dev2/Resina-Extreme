/* Checador opcional de cidade por CEP (Resina Extreme) */
(function () {
  var list = window.RESINA_COBERTURA || [];
  function norm(s) {
    return (s || '').toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();
  }
  var COVER = {};
  list.forEach(function (it) { COVER[norm(it[0]) + '|' + it[1]] = true; });

  var mount = document.getElementById('cepCheckMount');
  if (!mount) return;
  var wrap = document.createElement('div');
  wrap.className = 'cep-check';
  wrap.innerHTML =
    '<label class="cep-check-label" for="cepInput">Verificação opcional de cidade (consulta rápida aqui):</label>' +
    '<div class="cep-check-row">' +
    '  <input id="cepInput" class="cep-check-input" type="tel" inputmode="numeric" maxlength="9" placeholder="Digite seu CEP" autocomplete="postal-code" aria-label="Seu CEP">' +
    '  <button id="cepBtn" class="btn btn-outline btn-sm" type="button">Verificar</button>' +
    '</div>' +
    '<p id="cepResult" class="cep-check-result" role="status" aria-live="polite"></p>';
  mount.appendChild(wrap);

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
          show('ok', 'Atendemos <strong>' + city + '-' + uf + '</strong>. No checkout da Logzz, preencha nome, CPF, telefone, endereço e escolha o dia da entrega. Você paga somente ao receber.');
          track('atendida', city, uf);
        } else {
          show('no', 'Ainda não atendemos <strong>' + city + '-' + uf + '</strong>. Para não gerar pedido inviável, recomendamos não concluir agora.');
          track('nao_atendida', city, uf);
        }
      })
      .catch(function () {
        btn.disabled = false;
        show('warn', 'Não foi possível consultar agora. Você pode confirmar a cobertura ao preencher seu endereço na Logzz.');
      });
  }
})();
