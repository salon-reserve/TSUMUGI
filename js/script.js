'use strict';

/* ==========================================================
   TSUMUGI
   script.js

   主な機能
   1. ローディング画面
   2. スマートフォンメニュー
   3. ヘッダーのスクロール変化
   4. ヒーロースライダー
   5. スクロール時のフェード表示
   6. FAQアコーディオン
   7. ページ内リンクのスムーススクロール
   8. 人気振袖の商品表示
========================================================== */


/* ==========================================================
   共通設定
========================================================== */

const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;


/* ==========================================================
   1. ローディング画面
========================================================== */

const hideLoading = () => {
  const loading = document.getElementById('loading');

  if (!loading) {
    return;
  }

  loading.classList.add('is-hidden');

  const removeLoading = () => {
    loading.style.display = 'none';
  };

  if (prefersReducedMotion) {
    removeLoading();
    return;
  }

  window.setTimeout(removeLoading, 900);
};


/*
  画像などを含めてページ全体の読み込みが完了したら
  ローディング画面を非表示にします。
*/
window.addEventListener('load', () => {
  window.setTimeout(hideLoading, prefersReducedMotion ? 0 : 900);
});


/*
  画像が読み込めないなどの理由でloadイベントが遅れた場合でも、
  5秒後には必ずローディング画面を消します。
*/
window.setTimeout(hideLoading, 5000);


/* ==========================================================
   2. スマートフォンメニュー
========================================================== */

const menuButton = document.getElementById('menuButton');
const mobileMenu = document.getElementById('mobileMenu');

const openMobileMenu = () => {
  if (!menuButton || !mobileMenu) {
    return;
  }

  menuButton.classList.add('is-open');
  mobileMenu.classList.add('is-open');
  menuButton.setAttribute('aria-expanded', 'true');
  menuButton.setAttribute('aria-label', 'メニューを閉じる');

  document.body.classList.add('is-menu-open');
};

const closeMobileMenu = () => {
  if (!menuButton || !mobileMenu) {
    return;
  }

  menuButton.classList.remove('is-open');
  mobileMenu.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'メニューを開く');

  document.body.classList.remove('is-menu-open');
};

const toggleMobileMenu = () => {
  if (!menuButton) {
    return;
  }

  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';

  if (isOpen) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
};

if (menuButton && mobileMenu) {
  menuButton.addEventListener('click', toggleMobileMenu);

  const mobileMenuLinks = mobileMenu.querySelectorAll('a');

  mobileMenuLinks.forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMobileMenu();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024) {
      closeMobileMenu();
    }
  });
}


/* ==========================================================
   3. ヘッダーのスクロール変化
========================================================== */

const header = document.getElementById('header');

const updateHeader = () => {
  if (!header) {
    return;
  }

  if (window.scrollY > 30) {
    header.classList.add('is-scrolled');
  } else {
    header.classList.remove('is-scrolled');
  }
};

updateHeader();

window.addEventListener(
  'scroll',
  updateHeader,
  {
    passive: true
  }
);


/* ==========================================================
   4. ヒーロースライダー
========================================================== */

const heroSlider = document.getElementById('heroSlider');
const heroPrev = document.getElementById('heroPrev');
const heroNext = document.getElementById('heroNext');
const heroDots = document.querySelectorAll('.hero__dot');

let heroSlides = [];
let currentSlideIndex = 0;
let heroTimer = null;
let touchStartX = 0;
let touchEndX = 0;

const heroInterval = 5500;

if (heroSlider) {
  heroSlides = Array.from(
    heroSlider.querySelectorAll('.hero__slide')
  );
}

const updateHeroSlide = (nextIndex) => {
  if (heroSlides.length === 0) {
    return;
  }

  let newIndex = nextIndex;

  if (newIndex < 0) {
    newIndex = heroSlides.length - 1;
  }

  if (newIndex >= heroSlides.length) {
    newIndex = 0;
  }

  heroSlides.forEach((slide, index) => {
    const isActive = index === newIndex;

    slide.classList.toggle('is-active', isActive);
    slide.setAttribute('aria-hidden', String(!isActive));
  });

  heroDots.forEach((dot, index) => {
    const isActive = index === newIndex;

    dot.classList.toggle('is-active', isActive);
    dot.setAttribute('aria-current', isActive ? 'true' : 'false');
  });

  currentSlideIndex = newIndex;
};

const showNextHeroSlide = () => {
  updateHeroSlide(currentSlideIndex + 1);
};

const showPreviousHeroSlide = () => {
  updateHeroSlide(currentSlideIndex - 1);
};

const stopHeroAutoPlay = () => {
  if (heroTimer !== null) {
    window.clearInterval(heroTimer);
    heroTimer = null;
  }
};

