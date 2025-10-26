$(function () {
    $('a[href^="#"]').on('click', function (e) {
        const $t = $($(this).attr('href'));
        if ($t.length) {
            e.preventDefault();
            $('html, body').animate({ scrollTop: $t.offset().top - 10 }, 500);
        }
    });

    $('button, .btn-primary, .btn-secondary, .tag').on('click', function () {
        $(this).stop(true).animate({ opacity: 0.85 }, 80).animate({ opacity: 1 }, 120);
    });

    const $toast = $('<div id="toast"></div>').appendTo('body');
    window.showToast = (msg, isError = false) => {
        $toast.stop(true, true)
            .css('background', isError ? '#c53030' : '#0b6b2f')
            .text(msg)
            .fadeIn(150).delay(1600).fadeOut(300);
    };

    const $slider = $('#voyage-slider');
    if ($slider.length) {
        const $track = $slider.find('.slides');
        const $items = $track.find('.slide');
        const count = $items.length;
        let idx = 0, timer = null;

        const $dots = $slider.find('.dots').empty();
        for (let i = 0; i < count; i++) {
            $('<button type="button" class="dot" aria-label="Слайд ' + (i + 1) + '"></button>')
                .appendTo($dots)
                .on('click', () => go(i));
        }

        const go = (i) => {
            idx = (i + count) % count;
            $track.css('transform', 'translateX(' + (-idx * 100) + '%)');
            $dots.find('.dot').removeClass('active').eq(idx).addClass('active');
        };
        const next = () => go(idx + 1);
        const prev = () => go(idx - 1);

        $slider.find('.next').on('click', next);
        $slider.find('.prev').on('click', prev);

        const start = () => { stop(); timer = setInterval(next, 3500); };
        const stop = () => { if (timer) { clearInterval(timer); timer = null; } };

        $slider.on('mouseenter focusin', stop).on('mouseleave focusout', start);

        $(document).on('keydown', (e) => {
            if ($(e.target).is('input, select, textarea, button')) return;
            if (e.key === 'ArrowLeft') prev();
            if (e.key === 'ArrowRight') next();
        });

        go(0); start();
    }
});
