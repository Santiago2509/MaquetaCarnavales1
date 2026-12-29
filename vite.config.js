import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

// El navegador solo entrega la cámara en páginas https (o localhost), por eso
// el servidor de desarrollo usa un certificado local: así se puede probar en el celular.
export default defineConfig(({ command }) => ({
  base: './',
  build: { rolldownOptions: { input: { inicio: 'index.html', lukas: 'lukas/index.html' } } },
  plugins: command === 'serve' && !process.env.SIN_HTTPS ? [basicSsl()] : [],
}));
