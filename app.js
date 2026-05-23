const DB_KEY = "personal-growth-rpg-db-v1";

const attributeLabels = {
  strength: "力量",
  stamina: "耐力",
  focus: "专注",
  discipline: "自律",
  recovery: "恢复",
  wisdom: "悟性"
};

const BODY_METRICS_KEY = "personalGrowth.bodyMetrics.v1";

const DEFAULT_BODY_METRICS = [
  { id: "weight", name: "体重", unit: "kg", enabled: true, order: 10, targetValue: null },
  { id: "waist", name: "腰围", unit: "cm", enabled: true, order: 20, targetValue: null },
  { id: "hips", name: "臀围", unit: "cm", enabled: true, order: 30, targetValue: null },
  { id: "chest", name: "胸围", unit: "cm", enabled: true, order: 40, targetValue: null },
  { id: "shoulder", name: "肩宽", unit: "cm", enabled: true, order: 50, targetValue: null },
  { id: "thigh", name: "大腿围", unit: "cm", enabled: true, order: 60, targetValue: null },
  { id: "calf", name: "小腿围", unit: "cm", enabled: true, order: 70, targetValue: null },
  { id: "bodyFat", name: "体脂率", unit: "%", enabled: true, order: 80, targetValue: null }
];

const titles = [
  { level: 1, name: "初入修行者" },
  { level: 2, name: "见习修行者" },
  { level: 4, name: "体能学徒" },
  { level: 7, name: "晨光勇者" },
  { level: 10, name: "自律骑士" }
];

function createDefaultState() {
  return {
    player: {
      level: 1,
      title: "初入修行者",
      xp: 0,
      xpToNextLevel: 100,
      streakDays: 0,
      todayCompleted: 0,
      attributes: {
        strength: 6,
        stamina: 6,
        focus: 5,
        discipline: 5,
        recovery: 5,
        wisdom: 4
      }
    },
    skills: [
      {
        id: "skill-physique",
        name: "体能修炼手册",
        attribute: "stamina",
        description: "通过运动、拉伸和恢复训练提升身体基础。",
        level: 1,
        xp: 0,
        xpToNext: 80
      },
      {
        id: "skill-discipline",
        name: "自律入门书",
        attribute: "discipline",
        description: "通过稳定完成任务提升行动稳定性。",
        level: 1,
        xp: 0,
        xpToNext: 80
      }
    ],
    tasks: [
      {
        id: "daily-stretch",
        title: "晨间拉伸 10 分钟",
        type: "daily",
        skillId: "skill-physique",
        xp: 20,
        completed: false
      },
      {
        id: "daily-walk",
        title: "快走 20 分钟",
        type: "daily",
        skillId: "skill-physique",
        xp: 35,
        completed: false
      },
      {
        id: "main-body-base",
        title: "完成本周 3 次基础训练",
        type: "main",
        skillId: "skill-physique",
        xp: 90,
        completed: false
      },
      {
        id: "side-water",
        title: "今天喝够 6 杯水",
        type: "side",
        skillId: "skill-discipline",
        xp: 15,
        completed: false
      }
    ]
  };
}

let state = loadDatabase();
let activeTab = "daily";
let editingTaskId = null;
let editingSkillId = null;
let bodyMetricsState = loadBodyMetricsState();
let editingRecordId = null;
let editingMetricId = null;

