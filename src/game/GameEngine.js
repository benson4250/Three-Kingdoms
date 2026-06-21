// 三國自走棋即時戰鬥引擎 (C:\Users\benson\Desktop\三國\src\game\GameEngine.js)
import { HEROES_DB, SOLDIER_TYPES, COUNTER_MATRIX } from './Data';

// 戰場尺寸
export const BATTLE_WIDTH = 800;
export const BATTLE_HEIGHT = 450;

// 初始化戰場狀態
export function initBattle(playerFormation, enemyList, heroLevels, soldierTech) {
  const units = [];
  let unitIdCounter = 1;

  // 1. 生成玩家單位
  playerFormation.forEach(slot => {
    const heroInfo = HEROES_DB[slot.heroId];
    if (!heroInfo) return;

    const level = heroLevels[slot.heroId] || 1;
    // 計算武將屬性（每級增加 10% 屬性）
    const levelMult = 1 + (level - 1) * 0.1;
    const heroAtk = Math.round(heroInfo.atk * levelMult);
    const heroDef = Math.round(heroInfo.def * levelMult);
    const heroHp = Math.round(heroInfo.hp * levelMult);

    // 換算戰場初始坐標
    // gridX: 0~2, gridY: 0~3
    const startX = 50 + slot.gridX * 70;
    const startY = 60 + slot.gridY * 100;

    const heroUnitId = `p_hero_${slot.heroId}`;
    const heroUnit = {
      id: heroUnitId,
      side: 'player',
      isHero: true,
      code: slot.heroId,
      name: heroInfo.name,
      rarity: heroInfo.rarity,
      soldierType: heroInfo.soldierType,
      x: startX,
      y: startY,
      hp: heroHp,
      maxHp: heroHp,
      atk: heroAtk,
      def: heroDef,
      spd: 1.5, // 武將移動速度
      range: heroInfo.soldierType === 'archer' ? 180 : 35,
      rage: 0,
      state: 'move', // move, attack, dead, stun
      attackCooldown: 0,
      attackSpeed: 1000, // 每次普通攻擊間隔 1 秒
      skills: heroInfo.skill,
      effects: [], // 存放Buff/Debuff: { type, value, duration }
      level: level
    };
    units.push(heroUnit);

    // 生成武將麾下的士兵
    // 士兵數量與等級掛鉤，且最高不超過武將的最大帶兵數
    const techLevel = soldierTech[heroInfo.soldierType] || 1;
    const soldierInfo = SOLDIER_TYPES[heroInfo.soldierType];
    const maxSoldiers = Math.min(heroInfo.maxSoldiers, 4 + Math.floor(level / 2));
    
    // 計算士兵屬性
    const techMult = 1 + (techLevel - 1) * 0.08;
    const sHp = Math.round(soldierInfo.hp * techMult);
    const sAtk = Math.round(soldierInfo.atk * techMult);
    const sDef = Math.round(soldierInfo.def * techMult);

    for (let i = 0; i < maxSoldiers; i++) {
      // 士兵分佈在武將後方或周圍
      const angle = (i / maxSoldiers) * Math.PI * 2;
      const dist = 25 + Math.random() * 15;
      const sx = startX - 25 + Math.cos(angle) * dist;
      const sy = startY + Math.sin(angle) * dist;

      units.push({
        id: `p_soldier_${slot.heroId}_${i}`,
        side: 'player',
        isHero: false,
        heroOwner: heroUnitId,
        code: heroInfo.soldierType,
        name: soldierInfo.name,
        soldierType: heroInfo.soldierType,
        x: sx,
        y: sy,
        hp: sHp,
        maxHp: sHp,
        atk: sAtk,
        def: sDef,
        spd: soldierInfo.spd,
        range: soldierInfo.range,
        state: 'move',
        attackCooldown: Math.random() * 500, // 微小隨機偏移避免同步攻擊
        attackSpeed: 1000,
        effects: []
      });
    }
  });

  // 2. 生成敵人單位
  enemyList.forEach((slot, index) => {
    const heroInfo = HEROES_DB[slot.id];
    if (!heroInfo) return;

    const level = slot.level || 1;
    const levelMult = 1 + (level - 1) * 0.1;
    const heroAtk = Math.round(heroInfo.atk * levelMult);
    const heroDef = Math.round(heroInfo.def * levelMult);
    const heroHp = Math.round(heroInfo.hp * levelMult);

    // 敵人陣地在右側 (gridX: 1~3, gridY: 0~3)
    const startX = BATTLE_WIDTH - (50 + slot.gridX * 70);
    const startY = 60 + slot.gridY * 100;

    const enemyUnitId = `e_hero_${slot.id}_${index}`;
    const heroUnit = {
      id: enemyUnitId,
      side: 'enemy',
      isHero: true,
      code: slot.id,
      name: heroInfo.name,
      rarity: heroInfo.rarity,
      soldierType: heroInfo.soldierType,
      x: startX,
      y: startY,
      hp: heroHp,
      maxHp: heroHp,
      atk: heroAtk,
      def: heroDef,
      spd: 1.5,
      range: heroInfo.soldierType === 'archer' ? 180 : 35,
      rage: 0,
      state: 'move',
      attackCooldown: 0,
      attackSpeed: 1000,
      skills: heroInfo.skill,
      effects: [],
      level: level
    };
    units.push(heroUnit);

    // 生成敵方士兵
    const soldierInfo = SOLDIER_TYPES[heroInfo.soldierType];
    const maxSoldiers = Math.min(heroInfo.maxSoldiers, 4 + Math.floor(level / 2));
    const sHp = Math.round(soldierInfo.hp * levelMult * 0.7); // 敵兵屬性稍作調整
    const sAtk = Math.round(soldierInfo.atk * levelMult * 0.7);
    const sDef = Math.round(soldierInfo.def * levelMult * 0.7);

    for (let i = 0; i < maxSoldiers; i++) {
      const angle = (i / maxSoldiers) * Math.PI * 2;
      const dist = 25 + Math.random() * 15;
      const sx = startX + 25 + Math.cos(angle) * dist; // 敵兵在右側偏後
      const sy = startY + Math.sin(angle) * dist;

      units.push({
        id: `e_soldier_${slot.id}_${index}_${i}`,
        side: 'enemy',
        isHero: false,
        heroOwner: enemyUnitId,
        code: heroInfo.soldierType,
        name: soldierInfo.name,
        soldierType: heroInfo.soldierType,
        x: sx,
        y: sy,
        hp: sHp,
        maxHp: sHp,
        atk: sAtk,
        def: sDef,
        spd: soldierInfo.spd,
        range: soldierInfo.range,
        state: 'move',
        attackCooldown: Math.random() * 500,
        attackSpeed: 1000,
        effects: []
      });
    }
  });

  return {
    units,
    projectiles: [],
    effects: [],
    logs: [],
    timeElapsed: 0,
    status: 'fighting' // fighting, player_win, enemy_win
  };
}

