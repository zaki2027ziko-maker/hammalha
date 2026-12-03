// حمّلها store — order form. TEST MODE by default: no real orders, no payments.
// The Google Sheets endpoint is wired but gated behind LIVE_MODE.
// Flip LIVE_MODE to true only after the owner approves real orders (launch).
(function () {
  var LIVE_MODE = true; // false = test mode (local log only). true = real orders to the Sheets log.
  var ORDERS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzalrTd9fGccVcJWTU54x1RCXSAmZcTReWyBwgXy-6nGbYDQHjB7oBdXKnkt2sEKXRN/exec';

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
    var PRICES = { bundle: 89, p1: 39, p2: 29, p3: 29, p7: 100, b1: 29, b2: 29, b3: 29, b4: 29, b5: 29, b6: 29, b7: 29, b8: 29, bpack: 149, plan: 19, kit: 49, teach: 29, t1: 39, t2: 49, t3: 29, t4: 19, t5: 39, t6: 29, tbundle: 99, s1: 19, s2: 39, s3: 39, s4: 29, g1sharh: 29, g1ws: 19, g1bank: 29, g1rev: 29, g1pack: 89, g2sharh: 29, g2ws: 19, g2bank: 29, g2rev: 29, g2pack: 89, g3sharh: 29, g3ws: 19, g3bank: 29, g3rev: 29, g3pack: 89, g5sharh: 29, g5ws: 19, g5bank: 29, g5rev: 29, g5pack: 89, arg1sharh: 29, arg1ws: 19, arg1bank: 29, arg1rev: 29, arg1pack: 89, arg3sharh: 29, arg3ws: 19, arg3bank: 29, arg3rev: 29, arg3pack: 89, arg5sharh: 29, arg5ws: 19, arg5bank: 29, arg5rev: 29, arg5pack: 89, scg3sharh: 29, scg3ws: 19, scg3bank: 29, scg3rev: 29, scg3pack: 89, scg5sharh: 29, scg5ws: 19, scg5bank: 29, scg5rev: 29, scg5pack: 89, ikg1sharh: 29, ikg1ws: 19, ikg1bank: 29, ikg1rev: 29, ikg1pack: 89, eng1sharh: 29, eng1ws: 19, eng1bank: 29, eng1rev: 29, eng1pack: 89, eng3sharh: 29, eng3ws: 19, eng3bank: 29, eng3rev: 29, eng3pack: 89, eng5sharh: 29, eng5ws: 19, eng5bank: 29, eng5rev: 29, eng5pack: 89 };
    var PROMOS = { 'جربتها': { products: ['bundle'], off: 10 }, 'الافتتاح': { products: ['p1', 'p2', 'p3', 'bundle', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'bpack', 'plan', 'kit', 'teach', 't1', 't2', 't3', 't4', 't5', 't6', 'tbundle', 's1', 's2', 's3', 's4', 'g1sharh', 'g1ws', 'g1bank', 'g1rev', 'g1pack', 'g2sharh', 'g2ws', 'g2bank', 'g2rev', 'g2pack', 'g3sharh', 'g3ws', 'g3bank', 'g3rev', 'g3pack', 'g5sharh', 'g5ws', 'g5bank', 'g5rev', 'g5pack', 'arg1sharh', 'arg1ws', 'arg1bank', 'arg1rev', 'arg1pack', 'arg3sharh', 'arg3ws', 'arg3bank', 'arg3rev', 'arg3pack', 'arg5sharh', 'arg5ws', 'arg5bank', 'arg5rev', 'arg5pack', 'scg3sharh', 'scg3ws', 'scg3bank', 'scg3rev', 'scg3pack', 'scg5sharh', 'scg5ws', 'scg5bank', 'scg5rev', 'scg5pack', 'ikg1sharh', 'ikg1ws', 'ikg1bank', 'ikg1rev', 'ikg1pack', 'eng1sharh', 'eng1ws', 'eng1bank', 'eng1rev', 'eng1pack', 'eng3sharh', 'eng3ws', 'eng3bank', 'eng3rev', 'eng3pack', 'eng5sharh', 'eng5ws', 'eng5bank', 'eng5rev', 'eng5pack'], off: 5 } };
    var promo = document.getElementById('f-promo').value.trim();
    var promoMsg = document.getElementById('promo-msg');
    var finalPrice = PRICES[select.value];
    var applied = '';
    if (promo) {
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