const elements = {
  playerLevel: document.querySelector("#playerLevel"),
  playerTitle: document.querySelector("#playerTitle"),
  streakDays: document.querySelector("#streakDays"),
  xpText: document.querySelector("#xpText"),
  xpFill: document.querySelector("#xpFill"),
  todayCompleted: document.querySelector("#todayCompleted"),
  skillCount: document.querySelector("#skillCount"),
  attributeGrid: document.querySelector("#attributeGrid"),
  skillList: document.querySelector("#skillList"),
  taskList: document.querySelector("#taskList"),
  tabButtons: document.querySelectorAll(".tab-button"),
  rewardModal: document.querySelector("#rewardModal"),
  rewardTaskName: document.querySelector("#rewardTaskName"),
  rewardLines: document.querySelector("#rewardLines"),
  closeRewardButton: document.querySelector("#closeRewardButton"),
  taskModal: document.querySelector("#taskModal"),
  taskForm: document.querySelector("#taskForm"),
  taskTitleInput: document.querySelector("#taskTitleInput"),
  taskXpInput: document.querySelector("#taskXpInput"),
  taskSkillSelect: document.querySelector("#taskSkillSelect"),
  openTaskButton: document.querySelector("#openTaskButton"),
  closeTaskButton: document.querySelector("#closeTaskButton"),
  taskModalTitle: document.querySelector("#taskModalTitle"),
  skillModal: document.querySelector("#skillModal"),
  skillForm: document.querySelector("#skillForm"),
  skillModalTitle: document.querySelector("#skillModalTitle"),
  skillNameInput: document.querySelector("#skillNameInput"),
  skillAttributeSelect: document.querySelector("#skillAttributeSelect"),
  skillDescInput: document.querySelector("#skillDescInput"),
  skillEditorList: document.querySelector("#skillEditorList"),
  openSkillButton: document.querySelector("#openSkillButton"),
  openSkillButtonInline: document.querySelector("#openSkillButtonInline"),
  closeSkillButton: document.querySelector("#closeSkillButton"),
  resetDataButton: document.querySelector("#resetDataButton"),

  metricsGrid: document.querySelector("#metricsGrid"),
  recordsListContent: document.querySelector("#recordsListContent"),
  openRecordButton: document.querySelector("#openRecordButton"),
  openMetricMgmtButton: document.querySelector("#openMetricMgmtButton"),
  recordModal: document.querySelector("#recordModal"),
  recordForm: document.querySelector("#recordForm"),
  recordModalTitle: document.querySelector("#recordModalTitle"),
  recordMetricSelect: document.querySelector("#recordMetricSelect"),
  recordDateInput: document.querySelector("#recordDateInput"),
  recordValueInput: document.querySelector("#recordValueInput"),
  recordNoteInput: document.querySelector("#recordNoteInput"),
  closeRecordButton: document.querySelector("#closeRecordButton"),
  metricMgmtModal: document.querySelector("#metricMgmtModal"),
  metricMgmtList: document.querySelector("#metricMgmtList"),
  metricForm: document.querySelector("#metricForm"),
  metricIdInput: document.querySelector("#metricIdInput"),
  metricNameInput: document.querySelector("#metricNameInput"),
  metricUnitInput: document.querySelector("#metricUnitInput"),
  metricTargetInput: document.querySelector("#metricTargetInput"),
  closeMetricMgmtButton: document.querySelector("#closeMetricMgmtButton")
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadDatabase() {
  const defaultState = createDefaultState();
  const raw = localStorage.getItem(DB_KEY);

  if (!raw) {
    return defaultState;
  }

  try {
    const saved = JSON.parse(raw);
    const merged = {
      player: {
        ...defaultState.player,
        ...saved.player,
        attributes: {
          ...defaultState.player.attributes,
          ...(saved.player && saved.player.attributes ? saved.player.attributes : {})
        }
      },
      skills: Array.isArray(saved.skills) && saved.skills.length ? saved.skills : defaultState.skills,
      tasks: Array.isArray(saved.tasks) && saved.tasks.length ? saved.tasks : defaultState.tasks
    };
    return repairDatabase(merged);
  } catch (error) {
    return defaultState;
  }
}

function repairDatabase(database) {
  const fallbackSkill = database.skills[0] || createDefaultState().skills[0];
  if (!database.skills.length) {
    database.skills = [fallbackSkill];
  }

  database.tasks = database.tasks.map((task) => {
    const hasSkill = database.skills.some((skill) => skill.id === task.skillId);
    return {
      ...task,
      skillId: hasSkill ? task.skillId : database.skills[0].id
    };
  });

  database.player.title = getTitleForLevel(database.player.level);
  return database;
}

function saveDatabase() {
  localStorage.setItem(DB_KEY, JSON.stringify(state));
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/* === Body Metrics State === */

function createDefaultBodyMetricsState() {
  return {
    metrics: DEFAULT_BODY_METRICS.map(function (m) { return Object.assign({}, m); }),
    records: [],
    updatedAt: new Date().toISOString()
  };
}

function loadBodyMetricsState() {
  var raw = localStorage.getItem(BODY_METRICS_KEY);
  if (!raw) return createDefaultBodyMetricsState();
  try {
    var saved = JSON.parse(raw);
    if (!saved.metrics || !Array.isArray(saved.metrics) || saved.metrics.length === 0) {
      return createDefaultBodyMetricsState();
    }
    return {
      metrics: saved.metrics,
      records: Array.isArray(saved.records) ? saved.records : [],
      updatedAt: saved.updatedAt || new Date().toISOString()
    };
  } catch (e) {
    return createDefaultBodyMetricsState();
  }
}

function saveBodyMetricsState() {
  bodyMetricsState.updatedAt = new Date().toISOString();
  localStorage.setItem(BODY_METRICS_KEY, JSON.stringify(bodyMetricsState));
}

/* === Body Metrics Helpers === */

function getLatestRecord(metricId) {
  var records = bodyMetricsState.records.filter(function (r) { return r.metricId === metricId; });
  if (records.length === 0) return null;
  records.sort(function (a, b) { return b.date.localeCompare(a.date); });
  return records[0];
}

function getMetricName(metricId) {
  var metric = bodyMetricsState.metrics.find(function (m) { return m.id === metricId; });
  return metric ? metric.name : metricId;
}

function getMetricUnit(metricId) {
  var metric = bodyMetricsState.metrics.find(function (m) { return m.id === metricId; });
  return metric ? metric.unit : "";
}

function validateMetricEntry(metric) {
  var errors = [];
  if (!metric.id || !/^[a-zA-Z0-9-]+$/.test(metric.id)) {
    errors.push("ID 只能包含英文字母、数字和短横线");
  }
  if (!metric.name || !metric.name.trim()) {
    errors.push("名称不能为空");
  }
  if (!metric.unit || !metric.unit.trim()) {
    errors.push("单位不能为空");
  }
  return errors;
}

function validateRecordEntry(record, metrics) {
  var errors = [];
  var metricIds = metrics.map(function (m) { return m.id; });
  if (!record.metricId || metricIds.indexOf(record.metricId) === -1) {
    errors.push("请选择有效指标");
  }
  if (!record.date || !/^\d{4}-\d{2}-\d{2}$/.test(record.date)) {
    errors.push("日期格式不正确");
  }
  if (record.value === undefined || record.value === null || typeof record.value !== "number" || !Number.isFinite(record.value)) {
    errors.push("数值必须是有效数字");
  }
  return errors;
}

function getTitleForLevel(level) {
  return titles.reduce((current, next) => (level >= next.level ? next : current), titles[0]).name;
}

function getTypeLabel(type) {
  const labels = {
    daily: "日常任务",
    main: "主线任务",
    side: "支线任务"
  };
  return labels[type] || "任务";
}

function getSkill(skillId) {
  return state.skills.find((skill) => skill.id === skillId) || state.skills[0];
}

function updatePlayerPanel() {
  const { player } = state;
  elements.playerLevel.textContent = `Lv. ${player.level}`;
  elements.playerTitle.textContent = player.title;
  elements.streakDays.textContent = player.streakDays;
  elements.xpText.textContent = `${player.xp} / ${player.xpToNextLevel} XP`;
  elements.xpFill.style.width = `${Math.min((player.xp / player.xpToNextLevel) * 100, 100)}%`;
  elements.todayCompleted.textContent = player.todayCompleted;
  elements.skillCount.textContent = state.skills.length;
}

function renderAttributes() {
  elements.attributeGrid.innerHTML = Object.entries(attributeLabels)
    .map(([key, label]) => {
      const value = state.player.attributes[key] || 0;
      const linkedSkills = state.skills.filter((skill) => skill.attribute === key).length;
      return `
        <article class="attribute-card">
          <span>${label}</span>
          <strong>${value}</strong>
          <small>${linkedSkills} 本技能书</small>
        </article>
      `;
    })
    .join("");
}

function renderSkillList() {
  elements.skillList.innerHTML = state.skills
    .map((skill) => {
      const percent = Math.min((skill.xp / skill.xpToNext) * 100, 100);
      return `
        <article class="skill-card">
          <h3>${escapeHtml(skill.name)} · Lv. ${skill.level}</h3>
          <p>${attributeLabels[skill.attribute]} · ${escapeHtml(skill.description || "暂无说明")}</p>
          <div class="mini-meter" aria-hidden="true"><span style="width: ${percent}%"></span></div>
          <p>${skill.xp} / ${skill.xpToNext} 技能经验</p>
        </article>
      `;
    })
    .join("");
}

function renderSkillOptions(selectedSkillId = state.skills[0].id) {
  elements.taskSkillSelect.innerHTML = state.skills
    .map((skill) => {
      const selected = skill.id === selectedSkillId ? "selected" : "";
      return `<option value="${skill.id}" ${selected}>${escapeHtml(skill.name)} · ${attributeLabels[skill.attribute]}</option>`;
    })
    .join("");
}

function renderSkillEditorList() {
  elements.skillEditorList.innerHTML = state.skills
    .map((skill) => `
      <div class="editor-row">
        <div>
          <strong>${escapeHtml(skill.name)} · Lv. ${skill.level}</strong>
          <small>${attributeLabels[skill.attribute]} · ${skill.xp} / ${skill.xpToNext}</small>
        </div>
        <button class="small-button" type="button" data-skill-action="edit" data-id="${skill.id}">编辑</button>
        <button class="small-button delete" type="button" data-skill-action="delete" data-id="${skill.id}">删除</button>
      </div>
    `)
    .join("");
}

function renderTasks() {
  const visibleTasks = state.tasks.filter((task) => task.type === activeTab);
  elements.taskList.innerHTML = "";

  if (visibleTasks.length === 0) {
    elements.taskList.innerHTML = `<div class="empty-state">这里还没有任务。点右上角 + 新增一个属于你的成长任务。</div>`;
    return;
  }

  visibleTasks.forEach((task) => {
    const skill = getSkill(task.skillId);
    const card = document.createElement("article");
    card.className = `quest-card${task.completed ? " completed" : ""}`;
    card.innerHTML = `
      <div class="quest-main">
        <div>
          <p class="quest-title">${escapeHtml(task.title)}</p>
          <p class="quest-meta">${getTypeLabel(task.type)} · ${escapeHtml(skill.name)} · ${task.completed ? "已完成" : "可完成"}</p>
        </div>
        <div class="quest-xp">+${task.xp} XP</div>
      </div>
      <div class="quest-actions">
        <button class="small-button" type="button" data-action="edit" data-id="${task.id}">编辑</button>
        <button class="small-button delete" type="button" data-action="delete" data-id="${task.id}">删除</button>
        <button class="complete-button" type="button" data-action="complete" data-id="${task.id}" ${task.completed ? "disabled" : ""}>
          ${task.completed ? "已完成" : "完成"}
        </button>
      </div>
    `;
    elements.taskList.appendChild(card);
  });
}

function renderAll() {
  updatePlayerPanel();
  renderAttributes();
  renderSkillList();
  renderBodyMetricsPanel();
  renderBodyRecords();
  renderTasks();
  renderSkillEditorList();
}

/* === Body Metrics Rendering === */

function renderBodyMetricsPanel() {
  var enabledMetrics = bodyMetricsState.metrics.filter(function (m) { return m.enabled !== false; });
  enabledMetrics.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });

  if (enabledMetrics.length === 0) {
    elements.metricsGrid.innerHTML = '<div class="empty-state" style="min-height:100px;grid-column:1/-1;">暂无指标，点击「管理」添加身体指标。</div>';
    return;
  }

  elements.metricsGrid.innerHTML = enabledMetrics.map(function (metric) {
    var latest = getLatestRecord(metric.id);
    var valueDisplay;
    var targetDisplay = "";

    if (latest) {
      valueDisplay = '<div class="metric-value">' + latest.value + ' <small>' + escapeHtml(metric.unit) + '</small></div>';
    } else {
      valueDisplay = '<div class="metric-value" style="color:var(--muted);font-size:15px;">暂无记录</div>';
    }

    if (metric.targetValue != null && latest) {
      var diff = latest.value - metric.targetValue;
      var cls = diff > 0 ? "behind" : "ahead";
      var sign = diff > 0 ? "+" : "";
      targetDisplay = '<div class="metric-target">目标 ' + metric.targetValue + ' ' + escapeHtml(metric.unit) + ' · <span class="' + cls + '">' + sign + diff.toFixed(1) + '</span></div>';
    } else if (metric.targetValue != null) {
      targetDisplay = '<div class="metric-target">目标 ' + metric.targetValue + ' ' + escapeHtml(metric.unit) + '</div>';
    }

    return '<article class="metric-card" data-metric-id="' + metric.id + '">' +
      '<div class="metric-name">' + escapeHtml(metric.name) + '</div>' +
      valueDisplay +
      targetDisplay +
      '</article>';
  }).join("");

  elements.metricsGrid.querySelectorAll(".metric-card").forEach(function (card) {
    card.addEventListener("click", function () {
      openRecordModal(card.dataset.metricId);
    });
  });
}

