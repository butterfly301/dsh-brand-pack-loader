window.__ModuleLoader__.load({
  id: 'dsh-brand-pack-loader',
  factory(require) {
    const { createElement: h, useSyncExternalStore } = require('react');
    const FIELDS = ['sidebarMark', 'heroMark', 'wordmark'];
    const IMAGE_SOURCE = /^data:image\/(?:svg\+xml|png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/u;

    function imageOf(value) {
      const image = typeof value === 'string' ? { src: value, tint: false } : value;
      if (!image || typeof image.src !== 'string' || image.src.length > 2 * 1024 * 1024 || !IMAGE_SOURCE.test(image.src)) return null;
      if (image.tint && !(Number.isFinite(image.width) && image.width > 0 && Number.isFinite(image.height) && image.height > 0)) return null;
      return image;
    }

    return {
      inject: ['slots', 'configForms'],
      apply(ctx) {
        let current = null;
        const listeners = new Set();
        const snapshot = () => current;
        const subscribe = (listener) => {
          listeners.add(listener);
          return () => listeners.delete(listener);
        };
        const publish = (pack) => {
          current = pack ? Object.fromEntries(FIELDS.map(field => [field, imageOf(pack[field])])) : null;
          for (const listener of [...listeners]) {
            try { listener(); } catch (error) { console.error('[brand-pack-loader] listener failed:', error); }
          }
        };

        // Images remain in an img or CSS mask context. SVG is never inserted as
        // document markup, so composites can contain embedded raster artwork.
        function BrandImage({ field, size, className, maxWidth }) {
          const pack = useSyncExternalStore(subscribe, snapshot);
          const image = pack?.[field];
          if (!image) return null;
          const height = size ?? image.height ?? 24;
          const common = {
            'aria-hidden': true,
            'data-dsh-brand-pack': field,
            className,
          };
          if (image.tint) {
            const mask = `url("${image.src}") center / contain no-repeat`;
            return h('span', {
              ...common,
              style: {
                display: 'block', flex: 'none', height,
                width: height * image.width / image.height, maxWidth,
                backgroundColor: 'currentColor', mask, WebkitMask: mask,
              },
            });
          }
          return h('img', {
            ...common,
            src: image.src, height, alt: '', draggable: false,
            style: { display: 'block', flex: 'none', height, width: 'auto', maxWidth, objectFit: 'contain' },
          });
        }

        const targets = [
          ['sidebar.brand.mark', 'sidebarMark', props => h(BrandImage, { field: 'sidebarMark', size: props.size ?? 24, maxWidth: 200 })],
          ['conversation.hero.brand.mark', 'heroMark', props => h(BrandImage, { field: 'heroMark', size: props.size ?? 34, className: props.className, maxWidth: 240 })],
          ['sidebar.brand.name', 'wordmark', () => h(BrandImage, { field: 'wordmark', maxWidth: 220 })],
        ];
        for (const [name, field, component] of targets) {
          ctx.slots.inject(name, () => {
            let dispose = null;
            const sync = () => {
              if (current?.[field] && dispose === null) {
                dispose = ctx.slots.register({ name, priority: -0.5 }, component);
              } else if (!current?.[field] && dispose !== null) {
                dispose();
                dispose = null;
              }
            };
            const unsubscribe = subscribe(sync);
            try { sync(); } catch (error) { unsubscribe(); throw error; }
            return () => { unsubscribe(); dispose?.(); };
          });
        }

        return ctx.effect(() => {
          const form = ctx.configForms.get('brand-pack-loader');
          let revision;
          const sync = () => {
            const { status, value } = form.getSnapshot();
            if (status === 'loading') return;
            const pack = status === 'ready' ? value?.pack : null;
            const next = JSON.stringify(pack ?? false);
            if (revision === next) return;
            publish(pack || null);
            revision = next;
          };
          const unsubscribe = form.subscribe(sync);
          try { sync(); } catch (error) { unsubscribe(); throw error; }
          return () => { unsubscribe(); publish(null); };
        }, 'brand-pack-loader: brand images');
      },
    };
  },
});
