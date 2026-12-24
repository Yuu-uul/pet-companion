// ===== 宠物状态 =====
const petState = { hunger: 70, mood: 80, energy: 60, mode: 'idle' };
let dietRecords = [];

const petEl = document.getElementById('pet');
const bubbleEl = document.getElementById('pet-bubble');
const hungerBar = document.getElementById('hunger-bar');
const moodBar = document.getElementById('mood-bar');
const energyBar = document.getElementById('energy-bar');

const foodImageInput = document.getElementById('food-image-input');
const analyzeFoodBtn = document.getElementById('analyze-food-btn');
const foodPreview = document.getElementById('food-preview');
const foodResult = document.getElementById('food-result');
const recognitionCard = document.getElementById('recognition-card');
const totalCalorieChip = document.getElementById('total-calorie-chip');
const foodItemsList = document.getElementById('food-items-list');
const dietList = document.getElementById('diet-list');
const dietTotal = document.getElementById('diet-total');

let selectedFoodImage = null;

// ===== 本地存储 =====
function loadState() {
  const savedPet = localStorage.getItem('petState');
  if (savedPet) Object.assign(petState, JSON.parse(savedPet));

  const savedDiet = localStorage.getItem('dietRecords');
  if (savedDiet) {
    const data = JSON.parse(savedDiet);
    // 只保留今天的记录
    const today = new Date().toDateString();
    dietRecords = data.filter(r => r.date === today);
  }
  renderDiet();
  updateUI();
}

function saveState() {
  localStorage.setItem('petState', JSON.stringify(petState));
  localStorage.setItem('dietRecords', JSON.stringify(dietRecords));
}

function updateUI() {
  hungerBar.value = petState.hunger;
  moodBar.value = petState.mood;
  energyBar.value = petState.energy;
  petEl.className = 'pet ' + petState.mode;
}

// ===== 食物识别（本地关键词模拟）=====
const foodRules = [
  { name: '轻食沙拉', keywords: ['沙拉', '轻食', 'salad'], calories: 150, emoji: '🥗' },
  { name: '鸡胸肉', keywords: ['鸡胸', 'chicken'], calories: 165, emoji: '🍗' },
  { name: '杂粮饭', keywords: ['杂粮', '糙米'], calories: 180, emoji: '🍚' },
  { name: '米饭', keywords: ['米饭', '饭', 'rice'], calories: 200, emoji: '🍚' },
  { name: '面条', keywords: ['面', '粉', 'noodle'], calories: 280, emoji: '🍜' },
  { name: '汉堡', keywords: ['汉堡', 'burger'], calories: 450, emoji: '🍔' },
  { name: '披萨', keywords: ['披萨', 'pizza'], calories: 500, emoji: '🍕' },
  { name: '蛋糕', keywords: ['蛋糕', 'cake', '甜点'], calories: 350, emoji: '🍰' },
  { name: '水果', keywords: ['苹果', '香蕉', '水果', 'apple'], calories: 90, emoji: '🍎' },
  { name: '蔬菜', keywords: ['菜', '蔬菜'], calories: 120, emoji: '🥬' },
  { name: '肉类', keywords: ['鸡', '鸭', '牛', '猪', '肉', 'steak'], calories: 380, emoji: '🍖' },
  { name: '奶茶', keywords: ['奶茶', '饮料', 'tea'], calories: 300, emoji: '🧋' }
];

function estimateFood(fileName) {
  const lower = fileName.toLowerCase();
  for (const food of foodRules) {
    if (food.keywords.some(k => lower.includes(k))) return food;
  }
  return { name: '未知食物', calories: 220, emoji: '🍽️' };
}

// ===== 图片上传 =====
foodImageInput.addEventListener('change', () => {
  const file = foodImageInput.files[0];
  if (!file) return;
  selectedFoodImage = file;

  const reader = new FileReader();
  reader.onload = e => {
    foodPreview.src = e.target.result;
    foodPreview.style.display = 'block';
  };
  reader.readAsDataURL(file);

  foodResult.textContent = '图片已上传，点击按钮让小狐狸一起吃。';
  recognitionCard.hidden = true;
});

