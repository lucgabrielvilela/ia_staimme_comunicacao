import { createApp } from './app.js';
import { loadEnv } from './env.js';

const env = loadEnv();
const app = createApp();

app.listen(env.PORT, () => {
  console.log(`StAimme API rodando em http://localhost:${env.PORT}`);
});
