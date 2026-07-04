import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import Home from './pages/Home';
import Reader from './pages/Reader';

import { getTheme } from './utils/storage';

import './App.css';

function App() {

  useEffect(() => {
    const theme = getTheme();
    document.documentElement.className = `theme-${theme}`;
  }, []);

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/read" element={<Reader />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