// 物理距離計算
function getDistance(u1, u2) {
  return Math.sqrt((u1.x - u2.x) ** 2 + (u1.y - u2.y) ** 2);
}

// 引擎更新邏輯
export function updateBattle(state, dt) {
  if (state.status !== 'fighting') return state;

  state.timeElapsed += dt;

  // 1. 過濾存活單位
  const aliveUnits = state.units.filter(u => u.hp > 0);
  const deadUnits = state.units.filter(u => u.hp <= 0);

  // 如果任何一方武將與兵力死光，結束戰鬥
  const playerAlive = aliveUnits.some(u => u.side === 'player');
  const enemyAlive = aliveUnits.some(u => u.side === 'enemy');

  if (!playerAlive && !enemyAlive) {
    state.status = 'enemy_win'; // 同歸於盡算輸
    return state;
  } else if (!playerAlive) {
    state.status = 'enemy_win';
    return state;
  } else if (!enemyAlive) {
    state.status = 'player_win';
    return state;
  }

  // 處理效果計時 (Tick Buffs/Debuffs)
  aliveUnits.forEach(u => {
    u.effects = u.effects.filter(eff => {
      eff.duration -= dt;
      if (eff.type === 'burn_dot') {
        const dotDmg = eff.value * (dt / 1000);
        u.hp = Math.max(0, u.hp - dotDmg);
      }
      if (eff.type === 'drain_dot') {
        const dotDmg = eff.value * (dt / 1000);
        u.hp = Math.max(0, u.hp - dotDmg);
        // 吸血返還
        const healer = state.units.find(h => h.id === eff.sourceId);
        if (healer && healer.hp > 0) {
          healer.hp = Math.min(healer.maxHp, healer.hp + dotDmg * 0.5);
        }
      }
      return eff.duration > 0;
    });
  });

  // 重新獲取仍存活的單位
  const currentAlive = state.units.filter(u => u.hp > 0);

  // 2. 單位 AI 更新
  currentAlive.forEach(u => {
    // 檢查是否眩暈
    const isStunned = u.effects.some(e => e.type === 'stun');
    if (isStunned) {
      u.state = 'stun';
      return;
    }

    // 處理攻擊冷卻
    if (u.attackCooldown > 0) {
      u.attackCooldown -= dt;
    }

    // 尋找目標
    let target = null;
    if (u.targetId) {
      target = currentAlive.find(enemy => enemy.id === u.targetId && enemy.side !== u.side);
    }

    // 如果沒有目標，或是目標已死，尋找最近的敵人
    if (!target) {
      let minDist = Infinity;
      currentAlive.forEach(enemy => {
        if (enemy.side !== u.side) {
          const dist = getDistance(u, enemy);
          if (dist < minDist) {
            minDist = dist;
            target = enemy;
          }
        }
      });
      if (target) {
        u.targetId = target.id;
      }
    }

    // 執行移動或攻擊
    if (target) {
      const dist = getDistance(u, target);
      const attackRange = u.range;

      // 如果有攻速加成效果
      const atkSpdBuff = u.effects.find(e => e.type === 'atk_spd_buff');
      const atkSpdDebuff = u.effects.find(e => e.type === 'atk_spd_debuff');
      let finalCooldownInterval = u.attackSpeed;
      if (atkSpdBuff) finalCooldownInterval /= (1 + atkSpdBuff.value);
      if (atkSpdDebuff) finalCooldownInterval *= (1 + atkSpdDebuff.value);

      if (dist > attackRange) {
        // 向目標移動
        u.state = 'move';
        const dx = target.x - u.x;
        const dy = target.y - u.y;
        const speed = u.spd * (dt / 16) * 1.5; // 標準速度微調
        const stepX = (dx / dist) * speed;
        const stepY = (dy / dist) * speed;

        // 微移，避免重疊
        u.x += stepX;
        u.y += stepY;
      } else {
        // 進入射程，發動攻擊
        u.state = 'attack';
        if (u.attackCooldown <= 0) {
          u.attackCooldown = finalCooldownInterval;

          if (u.soldierType === 'archer') {
            // 弓兵發射拋物線箭矢
            state.projectiles.push({
              id: `proj_${Date.now()}_${Math.random()}`,
              startX: u.x,
              startY: u.y,
              x: u.x,
              y: u.y,
              targetId: target.id,
              targetSide: target.side,
              atk: u.atk,
              soldierType: u.soldierType,
              progress: 0,
              speed: 0.03 // 每毫秒前進 3%
            });
          } else {
            // 近戰直接造成傷害
            performDamage(u, target, state);
          }

          // 武將普通攻擊增加怒氣
          if (u.isHero) {
            u.rage = Math.min(100, u.rage + 15);
            // 怒氣集滿，立刻發動技能！
            if (u.rage >= 100) {
              castHeroSkill(u, state);
              u.rage = 0;
            }
          }
        }
      }
    } else {
      u.state = 'idle';
    }
  });

  // 3. 更新拋物線飛彈 (Projectiles)
  state.projectiles = state.projectiles.filter(proj => {
    const target = currentAlive.find(enemy => enemy.id === proj.targetId);
    if (!target) {
      // 目標死掉，飛彈落空
      return false;
    }

    proj.progress += proj.speed * (dt / 16);
    if (proj.progress >= 1) {
      // 命中目標，計算傷害
      const attackerFake = { atk: proj.atk, soldierType: proj.soldierType, side: proj.targetSide === 'player' ? 'enemy' : 'player' };
      performDamage(attackerFake, target, state);
      return false;
    }

    // 更新位置
    proj.x = proj.startX + (target.x - proj.startX) * proj.progress;
    proj.y = proj.startY + (target.y - proj.startY) * proj.progress;
    return true;
  });

  // 4. 更新畫面特效 timer
  state.effects = state.effects.filter(eff => {
    eff.duration -= dt;
    return eff.duration > 0;
  });

  return state;
}