// ===== 宠物吃食物 =====
analyzeFoodBtn.addEventListener('click', () => {
  if (!selectedFoodImage) {
    foodResult.textContent = '请先拍照或选择一张食物图片。';
    return;
  }

  analyzeFoodBtn.disabled = true;
  analyzeFoodBtn.textContent = '小狐狸正在吃...';

  const food = estimateFood(selectedFoodImage.name);

  petState.mode = 'eating';
  petState.hunger = Math.min(100, petState.hunger + 18);
  petState.mood = Math.min(100, petState.mood + 8);
  petState.energy = Math.min(100, petState.energy + 5);
  bubbleEl.textContent = `唔！我在吃${food.name}！`;
  updateUI();

  // 显示识别卡片
  totalCalorieChip.textContent = food.calories + ' kcal';
  foodItemsList.innerHTML = `
    <div class="food-item">
      <span>${food.emoji} ${food.name}</span>
      <span class="cal">约 ${food.calories} kcal</span>
    </div>
  `;
  recognitionCard.hidden = false;
  foodResult.textContent = '';

  // 写入饮食记录
  dietRecords.push({
    name: food.name,
    emoji: food.emoji,
    calories: food.calories,
    time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    date: new Date().toDateString()
  });
  saveState();
  renderDiet();

  setTimeout(() => {
    petState.mode = 'idle';
    bubbleEl.textContent = '吃饱啦，继续陪你~';
    updateUI();
    analyzeFoodBtn.disabled = false;
    analyzeFoodBtn.textContent = '让宠物吃这张食物';
  }, 3000);
});

// ===== 渲染今日饮食 =====
function renderDiet() {
  if (dietRecords.length === 0) {
    dietList.innerHTML = '<p class="empty-tip">今天还没有记录哦</p>';
    dietTotal.textContent = '总计: 0 kcal';
    return;
  }

  const total = dietRecords.reduce((sum, r) => sum + r.calories, 0);
  dietTotal.textContent = `总计: ${total} kcal`;
  dietList.innerHTML = dietRecords.map(r => `
    <div class="diet-item">
      <span>${r.emoji} ${r.name} <small>${r.time}</small></span>
      <span class="cal">${r.calories} kcal</span>
    </div>
  `).join('');
}

// ===== 热量计算器 =====
const toggleCalcBtn = document.getElementById('toggle-calc-btn');
const calcBody = document.getElementById('calc-body');
const calcBtn = document.getElementById('calc-btn');
const calcResult = document.getElementById('calc-result');

toggleCalcBtn.addEventListener('click', () => {
  calcBody.hidden = !calcBody.hidden;
  toggleCalcBtn.textContent = calcBody.hidden
    ? '🧮 计算我的减脂热量目标'
    : '收起计算器';
});

calcBtn.addEventListener('click', () => {
  const gender = document.getElementById('calc-gender').value;
  const age = parseFloat(document.getElementById('calc-age').value);
  const height = parseFloat(document.getElementById('calc-height').value);
  const weight = parseFloat(document.getElementById('calc-weight').value);
  const activity = parseFloat(document.getElementById('calc-activity').value);

  if (!age || !height || !weight || age <= 0 || height <= 0 || weight <= 0) {
    alert('请完整且正确地填写年龄、身高和体重哦！');
    return;
  }

  // Mifflin-St Jeor 公式
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  const tdee = bmr * activity;
  const target = Math.max(tdee - 400, bmr); // 缺口400，但不低于基础代谢

  document.getElementById('res-bmr').textContent = Math.round(bmr);
  document.getElementById('res-tdee').textContent = Math.round(tdee);
  document.getElementById('res-target').textContent = Math.round(target);
  calcResult.hidden = false;

  bubbleEl.textContent = `每天吃 ${Math.round(target)} 大卡就能健康瘦下来~`;
  petEl.classList.remove('happy');
  void petEl.offsetWidth;
  petEl.classList.add('happy');
});

// ===== 同步按钮 =====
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

document.querySelectorAll('.sync-panel button').forEach(btn => {
  btn.addEventListener('click', () => {
    actions[btn.dataset.action]();
    saveState();
    updateUI();
    setTimeout(() => {
      petState.mode = 'idle';
      updateUI();
    }, 3000);
  });
});

// ===== 点击宠物互动 =====
petEl.addEventListener('click', () => {
  petState.mood = Math.min(100, petState.mood + 2);
  bubbleEl.textContent = '嘿嘿，被你摸到啦~';
  saveState();
  updateUI();
  setTimeout(() => { bubbleEl.textContent = '我在这儿陪着你~'; }, 2000);
});

// ===== 状态自然衰减 =====
setInterval(() => {
  petState.hunger = Math.max(0, petState.hunger - 1);
  petState.mood = Math.max(0, petState.mood - 0.5);
  saveState();
  updateUI();
}, 10000);

// ===== 定位 + 天气 =====
function getEnvInfo() {
  const locText = document.getElementById('location-text');
  const tempText = document.getElementById('temp-text');

  if (!navigator.geolocation) {
    locText.textContent = '浏览器不支持定位';
    return;
  }

  navigator.geolocation.getCurrentPosition(
    pos => {
      const { latitude, longitude } = pos.coords;
      locText.textContent = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;

      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m`)
        .then(res => res.json())
        .then(data => { tempText.textContent = data.current.temperature_2m + '°C'; })
        .catch(() => { tempText.textContent = '获取失败'; });
    },
    () => {
      locText.textContent = '定位被拒绝，请允许浏览器获取位置';
      tempText.textContent = '--';
    }
  );
}

loadState();
getEnvInfo();
