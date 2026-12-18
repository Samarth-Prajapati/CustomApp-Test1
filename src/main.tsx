import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { store } from '@/app/store';
import { App } from '@/App';

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');

const basename = new URL(document.baseURI).pathname.replace(/\/[^/]*$/, '') || '/';

createRoot(root).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter basename={basename}>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