// 傷害計算與扣除
function performDamage(attacker, defender, state, isSkill = false, skillAtkMultiplier = 1) {
  // 1. 基本物理傷害
  const rawAtk = attacker.atk * skillAtkMultiplier;
  let dmg = Math.max(1, rawAtk - defender.def);

  // 2. 兵種相克
  const atkType = attacker.soldierType;
  const defType = defender.soldierType;
  if (COUNTER_MATRIX[atkType] && COUNTER_MATRIX[atkType][defType]) {
    dmg *= COUNTER_MATRIX[atkType][defType];
  }

  // 3. 傷害減免 Buff
  const dmgReduceBuff = defender.effects.find(e => e.type === 'damage_reduce');
  if (dmgReduceBuff) {
    dmg *= (1 - dmgReduceBuff.value);
  }

  // 4. 無敵狀態
  const invulnBuff = defender.effects.find(e => e.type === 'invulnerable');
  if (invulnBuff) {
    dmg = 0;
  }

  dmg = Math.round(dmg);

  // 5. 扣血與死亡判定
  defender.hp = Math.max(0, defender.hp - dmg);

  // 傷害飄字
  if (dmg > 0) {
    state.effects.push({
      id: `text_${Date.now()}_${Math.random()}`,
      type: 'damage_text',
      text: `-${dmg}`,
      x: defender.x,
      y: defender.y - 15,
      color: attacker.side === 'player' ? '#eab308' : '#ef4444', // 玩家輸出黃色，敵方紅色
      duration: 800
    });
  }

  // 6. 死亡觸發廖化復活等被動
  if (defender.hp <= 0 && defender.isHero && defender.code === 'liaohua') {
    const hasPassive = defender.skills.type === 'revive_passive' && !defender.liaohuaRevived;
    if (hasPassive) {
      defender.liaohuaRevived = true;
      defender.hp = Math.round(defender.maxHp * defender.skills.value);
      defender.effects.push({ type: 'invulnerable', duration: defender.skills.duration });
      
      // 復活特效
      state.effects.push({
        id: `effect_${Date.now()}_${Math.random()}`,
        type: 'revive_ring',
        x: defender.x,
        y: defender.y,
        duration: 1000
      });
      state.logs.push(`【廖化】觸發被動：先鋒不屈！免於一死並回復生命！`);
    }
  }

  // 7. 反傷機制 (夏侯惇)
  if (dmg > 0 && defender.isHero && defender.code === 'xiahoudun') {
    const reflectBuff = defender.effects.find(e => e.type === 'reflect');
    if (reflectBuff && attacker.hp > 0) {
      const reflectDmg = Math.round(dmg * reflectBuff.value);
      attacker.hp = Math.max(0, attacker.hp - reflectDmg);
      
      state.effects.push({
        id: `text_${Date.now()}_${Math.random()}`,
        type: 'damage_text',
        text: `⚡-${reflectDmg}`,
        x: attacker.x,
        y: attacker.y - 15,
        color: '#a855f7', // 紫色反傷
        duration: 800
      });
    }
  }
}