function renderBodyRecords() {
  var records = bodyMetricsState.records.slice();
  records.sort(function (a, b) { return b.date.localeCompare(a.date) || b.id.localeCompare(a.id); });
  var recent = records.slice(0, 10);

  if (recent.length === 0) {
    elements.recordsListContent.innerHTML = '<div class="empty-state" style="min-height:80px;">暂无记录，点击上方「记录」按钮添加。</div>';
    return;
  }

  elements.recordsListContent.innerHTML = recent.map(function (r) {
    return '<div class="record-row">' +
      '<div class="record-info">' +
      '<div class="record-date">' + escapeHtml(r.date) + '</div>' +
      '<div class="record-detail">' + escapeHtml(getMetricName(r.metricId)) + ' · ' + r.value + ' <small>' + escapeHtml(getMetricUnit(r.metricId)) + '</small></div>' +
      (r.note ? '<div class="record-note">' + escapeHtml(r.note) + '</div>' : '') +
      '</div>' +
      '<div class="record-actions">' +
      '<button type="button" data-record-action="edit" data-id="' + r.id + '">编辑</button>' +
      '<button class="delete" type="button" data-record-action="delete" data-id="' + r.id + '">删除</button>' +
      '</div>' +
      '</div>';
  }).join("");
}

function renderMetricSelect(selectedId) {
  var enabled = bodyMetricsState.metrics.filter(function (m) { return m.enabled !== false; });
  enabled.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  elements.recordMetricSelect.innerHTML = enabled.map(function (m) {
    var sel = m.id === selectedId ? " selected" : "";
    return '<option value="' + m.id + '"' + sel + '>' + escapeHtml(m.name) + ' (' + escapeHtml(m.unit) + ')</option>';
  }).join("");
}

