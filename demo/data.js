// Shared stand-in data. Areas may add their own local data but must reuse these names for consistency.
window.DEMO_DATA = {
  user: { name: '旅人' },
  cards: [
    { id: 'c1', name: '雾港侦探社', tags: ['悬疑', '都市'], creator: 'mira', sessions: 3, cover: 'linear-gradient(135deg,#3b4a63,#8aa0b8)', desc: '一间开在雾港老街的侦探社,你是新来的助手。', personality: '冷静、嘴硬心软', scenario: '梅雨季的夜晚,委托人敲响了门。', greeting: '雨声里,门铃响了。\n“请问……这里还接委托吗?”', alt: ['深夜十一点,事务所的灯还亮着。'], worldbooks: ['w1', 'w2'], hasScript: false },
    { id: 'c2', name: '星舰“白鹭”号', tags: ['科幻', '群像'], creator: 'orin', sessions: 1, cover: 'linear-gradient(135deg,#1d2b53,#7e57c2)', desc: '你是白鹭号的新任副舰长。', personality: '严谨、有幽默感', scenario: '跃迁前十分钟。', greeting: '舰桥的警报短促地响了一声。', alt: [], worldbooks: ['w3'], hasScript: true },
    { id: 'c3', name: '山茶屋的四季', tags: ['日常', '治愈'], creator: 'hana', sessions: 0, cover: 'linear-gradient(135deg,#c06c52,#f2c9a5)', desc: '山脚下的小茶屋,四季各有来客。', personality: '温柔、慢热', scenario: '初春,第一位客人。', greeting: '“欢迎光临。”她擦了擦手。', alt: [], worldbooks: [], hasScript: false },
  ],
  worldbooks: [
    { id: 'w1', name: '雾港地理志', entries: 24, primary: true, global: false, cards: ['c1'] },
    { id: 'w2', name: '侦探社规矩', entries: 9, primary: false, global: false, cards: ['c1'] },
    { id: 'w3', name: '白鹭号舰载手册', entries: 41, primary: true, global: false, cards: ['c2'] },
    { id: 'w4', name: '通用术语表', entries: 15, primary: false, global: true, cards: [] },
  ],
  presets: [{ id: 'p1', name: '默认叙事预设' }, { id: 'p2', name: '短句快节奏' }],
  personas: [{ id: 'u1', name: '旅人', desc: '刚到雾港的年轻人。' }, { id: 'u2', name: '阿澈', desc: '沉默寡言的前军医。' }],
  sessions: [
    { id: 's1', cardId: 'c1', name: '雨夜委托', turns: 12, time: '今天 09:12', star: true },
    { id: 's2', cardId: 'c1', name: '失踪的怀表', turns: 5, time: '昨天', star: false },
    { id: 's3', cardId: 'c1', name: '旧港口', turns: 31, time: '12-20', star: false },
    { id: 's4', cardId: 'c2', name: '跃迁前夜', turns: 8, time: '12-22', star: false },
  ],
  messages: [
    { role: 'assistant', text: '雨声里,门铃响了。\n\n“请问……这里还接委托吗?”门口站着一个浑身湿透的年轻人,怀里紧紧抱着一只旧皮箱。' },
    { role: 'user', text: '请进,先把外套脱下来擦擦。' },
    { role: 'assistant', text: '她迟疑了一下,还是走了进来。皮箱放在桌上时发出沉闷的响声,像是里面装着什么很重的东西。\n\n“我想请你们找一个人。三年前,他也是在这样的雨夜离开的。”' },
  ],
  candidates: ['“你先坐下,慢慢说。”', '打开皮箱看一眼', '先给她倒杯热茶', '问她委托人的名字', '看向窗外'],
  variables: { 金币: 10, 好感度: 35, 时间: '雨夜 21:40', 地点: '雾港侦探社' },
};
