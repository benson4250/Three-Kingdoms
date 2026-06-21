// 遊戲核心入口 (C:\Users\benson\Desktop\三國\src\App.jsx)
import React, { useState } from 'react';
import useGameState from './hooks/useGameState';
import GeneralSelection from './components/GeneralSelection';
import MainCity from './components/MainCity';
import Tavern from './components/Tavern';
import Barracks from './components/Barracks';
import Formation from './components/Formation';
import Campaign from './components/Campaign';
import Battlefield from './components/Battlefield';
import { ShieldAlert, Trash2 } from 'lucide-react';

export default function App() {
  const gameState = useGameState();
  const { state, goldRate, foodRate, storageCap, getPendingIncome, claimIdleIncome, selectCoreHero, recruitHero, upgradePalace, upgradeBarracks, upgradeHero, updateFormation, finishCampaignStage, resetGame } = gameState;

  // 導航控制: 'city' | 'tavern' | 'barracks' | 'formation' | 'campaign'
  const [currentScreen, setCurrentScreen] = useState('city');
  // 當前戰鬥關卡，非 null 時會進入戰場畫面
  const [activeStage, setActiveStage] = useState(null);

  // 1. 如果是新玩家，顯示開局武將選擇
  if (state.isNewPlayer) {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col justify-center py-10 px-4">
        <GeneralSelection onSelect={selectCoreHero} />
      </div>
    );
  }

  // 2. 如果處於戰鬥狀態，顯示 Canvas 戰場
  if (activeStage) {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col justify-center py-6 px-4">
        <Battlefield
          gameState={gameState}
          stage={activeStage}
          finishCampaignStage={finishCampaignStage}
          onBack={() => setActiveStage(null)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-zinc-950 text-gray-200">
      
      {/* 頂部全局標題欄 */}
      <header className="w-full bg-zinc-900/60 border-b border-zinc-800 backdrop-blur px-6 py-4 flex items-center justify-between select-none">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/30 flex items-center justify-center font-black text-lg">
            三
          </div>
          <div>
            <h1 className="font-extrabold text-base title-gold">三國小將領</h1>
            <span className="text-[9px] text-zinc-500 tracking-wider">放置自走棋 ✕ 經營模擬</span>
          </div>
        </div>

        {/* 出征捷徑或狀態 */}
        <div className="text-[10px] text-zinc-500">
          當前戰線：第 {state.campaignStage} 關
        </div>
      </header>

      {/* 中部核心遊戲主區 */}
      <main className="flex-grow flex items-center justify-center py-8">
        {currentScreen === 'city' && (
          <MainCity
            gameState={gameState}
            goldRate={goldRate}
            foodRate={foodRate}
            storageCap={storageCap}
            getPendingIncome={getPendingIncome}
            claimIdleIncome={claimIdleIncome}
            upgradePalace={upgradePalace}
            onNavigate={setCurrentScreen}
          />
        )}

        {currentScreen === 'tavern' && (
          <Tavern
            gameState={gameState}
            recruitHero={recruitHero}
            upgradeHero={upgradeHero}
            onBack={() => setCurrentScreen('city')}
          />
        )}

        {currentScreen === 'barracks' && (
          <Barracks
            gameState={gameState}
            upgradeBarracks={upgradeBarracks}
            onBack={() => setCurrentScreen('city')}
          />
        )}

        {currentScreen === 'formation' && (
          <Formation
            gameState={gameState}
            updateFormation={updateFormation}
            onBack={() => setCurrentScreen('city')}
          />
        )}

        {currentScreen === 'campaign' && (
          <Campaign
            gameState={gameState}
            onStartBattle={(stage) => setActiveStage(stage)}
            onBack={() => setCurrentScreen('city')}
          />
        )}
      </main>

      {/* 底部全局頁腳與重置 */}
      <footer className="w-full bg-zinc-950 border-t border-zinc-900 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-600 select-none">
        <div>
          © 2026 三國小將領. All Rights Reserved.
        </div>
        <button
          onClick={() => {
            if (window.confirm('確定要清除所有存檔並重新起兵嗎？此操作不可逆！')) {
              resetGame();
              setCurrentScreen('city');
              setActiveStage(null);
            }
          }}
          className="hover:text-red-400 flex items-center gap-1.5 transition-colors"
        >
          <Trash2 size={12} />
          重置國家檔案
        </button>
      </footer>
      
    </div>
  );
}
