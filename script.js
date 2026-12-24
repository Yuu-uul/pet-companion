// ===================== 基础状态 =====================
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

// ===================== 本地存储 =====================
function loadState() {
  const savedPet = localStorage.getItem('petState');
  if (savedPet) Object.assign(petState, JSON.parse(savedPet));

  const savedDiet = localStorage.getItem('dietRecords');
  if (savedDiet) {
    const data = JSON.parse(savedDiet);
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

// ===================== 食物识别 =====================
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

// ===================== 图片上传 =====================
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

// ===================== 宠物吃食物 =====================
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

  totalCalorieChip.textContent = food.calories + ' kcal';
  foodItemsList.innerHTML = `
    <div class="food-item">
      <span>${food.emoji} ${food.name}</span>
      <span class="cal">约 ${food.calories} kcal</span>
    </div>
  `;
  recognitionCard.hidden = false;
  foodResult.textContent = '';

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

// ===================== 渲染今日饮食 =====================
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

// ===================== 热量计算器 =====================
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
  const target = Math.max(tdee - 400, bmr);

  document.getElementById('res-bmr').textContent = Math.round(bmr);
  document.getElementById('res-tdee').textContent = Math.round(tdee);
  document.getElementById('res-target').textContent = Math.round(target);
  calcResult.hidden = false;

  // 保存目标，供聊天读取
  localStorage.setItem('fatTarget', Math.round(target));

  bubbleEl.textContent = `每天吃 ${Math.round(target)} 大卡就能健康瘦下来~`;
  petEl.classList.remove('happy');
  void petEl.offsetWidth;
  petEl.classList.add('happy');
});

// ===================== 同步按钮 =====================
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

// ===================== 点击宠物互动 =====================
petEl.addEventListener('click', () => {
  petState.mood = Math.min(100, petState.mood + 2);
  bubbleEl.textContent = '嘿嘿，被你摸到啦~';
  saveState();
  updateUI();
  setTimeout(() => { bubbleEl.textContent = '我在这儿陪着你~'; }, 2000);
});

// ===================== 状态自然衰减 =====================
setInterval(() => {
  petState.hunger = Math.max(0, petState.hunger - 1);
  petState.mood = Math.max(0, petState.mood - 0.5);
  saveState();
  updateUI();
}, 10000);

// ===================== 聊天 + 语音陪伴 =====================
const chatBox = document.getElementById('chat-box');
const chatInput = document.getElementById('chat-input');
const chatSendBtn = document.getElementById('chat-send-btn');
const voiceInputBtn = document.getElementById('voice-input-btn');
const voiceToggleBtn = document.getElementById('voice-toggle-btn');
const voiceStatus = document.getElementById('voice-status');

let voiceEnabled = true;
let recognition = null;

// 添加消息
function addMessage(text, from) {
  const div = document.createElement('div');
  div.className = 'msg ' + (from === 'pet' ? 'pet-msg' : 'user-msg');
  div.innerHTML = `
    <span class="avatar">${from === 'pet' ? '🦊' : '🙋'}</span>
    <span class="text">${text}</span>
  `;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// 语音合成（小狐狸开口说话）
function petSpeak(text) {
  if (!voiceEnabled || !window.speechSynthesis) return;

  const cleanText = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '');

  speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(cleanText);
  utter.lang = 'zh-CN';
  utter.rate = 1.05;
  utter.pitch = 1.25;
  utter.volume = 1;

  const voices = speechSynthesis.getVoices();
  const zhVoice = voices.find(v => v.lang.startsWith('zh') && /female|xiaoxiao|yunxi|ting/i.test(v.name))

               || voices.find(v => v.lang.startsWith('zh'));
  if (zhVoice) utter.voice = zhVoice;

  speechSynthesis.speak(utter);
}

