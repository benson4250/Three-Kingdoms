// 三國存檔管理與業務邏輯 Hook (C:\Users\benson\Desktop\三國\src\hooks\useGameState.js)
import { useState, useEffect } from 'react';
import { HEROES_DB, CAMPAIGN_STAGES } from '../game/Data';

const STORAGE_KEY = 'three_kingdoms_warriors_save';

const DEFAULT_STATE = {
  gold: 0,
  food: 0,
  scrolls: 0,
  palaceLevel: 1,
  barracksLevels: {
    infantry: 1,
    shieldman: 1,
    cavalry: 1,
    spearman: 1,
    archer: 1
  },
  unlockedHeroes: {}, // key: heroId, value: { id, level: 1, exp: 0 }
  formation: [], // list of { heroId, gridX, gridY }
  campaignStage: 1,
  lastHarvest: Date.now(),
  isNewPlayer: true
};

export default function useGameState() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // 保證結構完整性
        return { ...DEFAULT_STATE, ...parsed };
      }
    } catch (e) {
      console.error("Failed to load save", e);
    }
    return DEFAULT_STATE;
  });

  // 自動保存存檔
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // 1. 離線收益/放置收益計算
  // 府衙產出計算
  const goldRate = state.palaceLevel * 60; // 每分鐘產出黃金 (Level 1 = 60/min = 1/sec)
  const foodRate = state.palaceLevel * 50; // 每分鐘產出糧草
  const storageCap = state.palaceLevel * 15000; // 黃金與糧草儲存上限

  // 計算未領取的放置收益
  const getPendingIncome = () => {
    const elapsedSec = Math.floor((Date.now() - state.lastHarvest) / 1000);
    if (elapsedSec <= 0) return { gold: 0, food: 0 };
    
    // 最多累積 12 小時 (43200秒)
    const activeSec = Math.min(elapsedSec, 12 * 60 * 60);
    const goldEarned = Math.floor(activeSec * (goldRate / 60));
    const foodEarned = Math.floor(activeSec * (foodRate / 60));

    return {
      gold: Math.min(goldEarned, storageCap),
      food: Math.min(foodEarned, storageCap),
      seconds: elapsedSec
    };
  };

  // 收穫收益
  const claimIdleIncome = () => {
    const { gold: pendingGold, food: pendingFood } = getPendingIncome();
    if (pendingGold > 0 || pendingFood > 0) {
      setState(prev => ({
        ...prev,
        gold: prev.gold + pendingGold,
        food: prev.food + pendingFood,
        lastHarvest: Date.now()
      }));
      return { success: true, gold: pendingGold, food: pendingFood };
    }
    return { success: false, gold: 0, food: 0 };
  };

  // 2. 開局選擇核心武將
  const selectCoreHero = (heroId) => {
    const heroInfo = HEROES_DB[heroId];
    if (!heroInfo) return;

    setState(prev => {
      const updatedHeroes = {
        ...prev.unlockedHeroes,
        [heroId]: { id: heroId, level: 1, exp: 0 }
      };

      // 核心武將自動放入佈陣中央 (gridX: 0, gridY: 1)
      const initialFormation = [
        { heroId, gridX: 0, gridY: 1 }
      ];

      return {
        ...prev,
        isNewPlayer: false,
        unlockedHeroes: updatedHeroes,
        formation: initialFormation,
        gold: 3000,   // 開局贈送金幣
        food: 2500,   // 開局贈送糧草
        scrolls: 5,    // 開局贈送 5 張招募令
        lastHarvest: Date.now()
      };
    });
  };

  // 3. 招募武將 (抽卡)
  // 消耗黃金 2000 或 1 個招募令
  const recruitHero = (useScroll = false) => {
    if (useScroll && state.scrolls < 1) return { success: false, reason: '招募令不足' };
    if (!useScroll && state.gold < 2000) return { success: false, reason: '黃金不足' };

    // 隨機選一個武將
    const allHeroKeys = Object.keys(HEROES_DB);
    // 排除特定測試武將，或是根據權重挑選
    // SSR 5%, SR 25%, R 70%
    const ssrPool = allHeroKeys.filter(k => HEROES_DB[k].rarity === 'SSR');
    const srPool = allHeroKeys.filter(k => HEROES_DB[k].rarity === 'SR');
    const rPool = allHeroKeys.filter(k => HEROES_DB[k].rarity === 'R');

    const rand = Math.random();
    let selectedId = '';
    let rarity = '';

    if (rand < 0.06 && ssrPool.length > 0) {
      selectedId = ssrPool[Math.floor(Math.random() * ssrPool.length)];
      rarity = 'SSR';
    } else if (rand < 0.30 && srPool.length > 0) {
      selectedId = srPool[Math.floor(Math.random() * srPool.length)];
      rarity = 'SR';
    } else {
      selectedId = rPool[Math.floor(Math.random() * rPool.length)];
      rarity = 'R';
    }

    const isNew = !state.unlockedHeroes[selectedId];

    setState(prev => {
      const nextHeroes = { ...prev.unlockedHeroes };
      if (isNew) {
        nextHeroes[selectedId] = { id: selectedId, level: 1, exp: 0 };
      } else {
        // 重複抽到，轉換為武將經驗值 (直接提升等級 1 級作為簡化福利，或給經驗)
        nextHeroes[selectedId].level = Math.min(50, nextHeroes[selectedId].level + 1);
      }

      return {
        ...prev,
        gold: useScroll ? prev.gold : prev.gold - 2000,
        scrolls: useScroll ? prev.scrolls - 1 : prev.scrolls,
        unlockedHeroes: nextHeroes
      };
    });

    return {
      success: true,
      hero: HEROES_DB[selectedId],
      isNew,
      rarity
    };
  };

  // 4. 升級主城 (府衙)
  const upgradePalace = () => {
    const costGold = state.palaceLevel * 4000;
    const costFood = state.palaceLevel * 3000;

    if (state.gold < costGold || state.food < costFood) {
      return { success: false, reason: '資源不足' };
    }

    setState(prev => ({
      ...prev,
      gold: prev.gold - costGold,
      food: prev.food - costFood,
      palaceLevel: prev.palaceLevel + 1
    }));
    return { success: true };
  };

  // 5. 升級兵種 (兵營)
  const upgradeBarracks = (soldierType) => {
    const currentLvl = state.barracksLevels[soldierType] || 1;
    const costGold = currentLvl * 1500;
    const costFood = currentLvl * 1200;

    if (state.gold < costGold || state.food < costFood) {
      return { success: false, reason: '資源不足' };
    }

    setState(prev => {
      const nextBarracks = { ...prev.barracksLevels };
      nextBarracks[soldierType] = currentLvl + 1;
      return {
        ...prev,
        gold: prev.gold - costGold,
        food: prev.food - costFood,
        barracksLevels: nextBarracks
      };
    });
    return { success: true };
  };

  // 6. 升級武將
  // 消耗黃金與糧草，提升武將等級
  const upgradeHero = (heroId) => {
    const hero = state.unlockedHeroes[heroId];
    if (!hero) return { success: false, reason: '武將未解鎖' };
    if (hero.level >= 50) return { success: false, reason: '已達最高等級 (50級)' };

    const costGold = hero.level * 400;
    const costFood = hero.level * 300;

    if (state.gold < costGold || state.food < costFood) {
      return { success: false, reason: '資源不足' };
    }

    setState(prev => {
      const nextHeroes = { ...prev.unlockedHeroes };
      nextHeroes[heroId].level += 1;
      return {
        ...prev,
        gold: prev.gold - costGold,
        food: prev.food - costFood,
        unlockedHeroes: nextHeroes
      };
    });
    return { success: true };
  };

  // 7. 更新佈陣
  const updateFormation = (newFormation) => {
    setState(prev => ({
      ...prev,
      formation: newFormation
    }));
  };

  // 8. 戰役通關成功
  const finishCampaignStage = (stageId) => {
    const stage = CAMPAIGN_STAGES.find(s => s.id === stageId);
    if (!stage) return { success: false };

    setState(prev => {
      const nextStage = stageId === prev.campaignStage ? prev.campaignStage + 1 : prev.campaignStage;
      return {
        ...prev,
        gold: prev.gold + stage.rewardGold,
        food: prev.food + stage.rewardFood,
        scrolls: prev.scrolls + stage.rewardScrolls,
        campaignStage: Math.min(CAMPAIGN_STAGES.length + 1, nextStage)
      };
    });

    return {
      success: true,
      gold: stage.rewardGold,
      food: stage.rewardFood,
      scrolls: stage.rewardScrolls
    };
  };

  // 9. 重置存檔 (調試用)
  const resetGame = () => {
    setState(DEFAULT_STATE);
  };

  return {
    state,
    goldRate,
    foodRate,
    storageCap,
    getPendingIncome,
    claimIdleIncome,
    selectCoreHero,
    recruitHero,
    upgradePalace,
    upgradeBarracks,
    upgradeHero,
    updateFormation,
    finishCampaignStage,
    resetGame
  };
}
