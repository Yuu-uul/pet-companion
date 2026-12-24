// 宠物状态数据模型
const petState = {
  hunger: 70,
  mood: 80,
  energy: 60,
  mode: 'idle' // idle / eating / sleeping / happy
};

const petEl = document.getElementById('pet');
const bubbleEl = document.getElementById('pet-bubble');
const hungerBar = document.getElementById('hunger-bar');
const moodBar = document.getElementById('mood-bar');
const energyBar = document.getElementById('energy-bar');

// 从 localStorage 恢复状态（刷新不丢失）
function loadState() {
  const saved = localStorage.getItem('petState');
  if (saved) Object.assign(petState, JSON.parse(saved));
  updateUI();
}

function saveState() {
  localStorage.setItem('petState', JSON.stringify(petState));
}

// 更新界面
function updateUI() {
  hungerBar.value = petState.hunger;
  moodBar.value = petState.mood;
  energyBar.value = petState.energy;
  petEl.className = 'pet ' + petState.mode;
}

// 同步动作：你做什么，宠物跟着做什么
const actions = {
  eat: () => {
    petState.mode = 'eating';
    petState.hunger = Math.min(100, petState.hunger + 20);
    petState.mood = Math.min(100, petState.mood + 5);
    bubbleEl.textContent = '哇，我也一起吃！好香~';
  },
  sleep: () => {
    petState.mode = 'sleeping';
    petState.energy = Math.min(100, petState.energy + 30);
    bubbleEl.textContent = '晚安，蜷成一团陪你睡~';
  },
  study: () => {
    petState.mode = 'idle';
    petState.mood = Math.min(100, petState.mood + 3);
    bubbleEl.textContent = '加油呀，我趴在这儿陪你！';
  },
  exercise: () => {
    petState.mode = 'happy';
    petState.energy = Math.max(0, petState.energy - 10);
    petState.mood = Math.min(100, petState.mood + 10);
    bubbleEl.textContent = '跑起来！我尾巴都摇起来了！';
  }
};

// 绑定按钮
document.querySelectorAll('.sync-panel button').forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    actions[action]();
    saveState();
    updateUI();
    // 3秒后恢复默认状态
    setTimeout(() => {
      petState.mode = 'idle';
      updateUI();
    }, 3000);
  });
});

// 点击宠物互动
petEl.addEventListener('click', () => {
  petState.mood = Math.min(100, petState.mood + 2);
  bubbleEl.textContent = '嘿嘿，被你摸到啦~';
  saveState();
  updateUI();
  setTimeout(() => {
    bubbleEl.textContent = '我在这儿陪着你~';
  }, 2000);
});

// 状态自然衰减（模拟真实宠物）
setInterval(() => {
  petState.hunger = Math.max(0, petState.hunger - 1);
  petState.mood = Math.max(0, petState.mood - 0.5);
  saveState();
  updateUI();
}, 10000);

// 定位 + 天气温度
function getEnvInfo() {
  const locText = document.getElementById('location-text');
  const tempText = document.getElementById('temp-text');

  if (!navigator.geolocation) {
    locText.textContent = '浏览器不支持定位';
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      locText.textContent = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;

      // 用 Open-Meteo 免费天气API（无需key），根据经纬度查温度
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m`)
        .then(res => res.json())
        .then(data => {
          tempText.textContent = data.current.temperature_2m + '°C';
        })
        .catch(() => {
          tempText.textContent = '获取失败';
        });
    },
    () => {
      locText.textContent = '定位被拒绝，请允许浏览器获取位置';
      tempText.textContent = '--';
    }
  );
}

loadState();
getEnvInfo();
