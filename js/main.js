/* ============================================================
   yatt — main.js
   Меню, липкая шапка, лайтбокс, формы → WhatsApp, промо-бар.
   Без зависимостей.
   ============================================================ */
(function () {
  'use strict';

  /* Класс .js на <html> — чтобы CSS знал, что скрипты работают
     (без него блоки .reveal не прячутся и контент виден всегда). */
  document.documentElement.classList.add('js');

  /* ----------------------------------------------------------
     КОНТАКТЫ. Замените на свои:
       WA — WhatsApp-номер в формате 7XXXXXXXXXX (без + и пробелов)
       Формы будут открывать чат wa.me с уже заполненным сообщением.
     Те же номера стоят в index.html (href="https://wa.me/...").
     ---------------------------------------------------------- */
  var WA = '70000000000';

  function waHref(text) {
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
  }

  /* Ширина, ниже которой шапка превращается в бургер-меню.
     Должна совпадать с @media (max-width:1180px) в css/style.css. */
  var MOBILE_NAV = 1180;
  function isMobileNav() { return window.innerWidth <= MOBILE_NAV; }

  /* ----------------------------------------------------------
     1. Мобильное меню (бургер)
     ---------------------------------------------------------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function closeMenu() {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.querySelector('use').setAttribute('href', '#i-menu');
  }

  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
    burger.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  });

  // Закрытие при клике вне меню и по Escape
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !nav.contains(e.target) && !burger.contains(e.target)) {
      closeMenu();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeMenu(); closeLightbox(); }
  });

  // Плавный переход по якорю + закрытие меню
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') closeMenu();
  });

  /* ----------------------------------------------------------
     2. Липкая шапка + подсветка активного раздела
     ---------------------------------------------------------- */
  var header = document.getElementById('header');
  var sections = Array.prototype.slice.call(document.querySelectorAll('main [id]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__item > a'));

  function onScroll() {
    header.classList.toggle('is-stuck', window.scrollY > 40);

    var current = '';
    var y = window.scrollY + 160;
    sections.forEach(function (sec) {
      if (sec.offsetTop <= y) current = sec.id;
    });
    navLinks.forEach(function (a) {
      var href = a.getAttribute('href') || '';
      a.parentElement.classList.toggle('is-active', href === '#' + current);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ----------------------------------------------------------
     3. Лайтбокс галереи (показывает реальное фото)
     ---------------------------------------------------------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');

  document.querySelectorAll('.gallery__item').forEach(function (item) {
    item.addEventListener('click', function () {
      var img = item.querySelector('img');
      if (!img) return;
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt;
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });

  lightbox.querySelector('[data-lb-close]').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  /* ----------------------------------------------------------
     4. Форма заявки → открытый чат WhatsApp с текстом
     ---------------------------------------------------------- */
  var form = document.getElementById('leadForm');
  if (form) {
    var msg = document.getElementById('formMsg');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;

      form.querySelectorAll('[required]').forEach(function (field) {
        var ok = field.type === 'checkbox'
          ? field.checked
          : field.value.trim().length > 1;
        field.classList.toggle('is-error', !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        msg.textContent = 'Заполните обязательные поля — и откроем чат.';
        msg.className = 'form__msg err';
        return;
      }

      var data = new FormData(form);
      var text = 'Здравствуйте! Заявка с сайта клуба yatt\n' +
                 'Имя: ' + data.get('name') + '\n' +
                 'Телефон: ' + data.get('phone') + '\n' +
                 'Хочу закрепить скидку 50% на первую аренду.';

      window.open(waHref(text), '_blank', 'noopener');

      msg.textContent = 'Открыли чат WhatsApp — просто отправьте сообщение. Скидка закреплена!';
      msg.className = 'form__msg ok';
      form.reset();
    });

    form.addEventListener('input', function (e) {
      if (e.target.classList) e.target.classList.remove('is-error');
    });
  }

  /* ----------------------------------------------------------
     5. Липкий промо-бар: закрытие
     ---------------------------------------------------------- */
  var promobar = document.getElementById('promobar');
  var promobarClose = document.getElementById('promobarClose');
  if (promobar && promobarClose) {
    promobarClose.addEventListener('click', function () {
      promobar.classList.add('is-hidden');
      document.body.style.paddingBottom = '0';
    });
  }

  /* ----------------------------------------------------------
     6. Плавное появление блоков при прокрутке
     ---------------------------------------------------------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Убираем лишний отступ снизу, если страница короче экрана */
  onScroll();
})();