const startHeroAutoPlay = () => {
  stopHeroAutoPlay();

  if (
    heroSlides.length <= 1 ||
    prefersReducedMotion
  ) {
    return;
  }

  heroTimer = window.setInterval(
    showNextHeroSlide,
    heroInterval
  );
};

const restartHeroAutoPlay = () => {
  stopHeroAutoPlay();
  startHeroAutoPlay();
};

if (heroSlides.length > 0) {
  updateHeroSlide(0);

  if (heroPrev) {
    heroPrev.addEventListener('click', () => {
      showPreviousHeroSlide();
      restartHeroAutoPlay();
    });
  }

  if (heroNext) {
    heroNext.addEventListener('click', () => {
      showNextHeroSlide();
      restartHeroAutoPlay();
    });
  }

  heroDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const slideIndex = Number(dot.dataset.slide);

      if (Number.isNaN(slideIndex)) {
        return;
      }

      updateHeroSlide(slideIndex);
      restartHeroAutoPlay();
    });
  });

  heroSlider.addEventListener('mouseenter', stopHeroAutoPlay);
  heroSlider.addEventListener('mouseleave', startHeroAutoPlay);

  heroSlider.addEventListener(
    'touchstart',
    (event) => {
      touchStartX = event.changedTouches[0].clientX;
    },
    {
      passive: true
    }
  );

  heroSlider.addEventListener(
    'touchend',
    (event) => {
      touchEndX = event.changedTouches[0].clientX;

      const swipeDistance = touchEndX - touchStartX;
      const swipeThreshold = 50;

      if (Math.abs(swipeDistance) < swipeThreshold) {
        return;
      }

      if (swipeDistance < 0) {
        showNextHeroSlide();
      } else {
        showPreviousHeroSlide();
      }

      restartHeroAutoPlay();
    },
    {
      passive: true
    }
  );

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopHeroAutoPlay();
    } else {
      startHeroAutoPlay();
    }
  });

  startHeroAutoPlay();
}


/* ==========================================================
   5. スクロール時のフェード表示
========================================================== */

const fadeElements = document.querySelectorAll('.fade-up');

if (fadeElements.length > 0) {
  if (
    prefersReducedMotion ||
    !('IntersectionObserver' in window)
  ) {
    fadeElements.forEach((element) => {
      element.classList.add('is-visible');
    });
  } else {
    const fadeObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.12
      }
    );

    fadeElements.forEach((element) => {
      fadeObserver.observe(element);
    });
  }
}


/* ==========================================================
   6. FAQアコーディオン
========================================================== */

const faqItems = document.querySelectorAll('.faq__item');

const closeFaqItem = (item) => {
  const question = item.querySelector('.faq__question');
  const answer = item.querySelector('.faq__answer');

  if (!question || !answer) {
    return;
  }

  item.classList.remove('is-open');
  question.setAttribute('aria-expanded', 'false');
  answer.style.maxHeight = '0px';
};

const openFaqItem = (item) => {
  const question = item.querySelector('.faq__question');
  const answer = item.querySelector('.faq__answer');

  if (!question || !answer) {
    return;
  }

  item.classList.add('is-open');
  question.setAttribute('aria-expanded', 'true');
  answer.style.maxHeight = `${answer.scrollHeight}px`;
};

faqItems.forEach((item) => {
  const question = item.querySelector('.faq__question');

  if (!question) {
    return;
  }

  question.addEventListener('click', () => {
    const isOpen = item.classList.contains('is-open');

    /*
      同時に複数開きたい場合は、
      下のfaqItems.forEach部分を削除してください。
    */
    faqItems.forEach((otherItem) => {
      if (otherItem !== item) {
        closeFaqItem(otherItem);
      }
    });

    if (isOpen) {
      closeFaqItem(item);
    } else {
      openFaqItem(item);
    }
  });
});


window.addEventListener('resize', () => {
  const openedFaqAnswers = document.querySelectorAll(
    '.faq__item.is-open .faq__answer'
  );

  openedFaqAnswers.forEach((answer) => {
    answer.style.maxHeight = `${answer.scrollHeight}px`;
  });
});


/* ==========================================================
   7. ページ内リンクのスムーススクロール
========================================================== */

const internalAnchorLinks = document.querySelectorAll(
  'a[href^="#"]:not([href="#"])'
);

internalAnchorLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const href = link.getAttribute('href');

    if (!href) {
      return;
    }

    const target = document.querySelector(href);

    if (!target) {
      return;
    }

    event.preventDefault();

    const headerHeight = header
      ? header.offsetHeight
      : 0;

    const targetPosition =
      target.getBoundingClientRect().top +
      window.scrollY -
      headerHeight;

    window.scrollTo({
      top: targetPosition,
      behavior: prefersReducedMotion
        ? 'auto'
        : 'smooth'
    });
  });
});

/* ==========================================================
   8. 人気振袖の商品表示
========================================================== */

