import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { MainMenu } from './components/MainMenu/MainMenu';
import { LevelSelect } from './components/LevelSelect/LevelSelect';
import { GameScreen } from './components/GameScreen/GameScreen';
import { Stats } from './components/Stats/Stats';
import { Settings } from './components/Settings/Settings';

function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainMenu />} />
          <Route path="/select" element={<LevelSelect />} />
          <Route path="/game/:levelId" element={<GameScreen />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