function renderMetricMgmtList() {
  var metrics = bodyMetricsState.metrics.slice();
  metrics.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });

  elements.metricMgmtList.innerHTML = metrics.map(function (m) {
    var cls = m.enabled === false ? " disabled" : "";
    return '<div class="metric-mgmt-row' + cls + '">' +
      '<div class="metric-mgmt-info">' +
      '<strong>' + escapeHtml(m.name) + ' <small>' + escapeHtml(m.unit) + '</small></strong>' +
      '<small>ID: ' + escapeHtml(m.id) + (m.enabled === false ? ' · 已停用' : '') + '</small>' +
      '</div>' +
      '<div class="metric-mgmt-actions">' +
      '<button type="button" data-metric-action="edit" data-id="' + m.id + '">编辑</button>' +
      '<button type="button" data-metric-action="toggle" data-id="' + m.id + '">' + (m.enabled !== false ? '停用' : '启用') + '</button>' +
      '<button class="danger" type="button" data-metric-action="delete" data-id="' + m.id + '">删除</button>' +
      '</div>' +
      '</div>';
  }).join("");
}

/* === Game Logic === */

function calculateLevelUp(gainedXp) {
  const { player } = state;
  const oldLevel = player.level;
  const oldTitle = player.title;
  player.xp += gainedXp;

  while (player.xp >= player.xpToNextLevel) {
    player.xp -= player.xpToNextLevel;
    player.level += 1;
    player.xpToNextLevel += 40;
  }

  player.title = getTitleForLevel(player.level);

  return {
    leveledUp: player.level > oldLevel,
    newLevel: player.level,
    titleChanged: player.title !== oldTitle,
    newTitle: player.title
  };
}

