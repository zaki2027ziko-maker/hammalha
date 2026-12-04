// حمّلها store — order form. TEST MODE by default: no real orders, no payments.
// The Google Sheets endpoint is wired but gated behind LIVE_MODE.
// Flip LIVE_MODE to true only after the owner approves real orders (launch).
(function () {
  var LIVE_MODE = true; // false = test mode (local log only). true = real orders to the Sheets log.
  var ORDERS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzalrTd9fGccVcJWTU54x1RCXSAmZcTReWyBwgXy-6nGbYDQHjB7oBdXKnkt2sEKXRN/exec';

  var PROMO_ENABLED = false; // flat 15 EGP pricing: codes kept in code, switched off (owner decision Dec 4)
  var params = new URLSearchParams(location.search);
  var form = document.getElementById('order-form');
  var select = document.getElementById('f-product');
  var msg = document.getElementById('form-msg');

  var qp = new URLSearchParams(location.search).get('p');
  if (qp && select.querySelector('option[value=\'' + qp + '\']')) { select.value = qp; }
  document.querySelectorAll('[data-product]').forEach(function (a) {
    a.addEventListener('click', function () { select.value = a.dataset.product; toggleP7(); });
  });

  // p7 (personalized storybook) needs style + theme fields; show them only when p7 is picked.
  var p7Fields = document.getElementById('p7-fields');
  function toggleP7() { if (p7Fields) p7Fields.style.display = (select.value === 'p7') ? 'block' : 'none'; }
  select.addEventListener('change', toggleP7);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('f-name').value.trim();
    var phone = document.getElementById('f-phone').value.trim();
    if (!name || !phone) { msg.textContent = 'من فضلك املأ الاسم ورقم الواتساب.'; return; }
    var PRICES = { bundle: 15, p1: 15, p2: 15, p3: 15, p7: 30, b1: 15, b2: 15, b3: 15, b4: 15, b5: 15, b6: 15, b7: 15, b8: 15, bpack: 15, plan: 15, kit: 15, teach: 15, t1: 15, t2: 15, t3: 15, t4: 15, t5: 15, t6: 15, tbundle: 15, s1: 15, s2: 15, s3: 15, s4: 15, g1sharh: 15, g1ws: 15, g1bank: 15, g1rev: 15, g1pack: 15, g2sharh: 15, g2ws: 15, g2bank: 15, g2rev: 15, g2pack: 15, g3sharh: 15, g3ws: 15, g3bank: 15, g3rev: 15, g3pack: 15, g5sharh: 15, g5ws: 15, g5bank: 15, g5rev: 15, g5pack: 15, arg1sharh: 15, arg1ws: 15, arg1bank: 15, arg1rev: 15, arg1pack: 15, arg3sharh: 15, arg3ws: 15, arg3bank: 15, arg3rev: 15, arg3pack: 15, arg5sharh: 15, arg5ws: 15, arg5bank: 15, arg5rev: 15, arg5pack: 15, scg3sharh: 15, scg3ws: 15, scg3bank: 15, scg3rev: 15, scg3pack: 15, scg5sharh: 15, scg5ws: 15, scg5bank: 15, scg5rev: 15, scg5pack: 15, ikg1sharh: 15, ikg1ws: 15, ikg1bank: 15, ikg1rev: 15, ikg1pack: 15, eng1sharh: 15, eng1ws: 15, eng1bank: 15, eng1rev: 15, eng1pack: 15, eng3sharh: 15, eng3ws: 15, eng3bank: 15, eng3rev: 15, eng3pack: 15, eng5sharh: 15, eng5ws: 15, eng5bank: 15, eng5rev: 15, eng5pack: 15 };
    var PROMOS = { 'جربتها': { products: ['bundle'], off: 10 }, 'الافتتاح': { products: ['p1', 'p2', 'p3', 'bundle', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'bpack', 'plan', 'kit', 'teach', 't1', 't2', 't3', 't4', 't5', 't6', 'tbundle', 's1', 's2', 's3', 's4', 'g1sharh', 'g1ws', 'g1bank', 'g1rev', 'g1pack', 'g2sharh', 'g2ws', 'g2bank', 'g2rev', 'g2pack', 'g3sharh', 'g3ws', 'g3bank', 'g3rev', 'g3pack', 'g5sharh', 'g5ws', 'g5bank', 'g5rev', 'g5pack', 'arg1sharh', 'arg1ws', 'arg1bank', 'arg1rev', 'arg1pack', 'arg3sharh', 'arg3ws', 'arg3bank', 'arg3rev', 'arg3pack', 'arg5sharh', 'arg5ws', 'arg5bank', 'arg5rev', 'arg5pack', 'scg3sharh', 'scg3ws', 'scg3bank', 'scg3rev', 'scg3pack', 'scg5sharh', 'scg5ws', 'scg5bank', 'scg5rev', 'scg5pack', 'ikg1sharh', 'ikg1ws', 'ikg1bank', 'ikg1rev', 'ikg1pack', 'eng1sharh', 'eng1ws', 'eng1bank', 'eng1rev', 'eng1pack', 'eng3sharh', 'eng3ws', 'eng3bank', 'eng3rev', 'eng3pack', 'eng5sharh', 'eng5ws', 'eng5bank', 'eng5rev', 'eng5pack'], off: 5 } };
    var promo = document.getElementById('f-promo').value.trim();
    var promoMsg = document.getElementById('promo-msg');
    var finalPrice = PRICES[select.value];
    var applied = '';
    if (promo && !PROMO_ENABLED) {
      promoMsg.textContent = 'الكود مش مفعّل حاليًا. اتسجل الطلب بالسعر العادي.';
    } else if (promo) {
      var p = PROMOS[promo];
      if (p && p.products.indexOf(select.value) !== -1) {
        finalPrice -= p.off; applied = promo;
        promoMsg.textContent = 'كود صحيح — السعر بعد الخصم: ' + finalPrice + ' جنيه بدل ' + PRICES[select.value] + (LIVE_MODE ? '.' : ' (وضع تجريبي).');
      } else {
        promoMsg.textContent = 'الكود ده مش صالح للمنتج ده. اتسجل الطلب بالسعر العادي' + (LIVE_MODE ? '.' : ' (وضع تجريبي).');
      }
    }
    var order = { product: select.value, name: name, phone: phone, promo: applied, price_after: finalPrice, at: new Date().toISOString(), mode: LIVE_MODE ? 'live' : 'test' };
    var style = '', theme = '';
    if (select.value === 'p7') {
      style = (document.getElementById('f-style') || {}).value || '';
      theme = ((document.getElementById('f-theme') || {}).value || '').trim();
      order.style = style; order.theme = theme;
    }

    if (!LIVE_MODE) {
      // TEST MODE: log locally only. Real submission activates after launch approval.
      var log = JSON.parse(localStorage.getItem('hammalha_test_orders') || '[]');
      log.push(order);
      localStorage.setItem('hammalha_test_orders', JSON.stringify(log));
      msg.textContent = 'تم تسجيل طلبك التجريبي بنجاح. بعد الإطلاق، هيوصلك تأكيد على واتساب.';
      form.reset();
      return;
    }

    // LIVE MODE (after owner approval): send the order to the Google Sheets order log.
    msg.textContent = 'جاري تسجيل طلبك...';
    fetch(ORDERS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' }, // simple request: avoids CORS preflight with Apps Script
      body: JSON.stringify({ name: name, phone: phone, product: select.value, promo: applied, price_after: finalPrice, style: style, theme: theme, source: 'site' })
    }).then(function () {
      // Apps Script replies with a redirect we can't read cross-origin; a resolved promise = delivered.
      msg.textContent = 'تم تسجيل طلبك بنجاح. هيوصلك تأكيد على واتساب قريب.';
      form.reset();
    }).catch(function () {
      msg.textContent = 'حصلت مشكلة في تسجيل الطلب. جرب تاني أو تواصل معنا على واتساب.';
    });
  });
})();