// 施放武將主動大招
function castHeroSkill(hero, state) {
  const skill = hero.skills;
  if (!skill) return;

  state.logs.push(`★【${hero.name}】施展大招：${skill.name}！`);

  // 技能釋放特效 (繪製用)
  state.effects.push({
    id: `cast_${Date.now()}_${Math.random()}`,
    type: 'skill_cast_text',
    text: `【${hero.name}】：${skill.name}`,
    x: hero.x,
    y: hero.y - 35,
    color: hero.side === 'player' ? '#22c55e' : '#ef4444',
    duration: 1200
  });

  const aliveFriendly = state.units.filter(u => u.hp > 0 && u.side === hero.side);
  const aliveEnemy = state.units.filter(u => u.hp > 0 && u.side !== hero.side);

  switch (skill.type) {
    case 'heal_buff': {
      // 劉備：桃園結義 (全體治療 + 防禦 Buff)
      aliveFriendly.forEach(u => {
        const healAmt = Math.round(u.maxHp * skill.value);
        u.hp = Math.min(u.maxHp, u.hp + healAmt);
        u.effects.push({
          type: 'def_buff',
          value: 0.25,
          duration: skill.duration
        });
        
        // 綠色治療飄字與十字特效
        state.effects.push({
          id: `text_${Date.now()}_${Math.random()}`,
          type: 'heal_text',
          text: `+${healAmt}`,
          x: u.x,
          y: u.y - 15,
          color: '#22c55e',
          duration: 800
        });
      });
      state.effects.push({
        id: `skill_heal_ring`,
        type: 'full_screen_glow',
        color: 'rgba(34, 197, 94, 0.15)',
        duration: 800
      });
      break;
    }

    case 'damage_aoe': {
      // 關羽：青龍偃月斬 (扇形範圍物理傷害)
      // 在關羽前方劃出一道綠色刀光，傷害範圍內的敵人
      // 這裡簡化為對最近 3 個敵人造成範圍大傷害
      const sortedEnemies = [...aliveEnemy].sort((a, b) => getDistance(hero, a) - getDistance(hero, b));
      const targets = sortedEnemies.slice(0, 3);
      
      targets.forEach(t => {
        performDamage(hero, t, state, true, skill.value);
      });

      // 斬擊波特效
      state.effects.push({
        id: `slash_${Date.now()}`,
        type: 'slash_wave',
        startX: hero.x,
        startY: hero.y,
        endX: targets[0] ? targets[0].x : hero.x + 150,
        endY: targets[0] ? targets[0].y : hero.y,
        color: '#10b981',
        duration: 600
      });
      break;
    }

    case 'stun_aoe': {
      // 張飛：當陽橋怒吼 (範圍傷害 + 眩暈)
      aliveEnemy.forEach(e => {
        if (getDistance(hero, e) <= skill.range) {
          performDamage(hero, e, state, true, skill.value);
          e.effects.push({
            type: 'stun',
            duration: skill.duration
          });
        }
      });
      // 怒吼震波特效
      state.effects.push({
        id: `shockwave_${Date.now()}`,
        type: 'circle_shockwave',
        x: hero.x,
        y: hero.y,
        radius: skill.range,
        color: 'rgba(239, 68, 68, 0.4)',
        duration: 600
      });
      break;
    }

    case 'rush_invuln': {
      // 趙雲：七進七出
      // 隨機選 3 個敵方將領，並獲得無敵 3 秒
      const enemyHeroes = aliveEnemy.filter(u => u.isHero);
      const targets = enemyHeroes.length > 0 ? enemyHeroes : aliveEnemy.slice(0, 3);
      
      targets.forEach(t => {
        // 瞬移衝殺
        performDamage(hero, t, state, true, skill.value);
      });

      hero.effects.push({
        type: 'invulnerable',
        duration: skill.duration
      });

      // 銀龍穿梭特效
      state.effects.push({
        id: `dragon_rush_${Date.now()}`,
        type: 'lightning_strike_visual',
        x: hero.x,
        y: hero.y,
        color: '#e2e8f0',
        duration: 500
      });
      break;
    }

    case 'lightning_debuff': {
      // 諸葛亮：八陣圖落雷
      // 隨機 3 個敵人區域落雷，造成傷害並降攻速
      const targets = aliveEnemy.sort(() => Math.random() - 0.5).slice(0, 3);
      targets.forEach(t => {
        performDamage(hero, t, state, true, skill.value);
        t.effects.push({
          type: 'atk_spd_debuff',
          value: 0.5,
          duration: skill.duration
        });

        // 閃電特效
        state.effects.push({
          id: `lightning_${t.id}_${Date.now()}`,
          type: 'lightning_bolt',
          x: t.x,
          y: t.y,
          color: '#3b82f6',
          duration: 600
        });
      });
      break;
    }

    case 'buff_all': {
      // 曹操：短歌行 (我方全軍狂暴，提高攻速)
      aliveFriendly.forEach(u => {
        u.effects.push({
          type: 'atk_spd_buff',
          value: skill.value,
          duration: skill.duration
        });
      });
      // 全場金光特效
      state.effects.push({
        id: `buff_glow`,
        type: 'full_screen_glow',
        color: 'rgba(234, 179, 8, 0.15)',
        duration: 800
      });
      break;
    }

    case 'drain_aoe': {
      // 司馬懿：鬼神之謀 (全場吸血)
      aliveEnemy.forEach(e => {
        e.effects.push({
          type: 'drain_dot',
          value: hero.atk * skill.value,
          sourceId: hero.id,
          duration: skill.duration
        });
      });
      // 全場紫氣特效
      state.effects.push({
        id: `drain_glow`,
        type: 'full_screen_glow',
        color: 'rgba(168, 85, 247, 0.15)',
        duration: 1000
      });
      break;
    }

    case 'reflect_shield': {
      // 夏侯惇：剛烈反噬
      hero.effects.push({
        type: 'reflect',
        value: skill.value,
        duration: skill.duration
      });
      hero.effects.push({
        type: 'def_buff',
        value: 0.5,
        duration: skill.duration
      });
      // 護盾金罩特效
      state.effects.push({
        id: `shield_${hero.id}`,
        type: 'shield_dome',
        x: hero.x,
        y: hero.y,
        radius: 30,
        color: '#c084fc',
        duration: skill.duration
      });
      break;
    }

    case 'taunt_shield': {
      // 許褚：虎癡降世
      // 嘲諷敵軍，給自己護盾
      hero.effects.push({
        type: 'damage_reduce',
        value: skill.value,
        duration: skill.duration
      });
      // 強制將周圍敵軍的 target 改為許褚
      aliveEnemy.forEach(e => {
        if (getDistance(hero, e) <= 200) {
          e.targetId = hero.id;
        }
      });
      state.effects.push({
        id: `shield_${hero.id}`,
        type: 'shield_dome',
        x: hero.x,
        y: hero.y,
        radius: 35,
        color: '#eab308',
        duration: skill.duration
      });
      break;
    }

    case 'reduce_damage': {
      // 孫權：制衡天下
      aliveFriendly.forEach(u => {
        u.effects.push({
          type: 'damage_reduce',
          value: skill.value,
          duration: skill.duration
        });
      });
      // 全體藍罩特效
      state.effects.push({
        id: `sunquan_glow`,
        type: 'full_screen_glow',
        color: 'rgba(59, 130, 246, 0.15)',
        duration: 800
      });
      break;
    }

    case 'burn_aoe': {
      // 周瑜：火燒赤壁
      aliveEnemy.forEach(e => {
        e.effects.push({
          type: 'burn_dot',
          value: hero.atk * skill.value,
          duration: skill.duration
        });
      });
      // 火雨特效
      state.effects.push({
        id: `fire_rain`,
        type: 'fire_storm',
        duration: 1500
      });
      break;
    }

    case 'spread_bomb': {
      // 陸遜：火燒連營
      // 隨機選一個敵人點燃，爆炸傷害
      const target = aliveEnemy[Math.floor(Math.random() * aliveEnemy.length)];
      if (target) {
        target.effects.push({
          type: 'burn_dot',
          value: hero.atk * 0.8,
          duration: skill.duration
        });
        
        // 計時器爆破
        setTimeout(() => {
          // 3秒後對周圍 120 範圍進行大爆炸
          state.units.forEach(u => {
            if (u.hp > 0 && u.side !== hero.side && getDistance(target, u) <= 120) {
              const fakeAttacker = { atk: hero.atk, soldierType: hero.soldierType, side: hero.side };
              performDamage(fakeAttacker, u, state, true, skill.value);
            }
          });
          state.effects.push({
            id: `exp_${Date.now()}`,
            type: 'circle_shockwave',
            x: target.x,
            y: target.y,
            radius: 120,
            color: 'rgba(249, 115, 22, 0.6)',
            duration: 500
          });
        }, skill.duration);
      }
      break;
    }

    case 'charge_debuff': {
      // 孫策：霸王衝鋒
      const target = aliveEnemy[0];
      if (target) {
        // 衝到敵人身邊
        hero.x = Math.max(50, target.x - 30);
        hero.y = target.y;
        performDamage(hero, target, state, true, skill.value);
        target.effects.push({
          type: 'def_debuff',
          value: 0.40,
          duration: skill.duration
        });

        state.effects.push({
          id: `charge_dash`,
          type: 'slash_wave',
          startX: hero.x - 50,
          startY: hero.y,
          endX: hero.x,
          endY: hero.y,
          color: '#f43f5e',
          duration: 400
        });
      }
      break;
    }

    case 'leap_stun': {
      // 呂布：神鬼無雙斬 (跳斬+大範圍暈眩)
      const centerEnemy = aliveEnemy[Math.floor(aliveEnemy.length / 2)];
      if (centerEnemy) {
        hero.x = centerEnemy.x;
        hero.y = centerEnemy.y;

        aliveEnemy.forEach(e => {
          if (getDistance(hero, e) <= 180) {
            performDamage(hero, e, state, true, skill.value);
            e.effects.push({
              type: 'stun',
              duration: skill.duration
            });
          }
        });

        // 巨型地裂擊特效
        state.effects.push({
          id: `shatter_${Date.now()}`,
          type: 'circle_shockwave',
          x: hero.x,
          y: hero.y,
          radius: 180,
          color: 'rgba(127, 29, 29, 0.7)',
          duration: 800
        });
      }
      break;
    }

    case 'charm': {
      // 魅惑敵方武將為己方戰鬥 5 秒
      const enemyHeroes = aliveEnemy.filter(u => u.isHero);
      const target = enemyHeroes.length > 0 ? enemyHeroes[0] : aliveEnemy[0];
      if (target) {
        target.side = hero.side; // 改判陣營！
        target.targetId = null; // 重置目標

        state.effects.push({
          id: `charm_heart_${target.id}`,
          type: 'heart_love',
          x: target.x,
          y: target.y - 20,
          duration: skill.duration
        });

        // 5秒後改回
        setTimeout(() => {
          if (target && target.hp > 0) {
            target.side = hero.side === 'player' ? 'enemy' : 'player';
            target.targetId = null;
          }
        }, skill.duration);
      }
      break;
    }

    default:
      break;
  }
}
