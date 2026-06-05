import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './src/App.jsx';

try {
  const html = renderToString(<App />);
  console.log("Rendered successfully:", html.substring(0, 100));
} catch (e) {
  console.error("React rendering error:", e);
}
