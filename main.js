// حمّلها store — order form (TEST MODE): no real orders, no payments.
(function () {
  var params = new URLSearchParams(location.search);
  var form = document.getElementById('order-form');
  var select = document.getElementById('f-product');
  var msg = document.getElementById('form-msg');

  document.querySelectorAll('[data-product]').forEach(function (a) {
    a.addEventListener('click', function () { select.value = a.dataset.product; });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('f-name').value.trim();
    var phone = document.getElementById('f-phone').value.trim();
    if (!name || !phone) { msg.textContent = 'من فضلك املأ الاسم ورقم الواتساب.'; return; }
    // TEST MODE: log locally only. Real submission (Google Sheets) activates after launch approval.
    // TEST-MODE promo codes (task 37): validate + show discounted price. Real redemption is manual until launch.
    var PRICES = { bundle: 89, p1: 39, p2: 29, p3: 29 };
    var PROMOS = { 'جربتها': { products: ['bundle'], off: 10 }, 'الافتتاح': { products: ['p1', 'p2', 'p3', 'bundle'], off: 5 } };
    var promo = document.getElementById('f-promo').value.trim();
    var promoMsg = document.getElementById('promo-msg');
    var finalPrice = PRICES[select.value];
    var applied = null;
    if (promo) {
      var p = PROMOS[promo];
      if (p && p.products.indexOf(select.value) !== -1) {
        finalPrice -= p.off; applied = promo;
        promoMsg.textContent = 'كود صحيح — السعر بعد الخصم: ' + finalPrice + ' جنيه بدل ' + PRICES[select.value] + ' (وضع تجريبي).';
      } else {
        promoMsg.textContent = 'الكود ده مش صالح للمنتج ده. اتسجل الطلب بالسعر العادي (وضع تجريبي).';
      }
    }
    var order = { product: select.value, name: name, phone: phone, promo: applied, price_after: finalPrice, at: new Date().toISOString(), mode: 'test' };
    var log = JSON.parse(localStorage.getItem('hammalha_test_orders') || '[]');
    log.push(order);
    localStorage.setItem('hammalha_test_orders', JSON.stringify(log));
    msg.textContent = 'تم تسجيل طلبك التجريبي بنجاح. بعد الإطلاق، هيوصلك تأكيد على واتساب.';
    form.reset();
  });
})();
