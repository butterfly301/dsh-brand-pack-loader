# Brand pack loader

The loader consumes theme-owned `sidebarMark`, `heroMark` and `wordmark` image configurations and registers the corresponding official brand slots. It contains no theme artwork, names, badge labels or fixed wordmark dimensions.

Each image is false, a base64 SVG/PNG/JPEG/WebP data URL, or `{ src, width, height, tint }`. Ordinary images retain their colours. Tinted images use their alpha as a CSS mask and inherit the host's text colour; dimensions come from configuration. SVG is displayed only in an image or mask context, including composites with embedded raster images.

The Client reads the configuration row id `brand-pack-loader`. Its configuration subscription, store and slot registrations belong to the current plugin instance and are released on unload. Slot priority is -0.5, between official artwork at 0 and user overrides from dsh-logo-swap at -1.