function calculateSkillGrowth(skill, gainedXp) {
  const oldLevel = skill.level;
  skill.xp += gainedXp;

  while (skill.xp >= skill.xpToNext) {
    skill.xp -= skill.xpToNext;
    skill.level += 1;
    skill.xpToNext += 30;
  }

  return {
    skillLeveledUp: skill.level > oldLevel,
    newSkillLevel: skill.level
  };
}

function completeTask(taskId) {
  const task = state.tasks.find((item) => item.id === taskId);

  if (!task || task.completed) {
    return;
  }

  const skill = getSkill(task.skillId);
  task.completed = true;
  state.player.todayCompleted += 1;
  state.player.streakDays += 1;

  const levelResult = calculateLevelUp(task.xp);
  const skillResult = calculateSkillGrowth(skill, task.xp);
  const attributeGain = Math.max(1, Math.floor(task.xp / 25)) + (skillResult.skillLeveledUp ? 2 : 0);
  state.player.attributes[skill.attribute] += attributeGain;

  const reward = {
    taskTitle: task.title,
    gainedXp: task.xp,
    skillName: skill.name,
    gainedSkillXp: task.xp,
    attributeName: attributeLabels[skill.attribute],
    attributeGain,
    streakBonus: `连续第 ${state.player.streakDays} 次完成`,
    ...levelResult,
    ...skillResult
  };

  saveDatabase();
  renderAll();
  showReward(reward);
  playRewardSound();
}

function showReward(reward) {
  const lines = [
    ["获得经验", `+${reward.gainedXp} XP`],
    [reward.skillName, `+${reward.gainedSkillXp}`],
    [reward.attributeName, `+${reward.attributeGain}`],
    ["连续奖励", reward.streakBonus]
  ];

  if (reward.leveledUp) {
    lines.push(["等级提升", `Lv. ${reward.newLevel}`]);
  }

  if (reward.skillLeveledUp) {
    lines.push(["技能书升级", `Lv. ${reward.newSkillLevel}`]);
  }

  if (reward.titleChanged) {
    lines.push(["新称号", reward.newTitle]);
  }

  elements.rewardTaskName.textContent = reward.taskTitle;
  elements.rewardLines.innerHTML = lines
    .map(([label, value]) => `<div class="reward-line"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`)
    .join("");
  elements.rewardModal.classList.remove("hidden");
}

function playRewardSound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    return;
  }

  const audioContext = new AudioContextClass();
  const notes = [523.25, 659.25, 783.99];

  notes.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    const startTime = audioContext.currentTime + index * 0.08;
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.16, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.18);
  });
}

function openTaskModal(taskId = null) {
  editingTaskId = taskId;
  const task = state.tasks.find((item) => item.id === taskId);
  elements.taskModalTitle.textContent = task ? "编辑任务" : "新增任务";
  elements.taskTitleInput.value = task ? task.title : "";
  elements.taskXpInput.value = task ? task.xp : 20;
  renderSkillOptions(task ? task.skillId : state.skills[0].id);

  const type = task ? task.type : activeTab;
  const radio = elements.taskForm.querySelector(`input[name="taskType"][value="${type}"]`);
  if (radio) {
    radio.checked = true;
  }

  elements.taskModal.classList.remove("hidden");
  elements.taskTitleInput.focus();
}

