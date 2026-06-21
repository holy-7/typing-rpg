import { BrowserRouter, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div>Main Menu</div>} />
        <Route path="/select" element={<div>Level Select</div>} />
        <Route path="/game/:levelId" element={<div>Game</div>} />
        <Route path="/stats" element={<div>Stats</div>} />
        <Route path="/settings" element={<div>Settings</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
