import fs from 'fs/promises';
import { styleText } from 'node:util';
import * as esbuild from 'esbuild';

const PACKAGE_NAME = 'tab-group';

const ctx = await esbuild.context({
  entryPoints: [`src/${PACKAGE_NAME}.js`],
  bundle: true,
  sourcemap: true,
  format: 'esm',
  outdir: 'dist',
  plugins: [
    {
      name: 'rebuild-notify',
      setup(build) {
        let startTime;

        build.onStart(() => {
          startTime = performance.now();
        });

        build.onEnd(result => {
          const duration = Math.round(performance.now() - startTime);
          const errors = result.errors.length;
          const warnings = result.warnings.length;
          const status = styleText(errors ? 'red' : 'green', errors ? 'Build failed' : 'Build succeeded');
          const time = styleText('cyan', `in ${duration}ms`);
          const issues = styleText(warnings ? 'yellow' : 'gray', `(${errors} errors, ${warnings} warnings)`);

          console.log(`[esbuild] ${status} ${time} ${issues}`);
        });
      }
    }
  ]
});

await fs.mkdir('dist', { recursive: true });
await fs.copyFile(`src/${PACKAGE_NAME}-defined.js`, `dist/${PACKAGE_NAME}-defined.js`);
await ctx.watch();