// 对话引擎
function getReply(input) {
  const text = input.trim().toLowerCase();

  if (/^(你好|hi|hello|嗨|在吗|在不在)/.test(text)) {
    return '你好呀！我一直在这儿等你，今天过得怎么样？';
  }

  if (/(难过|伤心|哭|烦|焦虑|压力|崩溃|不开心|emo)/.test(text)) {
    petState.mood = Math.min(100, petState.mood + 5);
    saveState(); updateUI();
    return '抱抱你，别一个人扛着。想说的话都可以讲给我听，我哪儿也不去，就趴在这儿陪你。';
  }

  if (/(开心|高兴|哈哈|太好了|棒|喜欢|爱你)/.test(text)) {
    petState.mood = Math.min(100, petState.mood + 8);
    saveState(); updateUI();
    return '嘿嘿，你开心我也开心！尾巴都摇起来啦~';
  }

  if (/(累|困|想睡|熬夜|睡不着)/.test(text)) {
    return '辛苦啦，早点休息吧。你睡我也睡，明天精神满满再一起加油！';
  }

  if (/(减肥|减脂|瘦|热量|卡路里|体重|胖)/.test(text)) {
    const total = dietRecords.reduce((s, r) => s + r.calories, 0);
    const target = localStorage.getItem('fatTarget');
    let reply = '减脂这件事别太急，慢慢来才稳。';
    if (target) {
      reply += `你今天已经吃了 ${total} 大卡，目标是 ${target} 大卡，`;
      reply += total > target
        ? '稍微超了一点，明天补回来就好，别有负担。'
        : `还有 ${target - total} 大卡的额度，控制得住！`;
    } else {
      reply += '你可以先点上面的「计算我的减脂热量目标」，算出自己的每日额度，我再帮你盯着。';
    }
    return reply;
  }

  if (/(吃了|吃什么|吃了什么|今天吃|饮食|记录)/.test(text)) {
    if (dietRecords.length === 0) {
      return '你今天还没记录过饮食呢。拍张食物的照片发给我，我陪你一起吃，顺便帮你算算热量~';
    }
    const total = dietRecords.reduce((s, r) => s + r.calories, 0);
    const names = dietRecords.map(r => r.emoji + r.name).join('、');
    return `你今天吃了：${names}，一共 ${total} 大卡。记录得挺认真的，继续保持！`;
  }

  if (/(天气|温度|冷|热|下雨|穿什么)/.test(text)) {
    const temp = document.getElementById('temp-text').textContent;
    if (temp.includes('°C')) {
      const t = parseFloat(temp);
      if (t >= 30) return `现在 ${temp}，有点热了，记得多喝水，别中暑。`;
      if (t <= 15) return `现在 ${temp}，有点凉，多穿一件，别着凉。`;
      return `现在 ${temp}，温度挺舒服的，适合出去走走~`;
    }
    return '我还没拿到你当地的温度呢，允许一下浏览器定位我就能告诉你了。';
  }

  if (/(状态|饱食|心情|能量|你怎么样|你好吗)/.test(text)) {
    return `我现在饱食度 ${Math.round(petState.hunger)}，心情值 ${Math.round(petState.mood)}，能量值 ${Math.round(petState.energy)}。有你在，心情一直不错~`;
  }

  if (/(加油|坚持|放弃|不想|做不到|好难)/.test(text)) {
    petState.mood = Math.min(100, petState.mood + 6);
    saveState(); updateUI();
    return '别急着否定自己。你已经坚持到今天了，这本身就很了不起。我陪着你，一天一天来。';
  }

  if (/(学习|作业|考试|上班|工作|写)/.test(text)) {
    return '专注的时候我不吵你，就安安静静趴在你旁边。需要休息了再叫我~';
  }

  if (/(运动|跑步|健身|锻炼|走路)/.test(text)) {
    petState.energy = Math.max(0, petState.energy - 5);
    petState.mood = Math.min(100, petState.mood + 8);
    saveState(); updateUI();
    return '运动完感觉是不是轻松多了？我陪你一起跑，尾巴都摇起来了！';
  }

  if (/(你是谁|你叫|名字|多大)/.test(text)) {
    return '我是你的小狐狸，一只会陪你吃饭、睡觉、学习的电子宠物。你摸我一下我会很开心的~';
  }

  if (/(谢谢|感谢|辛苦)/.test(text)) {
    return '不客气呀，能陪着你就是我最开心的事~';
  }

  if (/(再见|拜拜|晚安|睡了)/.test(text)) {
    petState.mode = 'sleeping';
    saveState(); updateUI();
    setTimeout(() => { petState.mode = 'idle'; updateUI(); }, 5000);
    return '晚安，做个好梦。我就在这儿，明天见~';
  }

  const fallbacks = [
    '嗯嗯，我在听呢，你继续说~',
    '原来是这样，我记住了。',
    '虽然我不太懂，但我会一直陪着你。',
    '你说的话我都认真听着呢，还有别的想说的吗？',
    '嗯！我懂你的意思，别担心。'
  ];
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}

// 发送消息
function sendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;

  addMessage(text, 'user');
  chatInput.value = '';

  setTimeout(() => {
    const reply = getReply(text);
    addMessage(reply, 'pet');
    petSpeak(reply);

    petEl.classList.remove('happy');
    void petEl.offsetWidth;
    petEl.classList.add('happy');
  }, 400);
}

chatSendBtn.addEventListener('click', sendMessage);
chatInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') sendMessage();
});

// 语音识别
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = 'zh-CN';
  recognition.continuous = false;
  recognition.interimResults = true;

  recognition.onstart = () => {
    voiceInputBtn.classList.add('listening');
    voiceInputBtn.textContent = '🎤 正在听...';
    voiceStatus.textContent = '请说话，我听着呢~';
  };

  recognition.onresult = e => {
    const transcript = e.results[0][0].transcript;
    chatInput.value = transcript;
    voiceStatus.textContent = '识别中：' + transcript;
    if (e.results[0].isFinal) sendMessage();
  };

  recognition.onerror = e => {
    voiceStatus.textContent = '识别失败：' + e.error + '（请检查麦克风权限）';
  };

  recognition.onend = () => {
    voiceInputBtn.classList.remove('listening');
    voiceInputBtn.textContent = '🎤 语音输入';
    setTimeout(() => { voiceStatus.textContent = ''; }, 2500);
  };

  voiceInputBtn.addEventListener('click', () => {
    if (voiceInputBtn.classList.contains('listening')) {
      recognition.stop();
    } else {
      try { recognition.start(); } catch (err) { /* 忽略重复启动 */ }
    }
  });
} else {
  voiceInputBtn.disabled = true;
  voiceInputBtn.textContent = '🎤 浏览器不支持语音输入';
  voiceStatus.textContent = '建议用 Chrome 或 Edge 浏览器';
}

// 语音开关
voiceToggleBtn.addEventListener('click', () => {
  voiceEnabled = !voiceEnabled;
  voiceToggleBtn.textContent = voiceEnabled ? '🔊 语音：开' : '🔇 语音：关';
  if (!voiceEnabled) speechSynthesis.cancel();
});

if (window.speechSynthesis) {
  speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices();
}

// ===================== 环境信息 =====================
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

// ===================== 初始化 =====================
loadState();
getEnvInfo();
