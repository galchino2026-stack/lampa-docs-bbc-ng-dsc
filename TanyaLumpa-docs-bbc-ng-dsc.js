(function () {
    'use strict';

    var manifest = {
        type: 'other',
        version: '1.0.0',
        name: 'Custom Plugin 2026',
        description: 'Чистый шаблон плагина для Lampa',
        component: 'custom_plugin_2026'
    };

    function Component(object) {
        var scroll = new Lampa.Scroll({ mask: true, over: true });
        var html = $('<div></div>');
        var body = $('<div class="category-full"></div>');

        this.create = function () {
            this.activity.loader(true);

            var item = Lampa.Template.get('card', {
                title: 'Тестовый элемент',
                release_year: '2026'
            });

            item.on('hover:enter', function () {
                Lampa.Noty.show('Плагин успешно работает!');
            });

            body.append(item);
            scroll.append(body);
            html.append(scroll.render());

            this.activity.loader(false);
            this.activity.toggle();
        };

        this.start = function () {
            Lampa.Controller.add('content', {
                toggle: function () {
                    Lampa.Controller.collectionSet(scroll.render());
                    Lampa.Controller.collectionFocus(false, scroll.render());
                },
                left: function () {
                    if (Navigator.canmove('left')) Navigator.move('left');
                    else Lampa.Controller.toggle('menu');
                },
                right: function () {
                    if (Navigator.canmove('right')) Navigator.move('right');
                },
                up: function () {
                    if (Navigator.canmove('up')) Navigator.move('up');
                    else Lampa.Controller.toggle('head');
                },
                down: function () {
                    if (Navigator.canmove('down')) Navigator.move('down');
                },
                back: function () {
                    Lampa.Activity.backward();
                }
            });

            Lampa.Controller.toggle('content');
        };

        this.pause = function () {};
        this.stop = function () {};

        this.render = function () {
            return html;
        };

        this.destroy = function () {
            scroll.destroy();
            html.remove();
        };
    }

    function addMenuItem() {
        if ($('.menu .menu__item[data-action="' + manifest.component + '"]').length) return;

        var menu_item = $(
            '<li class="menu__item selector" data-action="' + manifest.component + '">' +
                '<div class="menu__ico">' +
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
                        '<circle cx="12" cy="12" r="10"></circle>' +
                        '<polygon points="10 8 16 12 10 16 10 8"></polygon>' +
                    '</svg>' +
                '</div>' +
                '<div class="menu__text">' + manifest.name + '</div>' +
            '</li>'
        );

        menu_item.on('hover:enter', function () {
            Lampa.Activity.push({
                url: '',
                title: manifest.name,
                component: manifest.component,
                page: 1
            });
        });

        $('.menu .menu__list').eq(0).append(menu_item);
    }

    function startPlugin() {
        window.custom_plugin_2026 = true;

        Lampa.Manifest.plugins = manifest;
        Lampa.Component.add(manifest.component, Component);

        if (window.appready) {
            addMenuItem();
        } else {
            Lampa.Listener.follow('app', function (e) {
                if (e.type === 'ready') addMenuItem();
            });
        }
    }

    if (!window.custom_plugin_2026) startPlugin();
})();