const popularProductGrid = document.getElementById(
  'popularProductGrid'
);
// 明るさを調整する振袖
const brightImageIds = new Set([
  "2242", "2240", "2236", "2232",
  "2228", "2227", "2225", "2222",
  "2221", "2219", "2216", "2213",
  "2211", "2210", "2208", "2207",
  "2206", "2205", "2204", "2200",
  "2193", "2187", "2168", "2185",
  "2126", "2114", "2123", "2109",
  "2019", "2016", "2012", "2010",
  "2001", "1985", "1932", "1997",
  "1929", "1849", "1830", "1781",
  "1122"
]);

// 余白が多い振袖
const zoomImageIds = new Set([
  "2277", "2116", "2114",
  "2109", "2016", "2013"
]);

const createProductCard = (product) => {

  const article = document.createElement('article');

  article.className =
    'product-card fade-up';


  const productId = encodeURIComponent(
    product.id ?? ''
  );


  const productName =
    product.name ?? '振袖';

const id = String(product.id);

const image =
  imageMap[id]?.[0] ||
  `images/furisode/${id}.JPG`;


  const color =
    product.color ?? '';


  const taste =
    product.taste ?? '';


  const price =
    Number(product.price)
      ? Number(product.price)
          .toLocaleString('ja-JP') + '円'
      : '価格はお問い合わせください';


  article.innerHTML = `
    <a
      class="product-card__link"
      href="detail.html?id=${productId}"
    >

      <div class="product-card__image">

        <img
          src="${image}"
          alt="${productName}"
          loading="lazy"
        >

      </div>


      <div class="product-card__content">

        <p class="product-card__number">
          ${
            product.id
              ? `No. ${product.id}`
              : ''
          }
        </p>


        <h3 class="product-card__title">
          ${productName}
        </h3>


        <div class="product-card__tags">

          ${
            color
              ? `<span>${color}</span>`
              : ''
          }

          ${
            taste
              ? `<span>${taste}</span>`
              : ''
          }

        </div>


        <p class="product-card__price">
          ${price}
        </p>


        <span class="product-card__more">
          詳細を見る
          <i aria-hidden="true">→</i>
        </span>

      </div>

    </a>
  `;


  return article;

};


const showProductMessage = (message) => {

  if (!popularProductGrid) {
    return;
  }


  popularProductGrid.innerHTML = `
    <p class="product-grid__message">
      ${message}
    </p>
  `;

};


const loadPopularProducts = async () => {

  if (!popularProductGrid) {
    return;
  }


  try {

    const response = await fetch(
      'products.json',
      {
        cache: 'no-store'
      }
    );


    if (!response.ok) {

      throw new Error(
        '商品データの取得に失敗しました。HTTP ' +
        response.status
      );

    }


    const data =
      await response.json();


    const products =
      Array.isArray(data)
        ? data
        : data.products;


    if (!Array.isArray(products)) {

      throw new Error(
        'products.jsonの形式が正しくありません。'
      );

    }


    const popularProducts =
      products
        .filter((product) => {

          return (
            product.popular === true ||
            product.recommended === true
          );

        })
        .slice(0, 6);


    const displayProducts =
      popularProducts.length > 0
        ? popularProducts
        : products.slice(0, 6);


    if (displayProducts.length === 0) {

      showProductMessage(
        '振袖商品は現在準備中です。'
      );

      return;

    }


    popularProductGrid.innerHTML = '';


    displayProducts.forEach(
      (product) => {

        const card =
          createProductCard(product);

        popularProductGrid.appendChild(
          card
        );

      }
    );


    const addedCards =
      popularProductGrid.querySelectorAll(
        '.fade-up'
      );


    if (
      prefersReducedMotion ||
      !('IntersectionObserver' in window)
    ) {

      addedCards.forEach(
        (card) => {

          card.classList.add(
            'is-visible'
          );

        }
      );

    } else {

      const productObserver =
        new IntersectionObserver(
          (entries, observer) => {

            entries.forEach(
              (entry) => {

                if (
                  !entry.isIntersecting
                ) {
                  return;
                }


                entry.target.classList.add(
                  'is-visible'
                );


                observer.unobserve(
                  entry.target
                );

              }
            );

          },
          {
            threshold: 0.1
          }
        );


      addedCards.forEach(
        (card) => {

          productObserver.observe(
            card
          );

        }
      );

    }

  } catch (error) {

    console.error(error);


    showProductMessage(
      '振袖商品を読み込めませんでした。'
    );

  }

};


loadPopularProducts();



/* ==========================================================
   9. 画像読み込みエラー対策
========================================================== */

const siteImages =
  document.querySelectorAll('img');


siteImages.forEach(
  (image) => {

    image.addEventListener(
      'error',

      () => {

        image.classList.add(
          'is-image-error'
        );

      }
    );

  }
);