function closeTaskModal() {
  editingTaskId = null;
  elements.taskModal.classList.add("hidden");
  elements.taskForm.reset();
  elements.taskXpInput.value = 20;
}

function saveTask(event) {
  event.preventDefault();

  const formData = new FormData(elements.taskForm);
  const title = elements.taskTitleInput.value.trim();
  const type = formData.get("taskType");
  const skillId = elements.taskSkillSelect.value;
  const xp = Number(elements.taskXpInput.value);

  if (!title || !type || !skillId || Number.isNaN(xp)) {
    return;
  }

  if (editingTaskId) {
    const task = state.tasks.find((item) => item.id === editingTaskId);
    if (task) {
      task.title = title;
      task.type = type;
      task.skillId = skillId;
      task.xp = xp;
    }
  } else {
    state.tasks.push({
      id: createId("task"),
      title,
      type,
      skillId,
      xp,
      completed: false
    });
  }

  activeTab = type;
  updateTabs();
  saveDatabase();
  renderAll();
  closeTaskModal();
}

function deleteTask(taskId) {
  const index = state.tasks.findIndex((task) => task.id === taskId);
  if (index >= 0) {
    state.tasks.splice(index, 1);
    saveDatabase();
    renderAll();
  }
}

function openSkillModal(skillId = null) {
  editingSkillId = skillId;
  const skill = state.skills.find((item) => item.id === skillId);
  elements.skillModalTitle.textContent = skill ? "编辑技能书" : "技能书编辑器";
  elements.skillNameInput.value = skill ? skill.name : "";
  elements.skillAttributeSelect.value = skill ? skill.attribute : "stamina";
  elements.skillDescInput.value = skill ? skill.description : "";
  renderSkillEditorList();
  elements.skillModal.classList.remove("hidden");
  elements.skillNameInput.focus();
}

function closeSkillModal() {
  editingSkillId = null;
  elements.skillModal.classList.add("hidden");
  elements.skillForm.reset();
}

function saveSkill(event) {
  event.preventDefault();

  const name = elements.skillNameInput.value.trim();
  const attribute = elements.skillAttributeSelect.value;
  const description = elements.skillDescInput.value.trim();

  if (!name || !attribute) {
    return;
  }

  if (editingSkillId) {
    const skill = state.skills.find((item) => item.id === editingSkillId);
    if (skill) {
      skill.name = name;
      skill.attribute = attribute;
      skill.description = description;
    }
  } else {
    state.skills.push({
      id: createId("skill"),
      name,
      attribute,
      description,
      level: 1,
      xp: 0,
      xpToNext: 80
    });
  }

  saveDatabase();
  renderAll();
  closeSkillModal();
}

function deleteSkill(skillId) {
  if (state.skills.length <= 1) {
    return;
  }

  const index = state.skills.findIndex((skill) => skill.id === skillId);
  if (index < 0) {
    return;
  }

  state.skills.splice(index, 1);
  const fallbackSkillId = state.skills[0].id;
  state.tasks = state.tasks.map((task) => ({
    ...task,
    skillId: task.skillId === skillId ? fallbackSkillId : task.skillId
  }));
  saveDatabase();
  renderAll();
}

function resetDatabase() {
  const shouldReset = window.confirm("确认重置所有本地数据吗？这会清空当前浏览器里的任务、技能书、成长数值和身体指标数据。");
  if (!shouldReset) {
    return;
  }

  state = clone(createDefaultState());
  activeTab = "daily";
  updateTabs();
  saveDatabase();
  bodyMetricsState = createDefaultBodyMetricsState();
  saveBodyMetricsState();
  renderAll();
}

/* === Body Metrics Handlers === */

function openRecordModal(metricId) {
  editingRecordId = null;
  elements.recordModalTitle.textContent = "记录身体数据";
  renderMetricSelect(metricId || (bodyMetricsState.metrics[0] && bodyMetricsState.metrics[0].id));
  elements.recordDateInput.value = new Date().toISOString().slice(0, 10);
  elements.recordValueInput.value = "";
  elements.recordNoteInput.value = "";
  elements.recordModal.classList.remove("hidden");
  elements.recordMetricSelect.focus();
}

function openEditRecordModal(recordId) {
  var record = bodyMetricsState.records.find(function (r) { return r.id === recordId; });
  if (!record) return;
  editingRecordId = recordId;
  elements.recordModalTitle.textContent = "编辑记录";
  renderMetricSelect(record.metricId);
  elements.recordDateInput.value = record.date;
  elements.recordValueInput.value = record.value;
  elements.recordNoteInput.value = record.note || "";
  elements.recordModal.classList.remove("hidden");
  elements.recordValueInput.focus();
}

