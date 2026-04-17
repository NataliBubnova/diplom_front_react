
import React from 'react';
import ReactDOM from 'react-dom/client'; 
import axios from 'axios';
import App from './App';

axios.defaults.baseURL = 'http://127.0.0.1:8000';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Не найден элемент с id="root"');

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);