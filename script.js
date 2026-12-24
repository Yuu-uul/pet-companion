document.addEventListener('DOMContentLoaded', () => {
  // --- DOM 元素获取 ---
  const petEl = document.getElementById('pet');
  const bubbleEl = document.getElementById('pet-bubble');
  
  // 计算器相关
  const toggleCalcBtn = document.getElementById('toggle-calc-btn');
  const calcBody = document.getElementById('calc-body');
  const calcBtn = document.getElementById('calc-btn');
  const calcResult = document.getElementById('calc-result');

  // --- 1. 热量计算器逻辑 ---
  toggleCalcBtn.addEventListener('click', () => {
    calcBody.hidden = !calcBody.hidden;
    toggleCalcBtn.textContent = calcBody.hidden ? '🧮 计算我的减脂热量目标' : '收起计算器';
  });

  calcBtn.addEventListener('click', () => {
    const gender = document.getElementById('calc-gender').value;
    const age = parseFloat(document.getElementById('calc-age').value);
    const height = parseFloat(document.getElementById('calc-height').value);
    const weight = parseFloat(document.getElementById('calc-weight').value);
    const activity = parseFloat(document.getElementById('calc-activity').value);

    // 表单校验
    if (!age || !height || !weight || age <= 0 || height <= 0 || weight <= 0) {
      alert('请完整且正确地填写年龄、身高和体重哦！');
      return;
    }

    // Mifflin-St Jeor 公式计算 BMR
    let bmr = 0;
    if (gender === 'male') {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }

    // 计算 TDEE
    const tdee = bmr * activity;
    
    // 减脂建议：制造 400 kcal 的热量缺口，且不能低于基础代谢
    const fatLossTarget = Math.max(tdee - 400, bmr); 

    // 渲染结果
    document.getElementById('res-bmr').textContent = Math.round(bmr);
    document.getElementById('res-tdee').textContent = Math.round(tdee);
    document.getElementById('res-target').textContent = Math.round(fatLossTarget);
    
    calcResult.hidden = false;

    // 宠物互动反馈
    bubbleEl.textContent = `算出来啦！你每天吃 ${Math.round(fatLossTarget)} 大卡就能健康瘦下来~`;
    petEl.classList.remove('happy');
    void petEl.offsetWidth; // 触发重绘以重新播放动画
    petEl.classList.add('happy');
  });

  // --- 2. 基础同步操作逻辑 ---
  const syncBtns = document.querySelectorAll('.sync-panel button');
  const actionTexts = {
    eat: '干饭人干饭魂，多吃不胖！',
    sleep: '晚安，做个好梦~',
    study: '学习辛苦啦，加油！',
    exercise: '燃烧吧卡路里！'
  };

  syncBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const action = e.target.getAttribute('data-action');
      bubbleEl.textContent = actionTexts[action] || '收到你的状态啦~';
      petEl.classList.remove('happy');
      void petEl.offsetWidth;
      petEl.classList.add('happy');
    });
  });
});