/* ==========================================================
   10. 外部リンクの安全設定
========================================================== */

const blankLinks =
  document.querySelectorAll(
    'a[target="_blank"]'
  );


blankLinks.forEach(
  (link) => {

    const relValues =
      new Set(
        (
          link.getAttribute('rel') ??
          ''
        )
          .split(/\s+/)
          .filter(Boolean)
      );


    relValues.add(
      'noopener'
    );


    relValues.add(
      'noreferrer'
    );


    link.setAttribute(
      'rel',

      Array.from(
        relValues
      ).join(' ')
    );

  }
);



/* ==========================================================
   11. 振袖一覧ページ
========================================================== */

const furisodeProductGrid =
  document.getElementById(
    'furisodeProductGrid'
  );


const productCount =
  document.getElementById(
    'productCount'
  );



const filterButtons =
  document.querySelectorAll(
    '.filter-button:not(.filter-purpose-button)'
  );



/* ==========================================================
   ご利用目的の設定
========================================================== */

const purposeButtons =
  document.querySelectorAll(
    '.filter-purpose-button'
  );

// 初期表示は「成人式のみ」
let selectedPurpose = 'ceremony';


/* ==========================================================
   利用目的に合わせてPRICEボタンを変更
========================================================== */

const updatePriceFilterButtons = () => {

  const priceButtons = document.querySelectorAll(
    '.filter-button[data-filter-type="price"]'
  );

  const priceOptions =
    selectedPurpose === 'photo'
      ? [
          ['10万円未満', '10万円未満'],
          ['10万円〜13万円未満', '10〜13万円'],
          ['13万円〜16万円未満', '13〜16万円'],
          ['16万円以上', '16万円以上']
        ]
      : [
          ['20万円未満', '20万円未満'],
          ['20万円〜23万円未満', '20〜23万円'],
          ['23万円〜26万円未満', '23〜26万円'],
          ['26万円以上', '26万円以上']
        ];

  priceButtons.forEach((button, index) => {

    const option = priceOptions[index];

    if (!option) {
      return;
    }

    button.dataset.filterValue = option[0];
    button.textContent = option[1];

  });

};

// ページを開いたときの初期設定
updatePriceFilterButtons();



/* ==========================================================
   ご利用目的ボタンの切り替え
========================================================== */

purposeButtons.forEach((button) => {

  button.addEventListener('click', () => {

    // 選択された利用目的を保存
    selectedPurpose = button.dataset.purpose;

    // すべてのボタンの選択状態を解除
    purposeButtons.forEach((otherButton) => {

      otherButton.classList.remove('is-active');

      otherButton.setAttribute(
        'aria-pressed',
        'false'
      );

    });

    // 押されたボタンだけ選択状態にする
    button.classList.add('is-active');

    button.setAttribute(
      'aria-pressed',
      'true'
    );

   
// 利用目的を変更したらPRICEの選択を解除
activeFilters.price = [];

// PRICEボタンの選択色も解除
document.querySelectorAll(
  '.filter-button[data-filter-type="price"]'
).forEach((button) => {

  button.classList.remove('is-active');

});

// 利用目的に合わせてPRICEの金額を変更
updatePriceFilterButtons();

// 商品一覧を再表示
renderFurisodeProducts();

  });

});



const resetFilters =
  document.getElementById(
    'resetFilters'
  );


/*
  現在選択されている絞り込み条件
*/

const activeFilters = {

  color: [],

  price: [],

  personalColor: [],

  style: []

};


let allFurisodeProducts = [];


/* ==========================================================
   商品データの値を取得
========================================================== */

const getProductValue = (
  product,
  keys
) => {

  const keyAliases = {
    color: ['COLOR', 'カラー'],
    colors: ['COLOR', 'カラー'],
    style: ['STYLE', 'テイスト'],
    taste: ['STYLE', 'テイスト'],
    personalColor: ['PERSONAL COLOR', 'パーソナルカラー'],
    personal_color: ['PERSONAL COLOR', 'パーソナルカラー']
  };

  for (const key of keys) {

    const candidates = [
      key,
      ...(keyAliases[key] || [])
    ];

    for (const candidate of candidates) {

      if (
        product[candidate] !== undefined &&
        product[candidate] !== null
      ) {
        return product[candidate];
      }

    }

  }

  return '';

};


/* ==========================================================
   配列か文字列かを統一
========================================================== */

const normalizeValues =
  (value) => {

    if (!value) {
      return [];
    }


    if (
      Array.isArray(value)
    ) {

      return value
        .map(
          (item) =>
            String(item).trim()
        )
        .filter(Boolean);

    }


    return String(value)
      .split(',')
      .map(
        (item) =>
          item.trim()
      )
      .filter(Boolean);

  };

// 振袖画像の登録
const imageMap = {};

