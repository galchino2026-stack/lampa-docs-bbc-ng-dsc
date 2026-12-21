(function () {
    'use strict';

    var PLUGIN_ID = 'tanya_docs_collection';
    var DOC_GENRE = '99';

    function startPlugin() {
        if (window[PLUGIN_ID + '_loaded']) return;
        window[PLUGIN_ID + '_loaded'] = true;

        var heartIcon = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://w3.org"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor"/></svg>';

        if (window.Lampa && Lampa.Manifest) {
            var manifest = {
                type: 'video',
                version: '1.0.3',
                name: 'Таня — Документальные фильмы',
                description: 'Тематические подборки документальных фильмов и сериалов',
                component: PLUGIN_ID
            };
            if (Array.isArray(Lampa.Manifest.plugins)) {
                Lampa.Manifest.plugins.push(manifest);
            } else {
                Lampa.Manifest.plugins = manifest;
            }
        }

        function TanyaDocsComponent(object) {
            var comp = new Lampa.InteractionCategory(object);
            var tmdb = Lampa.Api.sources.tmdb;

            var categories = [
                {
                    title: 'BBC Earth: Природа и планета',
                    url: 'discover/tv?with_genres=' + DOC_GENRE + '&with_networks=285&sort_by=popularity.desc'
                },
                {
                    title: 'BBC: Лучшие документальные сериалы',
                    url: 'discover/tv?with_genres=' + DOC_GENRE + '&with_networks=4|332|3|100|285&sort_by=vote_average.desc&vote_count.gte=25'
                },
                {
                    title: 'BBC: Документальные фильмы',
                    url: 'discover/movie?with_genres=' + DOC_GENRE + '&with_companies=3324&sort_by=popularity.desc'
                },
                {
                    title: 'National Geographic: Дикая природа и экспедиции',
                    url: 'discover/tv?with_genres=' + DOC_GENRE + '&with_networks=43&sort_by=popularity.desc'
                },
                {
                    title: 'Discovery и PBS NOVA: Наука и технологии',
                    url: 'discover/tv?with_genres=' + DOC_GENRE + '&with_networks=64|14&sort_by=popularity.desc'
                },
                {
                    title: 'Космос и Вселенная',
                    url: 'discover/tv?with_genres=' + DOC_GENRE + '&with_keywords=9882|14626|3801&sort_by=popularity.desc'
                },
                {
                    title: 'История и древние цивилизации',
                    url: 'discover/tv?with_genres=' + DOC_GENRE + '&with_networks=4|332|3|100|285|65&with_keywords=1568|2692|10683&sort_by=popularity.desc'
                }
            ];

            comp.create = function () {
                var _this = this;
                this.activity.loader(true);

                var status = new Lampa.Status(categories.length);

                status.onComplite = function () {
                    var fulldata = [];

                    categories.forEach(function (cat, index) {
                        var data = status.data[index];
                        if (data && data.results && data.results.length) {
                            data.title = cat.title;
                            data.url = cat.url;
                            data.source = 'tmdb';
                            fulldata.push(data);
                        }
                    });

                    if (fulldata.length) {
                        _this.build(fulldata);
                    } else {
                        _this.empty();
                    }
                    _this.activity.loader(false);
                };

                categories.forEach(function (cat, index) {
                    tmdb.get(cat.url, {}, function (json) {
                        status.append(index.toString(), json);
                    }, function () {
                        status.error();
                    });
                });
            };

            return comp;
        }

        Lampa.Component.add(PLUGIN_ID, TanyaDocsComponent);

        function addMenuButton() {
            var menuList = $('.menu .menu__list').eq(0);
            if (!menuList.length) return;
            if (menuList.find('[data-action="' + PLUGIN_ID + '"]').length) return;

            var item = $('<li class="menu__item selector" data-action="' + PLUGIN_ID + '">' +
                '<div class="menu__ico">' + heartIcon + '</div>' +
                '<div class="menu__text">Таня</div>' +
                '</li>');

            item.on('hover:enter', function () {
                Lampa.Activity.push({
                    url: '',
                    title: 'Таня',
                    component: PLUGIN_ID,
                    page: 1
                });
            });

            var items = menuList.find('.menu__item');
            if (items.length >= 2) {
                item.insertAfter(items.eq(1));
            } else {
                menuList.append(item);
            }
        }

        addMenuButton();

        if (window.Lampa && Lampa.Listener) {
            Lampa.Listener.follow('app', function (e) {
                if (e.type === 'ready') {
                    addMenuButton();
                }
            });
        }

        setTimeout(addMenuButton, 1500);
        setTimeout(addMenuButton, 4000);
    }

    if (window.appready) {
        startPlugin();
    } else {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') {
                startPlugin();
            }
        });
    }
})();
