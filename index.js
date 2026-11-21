import { createRequire } from 'node:module';
import { join } from 'node:path';

const localRequire = createRequire(import.meta.url);
const hostRoot = process.env.DSH_INSTALL_DIR
  ?? (process.resourcesPath && join(process.resourcesPath, 'app.asar', 'dsh', 'node_modules', '@deepseek-ai', 'dsh'));
const schemastery = hostRoot
  ? createRequire(join(hostRoot, 'package.json'))('@deepseek-ai/schemastery')
  : localRequire('@deepseek-ai/schemastery');
const z = schemastery.default ?? schemastery;
const source = () => z.string().pattern(/^data:image\/(?:svg\+xml|png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/u);
const image = z.object({
  src: source().required(),
  width: z.natural().min(1).required(),
  height: z.natural().min(1).required(),
  tint: z.boolean().default(false),
});
const mark = () => z.union([z.const(false), source(), image]).default(false);
const pack = z.object({
  id: z.string().pattern(/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/u).required(),
  sidebarMark: mark(),
  heroMark: mark(),
  wordmark: mark(),
});

export const Config = z.object({ pack: z.union([z.const(false), pack]).default(false).volatile() });

export function apply(ctx) {
  ctx.inject(['settings'], scope => scope.effect(
    () => scope.settings.configure({ auto: false }, ctx.fiber),
  ));
}