const imageFiles = `
348.JPG
353.JPG
422.JPG
631.JPG
633.JPG
636.JPG
942.JPG
1111.JPG
1122.JPG
1242.JPG
1607.JPG
1636.JPG
1698.jpg
1750.jpg
1767.jpg
1780.jpg
1781.JPG
1800.jpg
1811.JPG
1826.JPG
1830.JPG
1832.JPG
1845.JPG
1849.JPG
1867.jpg
1891.JPG
1929.JPG
1932.JPG
1942.JPG
1950.JPG
1956.JPG
1964.JPG
1985.JPG
1990.JPG
1991.JPG
1992.JPG
1994.JPG
1995.JPG
1996.JPG
1997.JPG
1998.JPG
1999.JPG
2000.JPG
2001.JPG
2002.JPG
2003.JPG
2004.JPG
2006.JPG
2007.JPG
2008.JPG
2009.JPG
2010.JPG
2011.JPG
2012.JPG
2013.JPG
2014.JPG
2015.JPG
2016.JPG
2018.JPG
2019.JPG
2020.JPG
2021.JPG
2022.JPG
2023.JPG
2024.JPG
2109 (1).JPG
2109 (2).JPG
2109 (3).JPG
2114 (1).JPG
2114 (2).JPG
2114 (3).JPG
2116 (1).JPG
2116 (2).JPG
2116 (3).JPG
2121 (1).JPG
2121 (2).JPG
2121 (3).JPG
2123 (1).JPG
2123 (2).JPG
2123 (3).JPG
2126 (1).JPG
2126 (2).JPG
2126 (3).JPG
2133 (1).JPG
2133 (2).JPG
2133 (3).JPG
2168 (1).JPG
2168 (2).JPG
2168 (3).JPG
2181 (1).JPG
2181 (2).JPG
2181 (3).JPG
2182 (1).JPG
2182 (2).JPG
2182 (3).JPG
2185 (1).JPG
2185 (2).JPG
2185 (3).JPG
2187 (1).JPG
2187 (2).JPG
2187 (3).JPG
2193 (1).JPG
2193 (2).JPG
2193 (3).JPG
2194 (1).JPG
2194 (2).JPG
2194 (3).JPG
2195 (1).JPG
2195 (2).JPG
2195 (3).JPG
2198 (1).JPG
2198 (2).JPG
2198 (3).JPG
2200 (1).JPG
2200 (2).JPG
2200 (3).JPG
2201 (1).JPG
2201 (2).JPG
2201 (3).JPG
2203 (1).JPG
2203 (2).JPG
2204 (1).JPG
2204 (2).JPG
2204 (3).JPG
2205 (1).JPG
2205 (2).JPG
2205 (3).JPG
2206 (1).JPG
2206 (2).JPG
2206(3).JPG
2207 (1).JPG
2207 (2).JPG
2208 (1).JPG
2208 (2).JPG
2208 (3).JPG
2210 (1).JPG
2210 (2).JPG
2210 (3).JPG
2211 (1).JPG
2211 (2).JPG
2211 (3).JPG
2213 (1).JPG
2213 (2).jpg
2213 (3).JPG
2215 (1).JPG
2215 (2).JPG
2215 (3).JPG
2216 (1).JPG
2216 (2).JPG
2216 (3).JPG
2219 (1).JPG
2219 (2).JPG
2219 (3).JPG
2221 (1).JPG
2221 (2).JPG
2221 (3).JPG
2222 (1).JPG
2222 (2).JPG
2222 (3).JPG
2225 (1).JPG
2225 (2).JPG
2225 (3).JPG
2227 (1).JPG
2227 (2).JPG
2227 (3).JPG
2228 (1).JPG
2228 (2).JPG
2228 (3).JPG
2232 (1).JPG
2232 (2).JPG
2232 (3).JPG
2236 (1).JPG
2236 (2).JPG
2236 (3).JPG
2240 (1).JPG
2240 (2).JPG
2240 (3).JPG
2241 (1).JPG
2241 (2).JPG
2241 (3).JPG
2242 (1).JPG
2242 (2).JPG
2242 (3).JPG
2243_01.jpg
2243_02.jpg
2245_01.jpg
2245_02.jpg
2245_03.jpg
2247_01.jpg
2247_02.jpg
2247_03.jpg
2255_01.jpg
2255_02.jpg
2255_03.jpg
2257_01.jpg
2257_02.jpg
2257_03.jpg
2257_04.jpg
2258_01.jpg
2258_02.jpg
2263_01.jpg
2263_02.jpg
2264_01.jpg
2264_02.jpg
2271_01.jpg
2271_02.jpg
2273_01.jpg
2273_02.jpg
2273_03.jpg
2277_01.jpg
2277_02.jpg
2295_04.jpg
2295_02.jpg
2297_01.jpg
2297_02.jpg
`
  .trim()
  .split('\n');

