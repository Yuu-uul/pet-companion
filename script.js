// 宠物状态
const petState = {
  hunger: 70,
  mood: 80,
  energy: 60,
  mode: 'idle'
};

const petEl = document.getElementById('pet');
const bubbleEl = document.getElementById('pet-bubble');
const hungerBar = document.getElementById('hunger-bar');
const moodBar = document.getElementById('mood-bar');
const energyBar = document.getElementById('energy-bar');

const foodImageInput = document.getElementById('food-image-input');
const analyzeFoodBtn = document.getElementById('analyze-food-btn');
const foodPreview = document.getElementById('food-preview');
const foodResult = document.getElementById('food-result');

let selectedFoodImage = null;

// 读取本地保存状态
function loadState() {
  const saved = localStorage.getItem('petState');
  if (saved) {
    Object.assign(petState, JSON.parse(saved));
  }
  updateUI();
}

function saveState() {
  localStorage.setItem('petState', JSON.stringify(petState));
}

function updateUI() {
  hungerBar.value = petState.hunger;
  moodBar.value = petState.mood;
  energyBar.value = petState.energy;
  petEl.className = 'pet ' + petState.mode;
}

// 内置简易食物热量估算
// 后续可以替换成真实图片识别 API
const foodRules = [
  {
    name: '米饭',
    keywords: ['米饭', '饭', 'rice'],
    calories: 200,
    emoji: '🍚'
  },
  {
    name: '面条',
    keywords: ['面', '粉', 'noodle', 'ramen'],
    calories: 280,
    emoji: '🍜'
  },
  {
    name: '汉堡',
    keywords: ['汉堡', 'burger'],
    calories: 450,
    emoji: '🍔'
  },
  {
    name: '披萨',
    keywords: ['披萨', 'pizza'],
    calories: 500,
    emoji: '🍕'
  },
  {
    name: '蛋糕',
    keywords: ['蛋糕', 'cake', '甜点'],
    calories: 350,
    emoji: '🍰'
  },
  {
    name: '水果',
    keywords: ['苹果', '香蕉', '水果', 'apple', 'banana'],
    calories: 90,
    emoji: '🍎'
  },
  {
    name: '蔬菜',
    keywords: ['菜', '蔬菜', '沙拉', 'salad'],
    calories: 120,
    emoji: '🥗'
  },
  {
    name: '肉类',
    keywords: ['鸡', '鸭', '牛', '猪', '肉', 'steak', 'chicken'],
    calories: 380,
    emoji: '🍖'
  },
  {
    name: '奶茶',
    keywords: ['奶茶', '饮料', 'milk tea'],
    calories: 300,
    emoji: '🧋'
  }
];

function estimateFoodFromFileName(fileName) {
  const lowerName = fileName.toLowerCase();

  for (const food of foodRules) {
    const matched = food.keywords.some(keyword => lowerName.includes(keyword));
    if (matched) {
      return food;
    }
  }

  return {
    name: '未知食物',
    calories: 220,
    emoji: '🍽️'
  };
}

// 显示食物图片
function showFoodPreview(file) {
  if (!file) return;

  selectedFoodImage = file;

  const reader = new FileReader();
  reader.onload = function(e) {
    foodPreview.src = e.target.result;
    foodPreview.style.display = 'block';
  };
  reader.readAsDataURL(file);

  foodResult.textContent = '图片已上传，点击按钮让小狐狸一起吃。';
}

// 宠物吃食物动画 + 热量计算
function petEatFood() {
  if (!selectedFoodImage) {
    foodResult.textContent = '请先拍照或选择一张食物图片。';
    return;
  }

  const food = estimateFoodFromFileName(selectedFoodImage.name);

  petState.mode = 'eating';
  petState.hunger = Math.min(100, petState.hunger + 18);
  petState.mood = Math.min(100, petState.mood + 8);
  petState.energy = Math.min(100, petState.energy + 5);

  bubbleEl.textContent = `唔！我在吃${food.name}！`;

  foodResult.innerHTML = `
    ${food.emoji} 识别结果：${food.name}<br>
    🔥 估算热量：约 ${food.calories} kcal<br>
    🦊 小狐狸已经陪你一起吃完啦！
  `;

  saveState();
  updateUI();

  setTimeout(() => {
    petState.mode = 'idle';
    bubbleEl.textContent = '吃饱啦，继续陪你~';
    updateUI();
  }, 3000);
}

// 同步动作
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

// 绑定同步按钮
document.querySelectorAll('.sync-panel button').forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    actions[action]();
    saveState();
    updateUI();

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

// 食物上传按钮事件
foodImageInput.addEventListener('change', () => {
  const file = foodImageInput.files[0];
  showFoodPreview(file);
});

analyzeFoodBtn.addEventListener('click', petEatFood);

// 状态自然衰减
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
