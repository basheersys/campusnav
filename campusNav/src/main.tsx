import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { CAMPUS_LOCATIONS } from './data/locations';
import { useNavigationStore } from './stores/navigation-store';

const origin = new URLSearchParams(window.location.search).get('origin');
if (origin !== null) {
  const location = CAMPUS_LOCATIONS.find((item) => item.id === origin);
  useNavigationStore.setState({
    originId: location?.id ?? '',
    destinationId: '',
  });
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Failed to find root element');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