imageFiles.forEach((file) => {
  const match = file.match(/^(\d+)/);

  if (!match) return;

  const id = match[1];

  if (!imageMap[id]) {
    imageMap[id] = [];
  }
imageMap[id].push(
  "images/furisode/" + file
);
});

/* ==========================================================
   商品カード作成
========================================================== */

const createFurisodeCard =
  (product) => {
    
// 今の明るさから、さらに少し明るくする商品
const extraLightIds = [
  '2219', '2221', '2216', '2213', '2210',
  '2209', '2203', '2198', '2195', '2194',
  '2185', '2182', '2181', '2168', '2126',
  '2123', '2116', '2109', '2018', '2001',
  '1997', '1964', '1891'
];

// 今の明るさから、さらに少し暗くする商品
const extraDarkIds = [
  '2193', '2008', '1990'
];
// 明るくする商品
const brightnessHigh = [
  '2225', '2219', '2216', '2213',
  '2211', '2185', '2109', '2008', '1990'
];

// 少し明るくする商品
const brightnessSoft = [
  '2242', '2240', '2236', '2232',
  '2228', '2227', '2222', '2221',
  '2208', '2206', '2207', '2205',
  '2204', '2201', '2200', '2193',
  '2187', '2126', '2114', '2019',
  '2016', '2012', '2010', '1985',
  '1936', '1932', '1929', '1849',
  '1830', '1781', '1780'
];




    const article =
      document.createElement(
        'article'
      );

article.className =
  'furisode-card';

  article.dataset.productId = String(product.id);

    const productId =
      getProductValue(
        product,
        [
          'id',
          'product_number',
          '商品ID'
        ]
      );


    const productName =
      getProductValue(
        product,
        [
          'name',
          'product_name',
          '商品名'
        ]
      ) || '振袖';


const image =
  imageMap[String(productId)]?.[0] ||
  getProductValue(
    product,
    [
      'image',
      'image_url',
      '画像'
    ]
  );


    const price =
      getProductValue(
        product,
        [
          'price',
          'adult_price',
          '成人式料金'
        ]
      );


    const colorValues =
      normalizeValues(
        getProductValue(
          product,
          [
            'color',
            'colors',
            'カラー'
          ]
        )
      );


    const styleValues =
      normalizeValues(
        getProductValue(
          product,
          [
            'style',
            'taste',
            'テイスト'
          ]
        )
      );


    const personalColorValues =
      normalizeValues(
        getProductValue(
          product,
          [
            'personalColor',
            'personal_color',
            'パーソナルカラー'
          ]
        )
      );
// オフシーズン料金を取得
    const offSeasonPrice =
      getProductValue(
        product,
        [
          'offSeasonPrice',
          'off_season_price',
          'オフシーズン料金'
        ]
      );

    // オフシーズン料金を表示用に変換
    const formattedOffSeasonPrice =
      Number(offSeasonPrice)
        ? Number(offSeasonPrice)
            .toLocaleString('ja-JP') + '円'
        : 'お問い合わせください';


    const formattedPrice =
      Number(price)
        ? Number(price)
            .toLocaleString(
              'ja-JP'
            ) + '円'
        : '価格はお問い合わせください';



/* ==========================================================
   ご利用目的に応じた表示料金
========================================================== */

const displayPrice =
  selectedPurpose === 'photo'
    ? offSeasonPrice
    : price;

const formattedDisplayPrice =
  Number(displayPrice)
    ? Number(displayPrice).toLocaleString('ja-JP') + '円'
    : '価格はお問い合わせください';

const purposeLabel = {
  ceremony: '成人式レンタル',
  photo: '前撮り専用レンタル',
  both: '成人式＋前撮り'
}[selectedPurpose];

const includedPhotoNote =
  selectedPurpose === 'both'
    ? '<small class="furisode-card__photo-note">前撮り衣装代込み</small>'
    : '';




    article.innerHTML = `

  
<a
  href="detail.html?id=${encodeURIComponent(productId)}&purpose=${encodeURIComponent(selectedPurpose)}"
  class="furisode-card__link"
>


        <div class="furisode-card__image">

          ${
            image
              ? `
    <img
  src="${image}"
  alt="${productName}"
  loading="lazy"
class="${  String(productId) === '2206'
    ? 'brightness-2206' :
     String(productId) === '2193'
   ? 'brightness-2193'
  :
     String(productId) === '2211'
   ? 'brightness-2211'
  :
     String(productId) === '2205'
   ? 'brightness-2205'
  :
    String(productId) === '2221'
   ? 'brightness-2221'
  :
   String(productId) === '2219'
   ? 'brightness-2219'
  :
    String(productId) === '2168'
   ? 'brightness-2168'
  :
    String(productId) === '2133'
   ? 'brightness-2133'
  :
    String(productId) === '2126'
   ? 'brightness-2126'
  :
      String(productId) === '1942'
   ? 'brightness-1942'
  :
      String(productId) === '2009'
   ? 'brightness-2009'
  :
      String(productId) === '1832'
   ? 'brightness-1832'
  :

      String(productId) === '1826'
   ? 'brightness-1826'
  :

       String(productId) === '2123'
   ? 'brightness-2123'
  :
       String(productId) === '2121'
   ? 'brightness-2121'
  :
  
  extraLightIds.includes(String(productId))
    ? 'brightness-extra-light'
    : extraDarkIds.includes(String(productId))
    ? 'brightness-extra-dark'
    : brightnessHigh.includes(String(productId))
    ? 'brightness-high'
    : brightnessSoft.includes(String(productId))
    ? 'brightness-soft'
    : ''
}">
              `
              : `
                <div class="furisode-card__no-image">
                  NO IMAGE
                </div>
              `
          }

        </div>


        <div class="furisode-card__content">

          ${
            productId
              ? `
                <p class="furisode-card__number">
                  No. ${productId}
                </p>
              `
              : ''
          }


          <h2 class="furisode-card__title">
            ${productName}
          </h2>


          <div class="furisode-card__tags">

            ${
              colorValues
                .map(
                  (color) =>
                    `<span>${color}</span>`
                )
                .join('')
            }


            ${
              styleValues
                .slice(0, 2)
                .map(
                  (style) =>
                    `<span>${style}</span>`
                )
                .join('')
            }

          </div>



         
<div class="furisode-card__prices">

  <p class="furisode-card__price">
    ${purposeLabel}<br>
    <strong>${formattedDisplayPrice}</strong>
    <span>（税込）</span>
  </p>

  ${includedPhotoNote}

</div>


          <span class="furisode-card__more">
            詳細を見る →
          </span>

        </div>

      </a>

    `;