function closeRecordModal() {
  editingRecordId = null;
  elements.recordModal.classList.add("hidden");
  elements.recordForm.reset();
}

function saveRecord(event) {
  event.preventDefault();

  var metricId = elements.recordMetricSelect.value;
  var date = elements.recordDateInput.value;
  var value = Number(elements.recordValueInput.value);
  var note = elements.recordNoteInput.value.trim();
  var record = { metricId: metricId, date: date, value: value };

  var errors = validateRecordEntry(record, bodyMetricsState.metrics);
  if (errors.length > 0) {
    window.alert("请修正以下问题:\n- " + errors.join("\n- "));
    return;
  }

  if (editingRecordId) {
    var existing = bodyMetricsState.records.find(function (r) { return r.id === editingRecordId; });
    if (existing) {
      existing.metricId = metricId;
      existing.date = date;
      existing.value = value;
      existing.note = note;
    }
  } else {
    var recId = "rec_" + date + "_" + metricId;
    var dup = bodyMetricsState.records.find(function (r) { return r.id === recId; });
    if (dup) {
      recId = "rec_" + date + "_" + metricId + "_" + Date.now();
    }
    bodyMetricsState.records.push({
      id: recId,
      metricId: metricId,
      date: date,
      value: value,
      note: note
    });
  }

  saveBodyMetricsState();
  renderBodyMetricsPanel();
  renderBodyRecords();
  closeRecordModal();
}

function deleteRecord(recordId) {
  var index = bodyMetricsState.records.findIndex(function (r) { return r.id === recordId; });
  if (index >= 0) {
    bodyMetricsState.records.splice(index, 1);
    saveBodyMetricsState();
    renderBodyMetricsPanel();
    renderBodyRecords();
  }
}

function openMetricMgmtModal() {
  editingMetricId = null;
  elements.metricForm.reset();
  elements.metricIdInput.value = "";
  elements.metricNameInput.value = "";
  elements.metricUnitInput.value = "";
  elements.metricTargetInput.value = "";
  renderMetricMgmtList();
  elements.metricMgmtModal.classList.remove("hidden");
}

function closeMetricMgmtModal() {
  editingMetricId = null;
  elements.metricMgmtModal.classList.add("hidden");
  elements.metricForm.reset();
}

function saveMetric(event) {
  event.preventDefault();

  var id = elements.metricIdInput.value.trim();
  var name = elements.metricNameInput.value.trim();
  var unit = elements.metricUnitInput.value.trim();
  var targetRaw = elements.metricTargetInput.value.trim();
  var targetValue = targetRaw ? Number(targetRaw) : null;

  var metric = { id: id, name: name, unit: unit };
  var errors = validateMetricEntry(metric);
  if (errors.length > 0) {
    window.alert("请修正以下问题:\n- " + errors.join("\n- "));
    return;
  }

  if (editingMetricId) {
    var existing = bodyMetricsState.metrics.find(function (m) { return m.id === editingMetricId; });
    if (existing) {
      if (id !== editingMetricId) {
        var dup = bodyMetricsState.metrics.find(function (m) { return m.id === id; });
        if (dup) {
          window.alert("指标 ID \"" + id + "\" 已存在。");
          return;
        }
        bodyMetricsState.records.forEach(function (r) {
          if (r.metricId === editingMetricId) r.metricId = id;
        });
      }
      existing.id = id;
      existing.name = name;
      existing.unit = unit;
      existing.targetValue = targetValue;
    }
  } else {
    if (bodyMetricsState.metrics.find(function (m) { return m.id === id; })) {
      window.alert("指标 ID \"" + id + "\" 已存在。");
      return;
    }
    var maxOrder = bodyMetricsState.metrics.reduce(function (max, m) { return Math.max(max, m.order || 0); }, 0);
    bodyMetricsState.metrics.push({
      id: id,
      name: name,
      unit: unit,
      enabled: true,
      order: maxOrder + 10,
      targetValue: targetValue
    });
  }

  saveBodyMetricsState();
  renderBodyMetricsPanel();
  renderBodyRecords();
  renderMetricMgmtList();
  elements.metricForm.reset();
  elements.metricIdInput.value = "";
  elements.metricTargetInput.value = "";
  editingMetricId = null;
}

function editMetric(metricId) {
  var metric = bodyMetricsState.metrics.find(function (m) { return m.id === metricId; });
  if (!metric) return;
  editingMetricId = metricId;
  elements.metricIdInput.value = metric.id;
  elements.metricNameInput.value = metric.name;
  elements.metricUnitInput.value = metric.unit;
  elements.metricTargetInput.value = metric.targetValue != null ? metric.targetValue : "";
  elements.metricIdInput.focus();
}

