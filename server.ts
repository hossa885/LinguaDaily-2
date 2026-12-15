import 'dotenv/config';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  generateSecondSentence,
  isSupportedTargetLang,
  translateIdiom,
  translateText,
} from './server/translator.ts';
import { synthesizeSpeech } from './server/tts.ts';

const app = express();
app.use(express.json({ limit: '64kb' }));

app.post('/api/translate', async (req: Request, res: Response) => {
  const body = req.body as { text?: unknown; target?: unknown };
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  const target = typeof body?.target === 'string' ? body.target.trim().toLowerCase() : '';

  if (!text || text.length > 1000) {
    res.status(400).json({ error: 'Text must be between 1 and 1000 characters.' });
    return;
  }
  if (!isSupportedTargetLang(target)) {
    res.status(400).json({ error: 'Unsupported target language code.' });
    return;
  }

  const translated = await translateText(text, target);
  if (!translated) {
    res.status(500).json({ error: 'Translation unavailable. Check internet connection and try again.' });
    return;
  }

  res.json({ translation: translated });
});

app.post('/api/idiom-translate', async (req: Request, res: Response) => {
  const body = req.body as { text?: unknown; meaning?: unknown; target?: unknown };
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  const meaning = typeof body?.meaning === 'string' ? body.meaning.trim() : '';
  const target = typeof body?.target === 'string' ? body.target.trim().toLowerCase() : '';

  if (!text || !meaning || text.length > 300 || meaning.length > 800) {
    res.status(400).json({ error: 'Invalid idiom input.' });
    return;
  }
  if (!isSupportedTargetLang(target)) {
    res.status(400).json({ error: 'Unsupported target language code.' });
    return;
  }

  const result = await translateIdiom(text, meaning, target);
  if (!result) {
    res.status(500).json({ error: 'Idiom translation unavailable.' });
    return;
  }

  res.json(result);
});

app.post('/api/example-sentence', async (req: Request, res: Response) => {
  const body = req.body as {
    enWord?: unknown;
    targetWord?: unknown;
    enSentence1?: unknown;
    target?: unknown;
    level?: unknown;
    register?: unknown;
  };

  const enWord = typeof body?.enWord === 'string' ? body.enWord.trim() : '';
  const targetWord = typeof body?.targetWord === 'string' ? body.targetWord.trim() : '';
  const enSentence1 = typeof body?.enSentence1 === 'string' ? body.enSentence1.trim() : '';
  const target = typeof body?.target === 'string' ? body.target.trim().toLowerCase() : '';
  const level = typeof body?.level === 'string' ? body.level.trim().slice(0, 10) : 'A1';
  const register = typeof body?.register === 'string' ? body.register.trim().slice(0, 20) : 'STANDARD';

  if (!enWord || !targetWord || !enSentence1 || enWord.length > 120 || enSentence1.length > 500) {
    res.status(400).json({ error: 'Invalid word or sentence input.' });
    return;
  }
  if (!isSupportedTargetLang(target)) {
    res.status(400).json({ error: 'Unsupported target language code.' });
    return;
  }

  const generated = await generateSecondSentence({
    enWord,
    targetWord,
    enSentence1,
    targetLang: target,
    level,
    register,
  });

  if (!generated) {
    res.status(500).json({ error: 'Could not generate second sentence.' });
    return;
  }

  res.json(generated);
});

app.post('/api/tts', async (req: Request, res: Response) => {
  const body = req.body as {
    text?: unknown;
    lang?: unknown;
    female?: unknown;
  };

  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  const lang = typeof body?.lang === 'string' ? body.lang.trim().toLowerCase() : '';
  const female = body?.female !== false;

  if (!text || text.length > 1000) {
    res.status(400).json({ error: 'Text must be between 1 and 1000 characters.' });
    return;
  }
  if (!isSupportedTargetLang(lang)) {
    res.status(400).json({ error: 'Unsupported language code.' });
    return;
  }

  const audio = await synthesizeSpeech({ text, lang, female });
  if (audio.ok === false) {
    if (audio.rateLimited) {
      res.status(429).json({
        error: 'Speech synthesis quota temporarily reached.',
        retryAfterSeconds: audio.retryAfterSeconds,
      });
      return;
    }
    res.status(500).json({ error: 'Speech synthesis unavailable.' });
    return;
  }

  res.json({ audioBase64: audio.audioBase64, mimeType: audio.mimeType });
});

function resolveListenOptions(): { port: number; host: string } {
  const args = process.argv.slice(2);
  let cliPort: number | undefined;
  let cliHost: string | undefined;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--port' && args[i + 1]) {
      const parsed = Number(args[i + 1]);
      if (Number.isFinite(parsed) && parsed > 0) cliPort = parsed;
    } else if (arg.startsWith('--port=')) {
      const parsed = Number(arg.slice('--port='.length));
      if (Number.isFinite(parsed) && parsed > 0) cliPort = parsed;
    } else if (arg === '--host' && args[i + 1]) {
      cliHost = args[i + 1];
    } else if (arg.startsWith('--host=')) {
      cliHost = arg.slice('--host='.length);
    }
  }

  const envPort = Number(process.env['PORT']);
  const port = cliPort ?? (Number.isFinite(envPort) && envPort > 0 ? envPort : 3000);
  const host = cliHost || '0.0.0.0';
  return { port, host };
}

async function startServer() {
  const { port, host } = resolveListenOptions();
  const isProd = process.env['NODE_ENV'] === 'production';

  const server = http.createServer(app);
  let viteServer: Awaited<ReturnType<typeof createViteServer>> | null = null;

  if (!isProd) {
    const disableHmr = process.env['DISABLE_HMR'] === 'true';
    const vitePromise = createViteServer({
      server: {
        middlewareMode: true,
        hmr: (disableHmr ? false : { server }) as any,
        ws: { server } as any,
      },
      appType: 'spa',
    }).then((vite) => {
      viteServer = vite;
      return vite;
    });

    vitePromise.catch((err) => {
      console.error('Failed to initialize Vite dev middleware:', err);
      process.exit(1);
    });

    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(port, host, () => {
    console.log(`LinguaDaily listening on http://${host}:${port}`);
  });

  const shutdown = () => {
    server.close(() => {
      if (viteServer) {
        void viteServer.close().finally(() => process.exit(0));
      } else {
        process.exit(0);
      }
    });
    setTimeout(() => process.exit(0), 2000).unref();
  };

  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer();