/* ==========================================
   商品詳細ページへのリンク
========================================== */

article.style.cursor = 'pointer';

article.setAttribute('tabindex', '0');
article.setAttribute('role', 'link');

article.setAttribute(
  'aria-label',
  `商品No.${product.id}の詳細を見る`
);

const openProductDetail = () => {

  const params = new URLSearchParams({
    id: String(product.id),
    purpose: selectedPurpose
  });

  window.location.href =
    `detail.html?${params.toString()}`;

};

// カードをクリックした場合
article.addEventListener('click', (event) => {

  if (event.target.closest('a, button')) {
    return;
  }

  openProductDetail();

});

// キーボード操作にも対応
article.addEventListener('keydown', (event) => {

  if (
    event.target !== article ||
    !['Enter', ' '].includes(event.key)
  ) {
    return;
  }

  event.preventDefault();
  openProductDetail();

});



    return article;

  };



/* ==========================================================
   カラー判定
========================================================== */

const productMatchesColor = (
  product,
  filterValue
) => {

  const colors =
    normalizeValues(
      getProductValue(
        product,
        [
          'color',
          'colors',
          'カラー'
        ]
      )
    );


  return colors.some(
    (color) =>
      color.includes(
        filterValue
      )
  );

};



/* ==========================================================
   パーソナルカラー判定
========================================================== */

const productMatchesPersonalColor = (
  product,
  filterValue
) => {

  const personalColors =
    normalizeValues(
      getProductValue(
        product,
        [
          'personalColor',
          'personal_color',
          'パーソナルカラー'
        ]
      )
    );


  return personalColors.some(
    (value) =>
      value.includes(
        filterValue
      )
  );

};



/* ==========================================================
   テイスト判定
========================================================== */

const productMatchesStyle = (
  product,
  filterValue
) => {

  const styles =
    normalizeValues(
      getProductValue(
        product,
        [
          'style',
          'taste',
          'テイスト'
        ]
      )
    );


  return styles.some(
    (style) =>
      style.includes(
        filterValue
      )
  );

};


/* ==========================================================
   価格判定
   ご利用目的に合わせて判定
========================================================== */

const productMatchesPrice = (
  product,
  filterValue
) => {

  // 前撮りのみはオフシーズン価格
  // それ以外は成人式価格
  const rawPrice =
    selectedPurpose === 'photo'
      ? product.offSeasonPrice
      : product.price;

  const price = Number(rawPrice);

  if (!Number.isFinite(price) || price <= 0) {
    return false;
  }

  // 成人式のみ・成人式＋前撮り
  if (selectedPurpose !== 'photo') {

    if (filterValue === '20万円未満') {
      return price < 200000;
    }

    if (filterValue === '20万円〜23万円未満') {
      return price >= 200000 && price < 230000;
    }

    if (filterValue === '23万円〜26万円未満') {
      return price >= 230000 && price < 260000;
    }

    if (filterValue === '26万円以上') {
      return price >= 260000;
    }

  }

  // 前撮りのみ
  if (selectedPurpose === 'photo') {

    if (filterValue === '10万円未満') {
      return price < 100000;
    }

    if (filterValue === '10万円〜13万円未満') {
      return price >= 100000 && price < 130000;
    }

    if (filterValue === '13万円〜16万円未満') {
      return price >= 130000 && price < 160000;
    }

    if (filterValue === '16万円以上') {
      return price >= 160000;
    }

  }

  return false;

};



