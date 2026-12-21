(function () {
  'use strict';

  const PLUGIN_ID = 'tanya_docs_collection';
  const MENU_TITLE = 'Таня';
  const DOC_GENRE = '99';
  const BBC_NETWORKS = '4|332|3|100|285';

  function buildCatalog(params, onComplete, onError) {
    const tmdb = Lampa.Api.sources.tmdb;
    const parts = [
      {
        title: 'BBC Earth: Природа и планета',
        url: `discover/tv?with_networks=285&with_genres=${DOC_GENRE}&sort_by=popularity.desc`
      },
      {
        title: 'BBC: Лучшие документальные сериалы',
        url: `discover/tv?with_networks=${BBC_NETWORKS}&with_genres=${DOC_GENRE}&sort_by=vote_average.desc&vote_count.gte=40`
      },
      {
        title: 'BBC: Документальные фильмы',
        url: `discover/movie?with_companies=3324&with_genres=${DOC_GENRE}&sort_by=popularity.desc`
      },
      {
        title: 'National Geographic: Дикая природа и экспедиции',
        url: `discover/tv?with_networks=43&with_genres=${DOC_GENRE}&sort_by=popularity.desc`
      },
      {
        title: 'Discovery и PBS NOVA: Наука и технологии',
        url: `discover/tv?with_networks=64|14&with_genres=${DOC_GENRE}&sort_by=popularity.desc`
      },
      {
        title: 'Космос и Вселенная (фильмы и сериалы)',
        url: `discover/tv?with_genres=${DOC_GENRE}&with_keywords=9882|1432&sort_by=vote_average.desc&vote_count.gte=25`
      },
      {
        title: 'История и древние цивилизации',
        url: `discover/tv?with_networks=${BBC_NETWORKS}|65&with_genres=${DOC_GENRE}&with_keywords=15060|5096&sort_by=popularity.desc`
      }
    ];

    const results = [];
    let loaded = 0;

    parts.forEach((section, index) => {
      tmdb.get(
        section.url,
        {},
        (data) => {
          results[index] = {
            title: section.title,
            results: data.results || [],
            url: section.url,
            source: 'tmdb'
          };
          loaded++;
          if (loaded === parts.length) {
            onComplete(results.filter((item) => item && item.results.length > 0));
          }
        },
        () => {
          loaded++;
          if (loaded === parts.length) {
            const valid = results.filter((item) => item && item.results.length > 0);
            if (valid.length) onComplete(valid);
            else if (onError) onError();
          }
        }
      );
    });
  }

  function addMenuButton() {
    if ($('.menu .menu__item[data-action="' + PLUGIN_ID + '"]').length) return;

    const menuButton = $(`
      <li class="menu__item selector" data-action="${PLUGIN_ID}">
        <div class="menu__ico">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>
        <div class="menu__text">${MENU_TITLE}</div>
      </li>
    `);

    menuButton.on('hover:enter', () => {
      Lampa.Activity.push({
        url: '',
        title: MENU_TITLE,
        component: 'main',
        source: PLUGIN_ID,
        page: 1
      });
    });

    const firstList = $('.menu .menu__list').eq(0);
    const secondItem = firstList.find('.menu__item').eq(1);
    if (secondItem.length) {
      menuButton.insertAfter(secondItem);
    } else {
      firstList.append(menuButton);
    }
  }

  function registerPlugin() {
    if (window[PLUGIN_ID]) return;
    window[PLUGIN_ID] = true;

    Lampa.Manifest.plugins = {
      type: 'other',
      version: '1.0.1',
      name: 'Таня — Документалки',
      description: 'Подборки BBC, National Geographic, Discovery, Космос и История',
      component: PLUGIN_ID
    };

    Lampa.Api.sources[PLUGIN_ID] = Object.assign({}, Lampa.Api.sources.tmdb, {
      main: buildCatalog
    });

    addMenuButton();
    setTimeout(addMenuButton, 1500);
  }

  if (window.appready) {
    registerPlugin();
  } else {
    Lampa.Listener.follow('app', (event) => {
      if (event.type === 'ready') registerPlugin();
    });
  }
})();