function toggleMetric(metricId) {
  var metric = bodyMetricsState.metrics.find(function (m) { return m.id === metricId; });
  if (!metric) return;
  metric.enabled = metric.enabled === false ? true : false;
  saveBodyMetricsState();
  renderBodyMetricsPanel();
  renderBodyRecords();
  renderMetricMgmtList();
}

function deleteMetric(metricId) {
  var metric = bodyMetricsState.metrics.find(function (m) { return m.id === metricId; });
  if (!metric) return;
  var usedCount = bodyMetricsState.records.filter(function (r) { return r.metricId === metricId; }).length;
  var msg = usedCount > 0
    ? "指标 \"" + metric.name + "\" 有 " + usedCount + " 条关联记录。\n建议停用而非删除，以保留历史记录。\n\n确认删除？（关联记录不会被删除）"
    : "确认删除指标 \"" + metric.name + "\"？";
  if (!window.confirm(msg)) return;
  var index = bodyMetricsState.metrics.findIndex(function (m) { return m.id === metricId; });
  if (index >= 0) {
    bodyMetricsState.metrics.splice(index, 1);
    saveBodyMetricsState();
    renderBodyMetricsPanel();
    renderBodyRecords();
    renderMetricMgmtList();
    if (editingMetricId === metricId) {
      editingMetricId = null;
      elements.metricForm.reset();
      elements.metricIdInput.value = "";
      elements.metricTargetInput.value = "";
    }
  }
}

/* === Tabs === */

function updateTabs() {
  elements.tabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === activeTab);
  });
}

elements.tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeTab = button.dataset.tab;
    updateTabs();
    renderTasks();
  });
});

elements.taskList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const { action, id } = button.dataset;

  if (action === "complete") {
    completeTask(id);
  }

  if (action === "edit") {
    openTaskModal(id);
  }

  if (action === "delete") {
    deleteTask(id);
  }
});

elements.skillEditorList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-skill-action]");
  if (!button) {
    return;
  }

  const { skillAction, id } = button.dataset;

  if (skillAction === "edit") {
    openSkillModal(id);
  }

  if (skillAction === "delete") {
    deleteSkill(id);
  }
});

elements.openTaskButton.addEventListener("click", () => openTaskModal());
elements.closeTaskButton.addEventListener("click", closeTaskModal);
elements.taskForm.addEventListener("submit", saveTask);
elements.openSkillButton.addEventListener("click", () => openSkillModal());
elements.openSkillButtonInline.addEventListener("click", () => openSkillModal());
elements.closeSkillButton.addEventListener("click", closeSkillModal);
elements.skillForm.addEventListener("submit", saveSkill);
elements.resetDataButton.addEventListener("click", resetDatabase);

elements.closeRewardButton.addEventListener("click", () => {
  elements.rewardModal.classList.add("hidden");
});

elements.taskModal.addEventListener("click", (event) => {
  if (event.target === elements.taskModal) {
    closeTaskModal();
  }
});

elements.skillModal.addEventListener("click", (event) => {
  if (event.target === elements.skillModal) {
    closeSkillModal();
  }
});

elements.rewardModal.addEventListener("click", (event) => {
  if (event.target === elements.rewardModal) {
    elements.rewardModal.classList.add("hidden");
  }
});

elements.openRecordButton.addEventListener("click", function () { openRecordModal(); });
elements.closeRecordButton.addEventListener("click", closeRecordModal);
elements.recordForm.addEventListener("submit", saveRecord);

elements.recordsListContent.addEventListener("click", function (event) {
  var button = event.target.closest("button[data-record-action]");
  if (!button) return;
  var action = button.dataset.recordAction;
  var id = button.dataset.id;
  if (action === "edit") openEditRecordModal(id);
  if (action === "delete") deleteRecord(id);
});

elements.recordModal.addEventListener("click", function (event) {
  if (event.target === elements.recordModal) closeRecordModal();
});

elements.openMetricMgmtButton.addEventListener("click", openMetricMgmtModal);
elements.closeMetricMgmtButton.addEventListener("click", closeMetricMgmtModal);
elements.metricForm.addEventListener("submit", saveMetric);

elements.metricMgmtList.addEventListener("click", function (event) {
  var button = event.target.closest("button[data-metric-action]");
  if (!button) return;
  var action = button.dataset.metricAction;
  var id = button.dataset.id;
  if (action === "edit") editMetric(id);
  if (action === "toggle") toggleMetric(id);
  if (action === "delete") deleteMetric(id);
});

elements.metricMgmtModal.addEventListener("click", function (event) {
  if (event.target === elements.metricMgmtModal) closeMetricMgmtModal();
});

saveDatabase();
renderAll();