/* ==========================================================
   商品を絞り込む
========================================================== */

const filterFurisodeProducts =
  () => {

    return allFurisodeProducts.filter(
      (product) => {


        const colorMatches =

          activeFilters.color.length ===
            0 ||

          activeFilters.color.some(
            (filterValue) =>
              productMatchesColor(
                product,
                filterValue
              )
          );


        const priceMatches =

          activeFilters.price.length ===
            0 ||

          activeFilters.price.some(
            (filterValue) =>
              productMatchesPrice(
                product,
                filterValue
              )
          );


        const personalColorMatches =

          activeFilters.personalColor
            .length === 0 ||

          activeFilters.personalColor.some(
            (filterValue) =>
              productMatchesPersonalColor(
                product,
                filterValue
              )
          );


        const styleMatches =

          activeFilters.style.length ===
            0 ||

          activeFilters.style.some(
            (filterValue) =>
              productMatchesStyle(
                product,
                filterValue
              )
          );


        return (

          colorMatches &&
          priceMatches &&
          personalColorMatches &&
          styleMatches

        );

      }
    );

  };



/* ==========================================================
   商品表示
========================================================== */

const renderFurisodeProducts =
  () => {

    if (
      !furisodeProductGrid
    ) {
      return;
    }


    const filteredProducts =
      filterFurisodeProducts();


    furisodeProductGrid.innerHTML =
      '';


    if (productCount) {

      productCount.textContent =
        `${filteredProducts.length}着の振袖が見つかりました`;

    }


    if (
      filteredProducts.length === 0
    ) {

      furisodeProductGrid.innerHTML = `

        <p class="furisode-empty">

          条件に一致する振袖がありません。<br>
          条件を変更してもう一度お試しください。

        </p>

      `;


      return;

    }

filteredProducts.sort((a, b) => Number(b.id) - Number(a.id));
    filteredProducts.forEach(
      (product) => {

        const card =
          createFurisodeCard(
            product
          );


        furisodeProductGrid.appendChild(
          card
        );

      }
    );

  };



/* ==========================================================
   絞り込みボタン
========================================================== */

filterButtons.forEach(
  (button) => {

    button.addEventListener(
      'click',

      () => {

       const group =
  button.dataset.filterType;


        const value =
          button.dataset.filterValue;


        if (

          !group ||

          !value ||

          !activeFilters[group]

        ) {

          return;

        }


        const index =
          activeFilters[group]
            .indexOf(value);


        if (
          index === -1
        ) {

          activeFilters[group]
            .push(value);


          button.classList.add(
            'is-active'
          );

        } else {

          activeFilters[group]
            .splice(
              index,
              1
            );


          button.classList.remove(
            'is-active'
          );

        }


        renderFurisodeProducts();

      }
    );

  }
);



/* ==========================================================
   リセット
========================================================== */

if (resetFilters) {

  resetFilters.addEventListener(
    'click',

    () => {

      Object.keys(
        activeFilters
      ).forEach(
        (key) => {

          activeFilters[key] =
            [];

        }
      );


      filterButtons.forEach(
        (button) => {

          button.classList.remove(
            'is-active'
          );

        }
      );


      renderFurisodeProducts();

    }
  );

}



/* ==========================================================
   振袖データ読み込み
========================================================== */

const loadFurisodeProducts =
  async () => {

    if (
      !furisodeProductGrid
    ) {
      return;
    }


    try {

      const response =
        await fetch(
          'products.json',
          {
            cache: 'no-store'
          }
        );


      if (!response.ok) {

        throw new Error(
          'HTTP ' +
          response.status
        );

      }


      const data =
        await response.json();


      const products =
        Array.isArray(data)
          ? data
          : data.products;


      if (
        !Array.isArray(products)
      ) {

        throw new Error(
          'products.jsonの形式が正しくありません'
        );

      }


      allFurisodeProducts =
        products;


      renderFurisodeProducts();

    } catch (error) {

      console.error(
        error
      );


      furisodeProductGrid.innerHTML = `

        <p class="furisode-empty">

          振袖データを読み込めませんでした。

        </p>

      `;


      if (productCount) {

        productCount.textContent =
          '読み込みエラー';

      }

    }

  };


loadFurisodeProducts();



/* ==========================================================
   TSUMUGI
   script.js

   COMPLETE
========================================================== */
