import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/main.css'; // Unified CSS with Tailwind + brand styles
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

