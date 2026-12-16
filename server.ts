import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  handleCreateStory,
  handleGenerateHint,
  handleGenerateProblem,
} from './lib/geminiHandlers';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// 1. Dynamic Problem Generator (BNCC EF03MA05 & EF03MA06)
app.post('/api/gemini/problem', async (req, res) => {
  const result = await handleGenerateProblem((req.body as Record<string, unknown>) || {});
  return res.status(result.status).json(result.body);
});

// 2. Intelligent Tutor ("Ajuda do Duende Sábio")
app.post('/api/gemini/hint', async (req, res) => {
  const result = await handleGenerateHint((req.body as Record<string, unknown>) || {});
  return res.status(result.status).json(result.body);
});

// 3. Bonus Creation Workshop (EF03MA06 - Elaborar Problemas)
app.post('/api/gemini/create-story', async (req, res) => {
  const result = await handleCreateStory((req.body as Record<string, unknown>) || {});
  return res.status(result.status).json(result.body);
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`A Fábrica Mágica do Noel rodando na porta ${PORT}`);
  });
}

startServer();
