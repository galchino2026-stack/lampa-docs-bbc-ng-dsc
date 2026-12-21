(function () {
  'use strict';

  const PLUGIN_ID = 'lampa_docs_bbc_ng_dsc';
  const MENU_TITLE = 'Документалки';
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

  function registerPlugin() {
    if (window[PLUGIN_ID]) return;
    window[PLUGIN_ID] = true;

    Lampa.Manifest.plugins = {
      type: 'other',
      version: '1.0.0',
      name: 'Lampa-docs-bbc-ng-dsc',
      description: 'Подборки документального кино: BBC, National Geographic, Discovery, Космос и История',
      component: PLUGIN_ID
    };

    Lampa.Api.sources[PLUGIN_ID] = Object.assign({}, Lampa.Api.sources.tmdb, {
      main: buildCatalog
    });

    const menuButton = $(`
      <li class="menu__item selector" data-action="${PLUGIN_ID}">
        <div class="menu__ico">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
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

    $('.menu .menu__list').eq(0).append(menuButton);
  }

  if (window.appready) {
    registerPlugin();
  } else {
    Lampa.Listener.follow('app', (event) => {
      if (event.type === 'ready') registerPlugin();
    });
  }
})();
