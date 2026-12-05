# MV Mapa Mental

Website interativo para criar, organizar e visualizar mapas mentais de forma rápida e intuitiva, com zoom de precisão e exportação em PNG ou PDF.

Este repositório é o **site do MV Mapa Mental** (site estático, PWA instalável).

---

## Executar localmente

```bash
python3 servidor.py
```

## Usar como PWA ou dentro de WebView

O site agora inclui `manifest.webmanifest`, `sw.js` e `webview.js`.

- No navegador, abra pelo servidor HTTP e use “Instalar aplicativo” para instalar como PWA.
- No Android/iOS, carregue a URL do site no WebView. O arquivo `webview.js` expõe `window.MapaMentalApp` e envia links externos para a ponte nativa.
- A ponte aceita `ReactNativeWebView.postMessage`, `webkit.messageHandlers.mapaMental.postMessage` ou `Android.postMessage`.
- Para o botão voltar nativo, envie para a página `{ "type": "back" }`.

O aplicativo continua funcionando offline depois da primeira abertura em um endereço HTTP/HTTPS, usando o service worker. Em um WebView nativo, o app pode carregar a URL publicada ou os arquivos estáticos empacotados localmente.
