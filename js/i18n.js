/* =========================================================
   SE1 — переводы RU / EN
   Как это работает:
   - В HTML у элемента пишем data-i18n="ключ" — его текст заменится переводом.
   - Для атрибутов (например aria-label): data-i18n-attr="aria-label:ключ".
   - Выбранный язык сохраняется в localStorage, у <html> меняется lang.
   Чтобы добавить текст — добавь ключ в оба словаря (en и ru).
   ========================================================= */

(function () {
  var STORAGE_KEY = 'se1-lang';
  var DEFAULT_LANG = 'en';

  var dict = {
    en: {
      'a11y.skip': 'Skip to content',
      'a11y.mainNav': 'Main navigation',
      'a11y.openCart': 'Open bag',
      'a11y.menu': 'Menu',
      'ship.free': 'Free shipping unlocked',
      'ship.left': '{n} away from free shipping',
      'qv.sizeGuide': 'Size guide',
      'qv.add': 'Add to bag',
      'qv.size': 'Size',
      'qv.material': 'Fabric',
      'qv.color': 'Colour',
      'qv.sku': 'Article',
      'qv.close': 'Close quick view',
      'card.open': 'Quick view: {name}',
      'card.quickAddSize': 'Add {name}, size {size}, to bag',
      'card.quickAdd': 'Quick add',
      'announce.ship': 'Free UK shipping over £150',
      'announce.drop': 'Drop 01 out now',
      'header.bag': 'Bag ({n})',
      'a11y.home': 'SE1 — back to top',
      'a11y.footerNav': 'Footer navigation',

      'nav.collection': 'Collection',
      'nav.lookbook': 'Lookbook',
      'nav.about': 'About',
      'nav.sizes': 'Sizes',

      'intro.hint': 'Scroll to unzip',
      'intro.skip': 'Skip intro',

      'hero.left1': 'Not for',
      'hero.left2': 'everyone',
      'hero.right1': 'Made for',
      'hero.right2': 'grey days',
      'hero.text': 'We don’t dress for the sun. Heavyweight cotton, raw denim and wool, cut oversized for a city that never dries out. Designed in Southwark. Worn after dark.',

      'featured.note': 'The rain doesn’t stop us. It sets the pace.',
      'featured.t1': 'When London',
      'featured.t2': 'goes grey,',
      'featured.t3': 'we go out',
      'featured.t4': 'Built for',
      'featured.t5': 'the drizzle',
      'featured.addLabel': 'Add to bag',

      'catalog.tagline': 'No sun required',
      'catalog.word': 'Inventory',
      'catalog.filterLabel': 'Filter by category',
      'catalog.count': '{n} items',
      'filter.all': 'All',
      'filter.zip': 'Zip hoodies',
      'filter.hoodie': 'Hoodies',
      'filter.jeans': 'Jeans',
      'filter.top': 'Outerwear & accessories',

      'card.size': 'Size',
      'card.sizeGuide': 'Size guide',
      'card.add': 'Add {name} to bag',
      'card.selectSize': 'Select a size',
      'card.oneSize': 'One size',

      'lookbook.title': 'Southwark after dark',
      'lookbook.sub': 'Streets of SE1',
      'lookbook.hint': 'Keep scrolling →',
      'lookbook.hintMobile': 'Swipe →',
      'lookbook.region': 'Lookbook frames',
      'look.label': 'Frame',
      'lookbook.lead': 'Night-time Southwark through CCTV',

      'type.zip': 'Zip hoodie',
      'type.hoodie': 'Hoodie',
      'type.jeans': 'Jeans',
      'type.top': 'Outerwear',
      'type.umbrella': 'Umbrella',

      'about.title': 'Born in the drizzle',
      'about.facts': 'Facts',
      'about.rain': '≈ 150 rainy days a year',
      'about.p1': 'SE1 started under a railway arch in Southwark, somewhere between Borough Market and the river. The arch drips all year round. A train rolls overhead every four minutes. You learn to dress for it.',
      'about.p2': 'London doesn’t do sunshine on schedule. It does drizzle, low cloud and wet tarmac reflecting street lamps at five in the afternoon in November. So we stopped waiting for better weather and started designing for this one.',
      'about.p3': 'We took what this city has worn for a century — the trench, the overcoat, the black umbrella — and cut it the way London’s streets and estates wear clothes now: heavy, oversized, hood up, collar high. Savile Row heritage, street cut.',
      'about.p4': 'Every piece is built to look better on a grey day than on a bright one. Dense cotton that holds its shape in the wind. Denim that darkens in the rain. Colours borrowed from concrete, river and sky. Made for grey days — which, around here, is most of them.',

      'sizes.title': 'Size guide',
      'sizes.close': 'Close size guide',
      'sizes.category': 'Category',
      'sizes.tops': 'Tops',
      'sizes.jeans': 'Jeans',
      'sizes.size': 'Size',
      'sizes.chest': 'Chest',
      'sizes.length': 'Length',
      'sizes.sleeve': 'Sleeve',
      'sizes.waist': 'Waist',
      'sizes.caption': 'Measurements in centimetres',
      'sizes.note': 'Garment measurements in cm. Oversized fit — size down for a closer fit.',

      'cart.title': 'Bag',
      'cart.close': 'Close bag',
      'cart.emptyLabel': 'Your bag is empty',
      'cart.empty': 'Empty — like Borough Market at 4 am.',
      'cart.emptyCta': 'Back to collection',
      'cart.total': 'Total',
      'cart.note': 'Demo store — no real payment',
      'cart.checkout': 'Checkout',
      'cart.size': 'Size',
      'cart.dec': 'Decrease quantity of {name}',
      'cart.inc': 'Increase quantity of {name}',
      'cart.qty': 'Quantity',
      'cart.remove': 'Remove',
      'cart.removeAria': 'Remove {name}, size {size}',

      'toast.added': 'Added to bag: {name} · {size}',
      'toast.view': 'View bag',

      'checkout.back': 'Back to bag',
      'checkout.title': 'Checkout',
      'checkout.name': 'Full name',
      'checkout.email': 'Email',
      'checkout.address': 'Delivery address',
      'checkout.submit': 'Place order',
      'checkout.demo': 'Demo — no real payment',
      'err.name': 'Please enter your name.',
      'err.email': 'Please enter a valid email, e.g. name@mail.com.',
      'err.address': 'Please enter a full delivery address.',

      'success.label': 'Order confirmed',
      'success.title': 'Order placed (demo)',
      'success.text': 'Thank you. Nothing will actually be shipped — this is a portfolio demo. But the umbrella was a good call.',
      'success.order': 'Order № {n}',
      'success.continue': 'Continue shopping',

      'footer.slogan': 'Made for grey days',
      'footer.hNews': 'Drop list',
      'footer.hNav': 'Index',
      'footer.hSocial': 'Social',
      'footer.hLang': 'Language',
      'footer.concept': '[ Portfolio concept · not a real brand ]',
      'news.text': 'New drops land when the weather turns. Leave your email and hear it first.',
      'news.label': 'Email address',
      'news.submit': 'Subscribe',
      'news.ok': 'Done — you’re on the list. We’ll write when it rains.',
      'news.err': 'Please enter a valid email.'
    },

    ru: {
      'a11y.skip': 'Перейти к содержимому',
      'a11y.mainNav': 'Основная навигация',
      'a11y.openCart': 'Открыть корзину',
      'a11y.menu': 'Меню',
      'ship.free': 'Доставка бесплатная',
      'ship.left': 'До бесплатной доставки осталось {n}',
      'qv.sizeGuide': 'Размерная сетка',
      'qv.add': 'В корзину',
      'qv.size': 'Размер',
      'qv.material': 'Ткань',
      'qv.color': 'Цвет',
      'qv.sku': 'Артикул',
      'qv.close': 'Закрыть быстрый просмотр',
      'card.open': 'Быстрый просмотр: {name}',
      'card.quickAddSize': 'Добавить {name}, размер {size}, в корзину',
      'card.quickAdd': 'Быстро добавить',
      'announce.ship': 'Бесплатная доставка от 15 000 ₽',
      'announce.drop': 'Drop 01 уже в продаже',
      'header.bag': 'Корзина ({n})',
      'a11y.home': 'SE1 — наверх',
      'a11y.footerNav': 'Навигация в подвале сайта',

      'nav.collection': 'Коллекция',
      'nav.lookbook': 'Лукбук',
      'nav.about': 'О бренде',
      'nav.sizes': 'Размеры',

      'intro.hint': 'Листайте, чтобы расстегнуть',
      'intro.skip': 'Пропустить',

      'hero.left1': 'Не для',
      'hero.left2': 'всех',
      'hero.right1': 'Сделано для',
      'hero.right2': 'серых дней',
      'hero.text': 'Мы не одеваемся под солнце. Плотный хлопок, сырой деним и шерсть свободного кроя — для города, где ничего толком не успевает высохнуть. Придумано в Саутварке. Носится после заката.',

      'featured.note': 'Дождь нас не останавливает. Он задаёт темп.',
      'featured.t1': 'Когда Лондон',
      'featured.t2': 'сереет,',
      'featured.t3': 'мы выходим',
      'featured.t4': 'Сшит',
      'featured.t5': 'для мороси',
      'featured.addLabel': 'В корзину',

      'catalog.tagline': 'Солнце не требуется',
      'catalog.word': 'Каталог',
      'catalog.filterLabel': 'Фильтр по категориям',
      'catalog.count': 'Вещей: {n}',
      'filter.all': 'Все',
      'filter.zip': 'Зипки',
      'filter.hoodie': 'Худи',
      'filter.jeans': 'Джинсы',
      'filter.top': 'Верх и аксессуары',

      'card.size': 'Размер',
      'card.sizeGuide': 'Размерная сетка',
      'card.add': 'Добавить {name} в корзину',
      'card.selectSize': 'Выберите размер',
      'card.oneSize': 'Один размер',

      'lookbook.title': 'Ночной Саутварк',
      'lookbook.sub': 'Улицы SE1',
      'lookbook.hint': 'Листайте дальше →',
      'lookbook.hintMobile': 'Листайте вбок →',
      'lookbook.region': 'Кадры лукбука',
      'look.label': 'Кадр',
      'lookbook.lead': 'Ночной Southwark глазами камер наблюдения',

      'type.zip': 'Зипка',
      'type.hoodie': 'Худи',
      'type.jeans': 'Джинсы',
      'type.top': 'Верхняя одежда',
      'type.umbrella': 'Зонт',

      'about.title': 'Рождён под дождём',
      'about.facts': 'Факты',
      'about.rain': '≈ 150 дождливых дней в году',
      'about.p1': 'SE1 появился под железнодорожной аркой в Саутварке — где-то между Боро-маркетом и Темзой. С арки капает круглый год, а над головой каждые четыре минуты грохочет поезд. Здесь быстро понимаешь, как надо одеваться.',
      'about.p2': 'Солнце в Лондоне по расписанию не выдают. Зато есть морось, низкие облака и мокрый асфальт, в котором уже в пять вечера отражаются фонари. Мы перестали ждать хорошей погоды и начали шить для той, что есть.',
      'about.p3': 'Мы взяли то, что город носит уже сто лет, — тренч, пальто, чёрный зонт — и перекроили так, как сегодня одеваются лондонские улицы и спальные районы: тяжело, свободно, капюшон на голове, воротник поднят. Школа Сэвил-Роу в уличном крое.',
      'about.p4': 'Каждую вещь мы делаем так, чтобы в пасмурный день она смотрелась лучше, чем в солнечный. Плотный хлопок держит форму на ветру. Деним темнеет под дождём. Цвета взяты у бетона, реки и неба. Сделано для серых дней — а здесь почти все дни такие.',

      'sizes.title': 'Размерная сетка',
      'sizes.close': 'Закрыть размерную сетку',
      'sizes.category': 'Категория',
      'sizes.tops': 'Верх',
      'sizes.jeans': 'Джинсы',
      'sizes.size': 'Размер',
      'sizes.chest': 'Грудь',
      'sizes.length': 'Длина',
      'sizes.sleeve': 'Рукав',
      'sizes.waist': 'Талия',
      'sizes.caption': 'Все замеры в сантиметрах',
      'sizes.note': 'Замеры готового изделия в сантиметрах. Крой свободный — если хотите посадку плотнее, берите на размер меньше.',

      'cart.title': 'Корзина',
      'cart.close': 'Закрыть корзину',
      'cart.emptyLabel': 'Корзина пуста',
      'cart.empty': 'Пусто — как на Боро-маркете в четыре утра.',
      'cart.emptyCta': 'Вернуться к коллекции',
      'cart.total': 'Итого',
      'cart.note': 'Демо-магазин — без реальной оплаты',
      'cart.checkout': 'Оформить заказ',
      'cart.size': 'Размер',
      'cart.dec': 'Уменьшить количество: {name}',
      'cart.inc': 'Увеличить количество: {name}',
      'cart.qty': 'Количество',
      'cart.remove': 'Удалить',
      'cart.removeAria': 'Удалить {name}, размер {size}',

      'toast.added': 'Добавлено в корзину: {name} · {size}',
      'toast.view': 'Открыть корзину',

      'checkout.back': 'Назад в корзину',
      'checkout.title': 'Оформление',
      'checkout.name': 'Имя и фамилия',
      'checkout.email': 'Электронная почта',
      'checkout.address': 'Адрес доставки',
      'checkout.submit': 'Оформить заказ',
      'checkout.demo': 'Демо — без реальной оплаты',
      'err.name': 'Укажите имя.',
      'err.email': 'Проверьте почту — например, name@mail.com.',
      'err.address': 'Укажите полный адрес доставки.',

      'success.label': 'Заказ подтверждён',
      'success.title': 'Заказ оформлен (демо)',
      'success.text': 'Спасибо! На самом деле ничего не приедет — это демо для портфолио. Но зонт вы выбрали правильно.',
      'success.order': 'Заказ № {n}',
      'success.continue': 'Продолжить покупки',

      'footer.slogan': 'Сделано для серых дней',
      'footer.hNews': 'Рассылка',
      'footer.hNav': 'Навигация',
      'footer.hSocial': 'Соцсети',
      'footer.hLang': 'Язык',
      'footer.concept': '[ Концепт для портфолио · бренд вымышленный ]',
      'news.text': 'Новые дропы выходят, когда портится погода. Оставьте почту — узнаете первыми.',
      'news.label': 'Адрес электронной почты',
      'news.submit': 'Подписаться',
      'news.ok': 'Готово, вы в списке. Напишем, когда пойдёт дождь.',
      'news.err': 'Проверьте адрес почты.'
    }
  };

  // Безопасная работа с localStorage (в приватном режиме может быть недоступен)
  function readLang() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function saveLang(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ничего */ }
  }

  var saved = readLang();
  var current = dict[saved] ? saved : DEFAULT_LANG;
  var listeners = [];

  // Перевод по ключу. Если перевода нет — возвращаем английский или сам ключ.
  // Подстановки: t('card.add', { name: 'Fog Zip' }) → «Add Fog Zip to cart»
  function t(key, params) {
    var str = (dict[current] && dict[current][key]) || dict.en[key] || key;
    if (params) {
      Object.keys(params).forEach(function (k) {
        str = str.split('{' + k + '}').join(params[k]);
      });
    }
    return str;
  }

  // Проставить переводы во всех элементах с data-i18n внутри root
  function apply(root) {
    root = root || document;
    root.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    root.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      // формат: "aria-label:ключ; placeholder:ключ2"
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var parts = pair.split(':');
        if (parts.length === 2) el.setAttribute(parts[0].trim(), t(parts[1].trim()));
      });
    });
  }

  function setLang(lang) {
    if (!dict[lang]) return;
    current = lang;
    saveLang(lang);
    document.documentElement.lang = lang;
    apply(document);
    listeners.forEach(function (fn) { fn(lang); });
  }

  // Подписка на смену языка (пригодится для каталога и корзины)
  function onChange(fn) { listeners.push(fn); }

  window.SE1_I18N = {
    t: t,
    apply: apply,
    setLang: setLang,
    onChange: onChange,
    get lang() { return current; }
  };
})();
