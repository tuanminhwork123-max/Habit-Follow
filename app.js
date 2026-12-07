/* ==========================================================
   HabitFlow — ứng dụng theo dõi thói quen chạy 100% offline.
   Dữ liệu lưu trong localStorage của trình duyệt trên máy bạn.
   ========================================================== */
(() => {
'use strict';

/* ================= Helpers ================= */
const STORE = 'habitflow_v1';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = n => String(n).padStart(2, '0');
const dk = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; };
const todayKey = () => dk(new Date());
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const isDateKey = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '');

/* ================= Constants ================= */
const ICONS = ['💧', '📚', '🏃', '🧘', '🥗', '😴', '✍️', '💪', '🎯', '🧠', '💰', '🎸', '🌱', '🚭', '☀️', '🦷', '📵', '🧹', '🙏', '🚶', '🍎', '💊', '🗣️', '💻'];
const COLORS = ['#4f46e5', '#0ea5e9', '#06b6d4', '#10b981', '#84cc16', '#f59e0b', '#f97316', '#ef4444', '#ec4899', '#8b5cf6', '#64748b'];
const CATS = ['health', 'study', 'work', 'mind', 'finance', 'other'];
const MOODS = ['😞', '😕', '😐', '🙂', '😄'];
const THEMES = [
  { id: 'indigo', color: '#4f46e5', price: 0 },
  { id: 'ocean', color: '#0284c7', price: 120 },
  { id: 'emerald', color: '#059669', price: 120 },
  { id: 'sunset', color: '#ea580c', price: 150 },
  { id: 'rose', color: '#e11d48', price: 150 },
  { id: 'violet', color: '#7c3aed', price: 200 },
  { id: 'gold', color: '#ca8a04', price: 250 },
  { id: 'slate', color: '#475569', price: 250 },
];
const TITLES = [
  { id: 'newbie', icon: '🌱', price: 0 },
  { id: 'steady', icon: '🧭', price: 100 },
  { id: 'warrior', icon: '⚔️', price: 200 },
  { id: 'master', icon: '🎓', price: 400 },
  { id: 'unstoppable', icon: '🚀', price: 600 },
  { id: 'legend', icon: '👑', price: 1000 },
];
const RANKS = [
  { lv: 1, icon: '🌱' }, { lv: 5, icon: '🥉' }, { lv: 10, icon: '🥈' }, { lv: 15, icon: '🥇' },
  { lv: 22, icon: '💠' }, { lv: 30, icon: '💎' }, { lv: 40, icon: '👑' },
];
const QUESTS = [
  { id: 'one', xp: 20, coins: 5, test: c => c.done >= 1 },
  { id: 'three', xp: 30, coins: 10, test: c => c.done >= 3 },
  { id: 'all', xp: 50, coins: 20, test: c => c.total > 0 && c.done >= c.total },
  { id: 'focus', xp: 30, coins: 10, test: c => c.focus >= 1 },
  { id: 'note', xp: 20, coins: 5, test: c => c.note },
];
const ACH = [
  { id: 'first', icon: '🌟', test: M => M.totalChecks >= 1 },
  { id: 'c50', icon: '✅', test: M => M.totalChecks >= 50 },
  { id: 'c250', icon: '🏅', test: M => M.totalChecks >= 250 },
  { id: 's7', icon: '🔥', test: M => M.longest >= 7 },
  { id: 's30', icon: '⚡', test: M => M.longest >= 30 },
  { id: 's100', icon: '🌋', test: M => M.longest >= 100 },
  { id: 'perfect', icon: '💯', test: M => M.perfectDays >= 1 },
  { id: 'perfect10', icon: '🎯', test: M => M.perfectDays >= 10 },
  { id: 'focus10', icon: '⏱️', test: M => M.focusSessions >= 10 },
  { id: 'focus50', icon: '🧠', test: M => M.focusSessions >= 50 },
  { id: 'journal7', icon: '📝', test: M => M.notes >= 7 },
  { id: 'lv10', icon: '👑', test: M => M.level >= 10 },
];
const NAV = ['timetable', 'today', 'habits', 'stats', 'journal', 'focus', 'rewards', 'settings'];

/* ================= i18n ================= */
const I18N = {
  vi: {
    tagline: 'Xây thói quen mỗi ngày',
    nav_today: 'Hôm nay', nav_habits: 'Thói quen', nav_stats: 'Thống kê', nav_journal: 'Nhật ký',
    nav_focus: 'Tập trung', nav_rewards: 'Phần thưởng', nav_settings: 'Cài đặt',
    greetMorning: 'Chào buổi sáng', greetNoon: 'Chào buổi trưa', greetAfternoon: 'Chào buổi chiều', greetEvening: 'Chào buổi tối',
    today: 'Hôm nay', todayLower: 'hôm nay',
    noHabitsToday: 'Hôm nay không có thói quen nào theo lịch',
    allDone: 'Tuyệt vời! Bạn đã hoàn thành tất cả 🎉',
    keepGoing: 'Còn {0} thói quen nữa, cố lên!',
    level: 'Cấp', bestStreak: 'Chuỗi tốt nhất', coins: 'Xu',
    habitsFor: 'Thói quen {0}', addHabit: 'Thêm thói quen',
    notScheduled: 'Không theo lịch hôm nay ({0})',
    emptyHabits: 'Bạn chưa có thói quen nào. Hãy bắt đầu bằng một việc nhỏ!',
    addFirst: 'Tạo thói quen đầu tiên',
    dailyQuests: 'Nhiệm vụ hôm nay', viewAll: 'Xem tất cả',
    habitsSub: '{0} thói quen đang theo dõi', archived: 'Đã lưu trữ',
    restore: 'Khôi phục', moveUp: 'Lên', moveDown: 'Xuống', edit: 'Sửa', archive: 'Lưu trữ', delete: 'Xóa', best: 'Kỷ lục',
    everyday: 'Hàng ngày', weekdays: 'Ngày thường', weekends: 'Cuối tuần',
    editHabit: 'Sửa thói quen', newHabit: 'Thói quen mới',
    habitName: 'Tên thói quen', habitNamePh: 'VD: Đọc sách 20 phút',
    icon: 'Biểu tượng', color: 'Màu sắc', schedule: 'Lịch lặp lại', category: 'Danh mục',
    goal: 'Mục tiêu (tùy chọn)', goalPh: 'VD: 20 trang', startDate: 'Ngày bắt đầu',
    cancel: 'Hủy', save: 'Lưu',
    needName: 'Vui lòng nhập tên thói quen', needDays: 'Hãy chọn ít nhất một ngày',
    saved: 'Đã lưu', deleteConfirm: 'Xóa vĩnh viễn "{0}" và toàn bộ lịch sử của nó?',
    archivedToast: 'Đã lưu trữ thói quen', restoredToast: 'Đã khôi phục thói quen', deletedToast: 'Đã xóa thói quen',
    cat_health: 'Sức khỏe', cat_study: 'Học tập', cat_work: 'Công việc', cat_mind: 'Tinh thần', cat_finance: 'Tài chính', cat_other: 'Khác',
    statsSub: 'Nhìn lại hành trình để tiến bộ hơn', allHabits: 'Tất cả thói quen',
    totalDone: 'Tổng lượt hoàn thành', rate7: 'Tỉ lệ 7 ngày', rate30: 'Tỉ lệ 30 ngày',
    curStreak: 'Chuỗi hiện tại', longestStreak: 'Chuỗi dài nhất', days: 'ngày', focusTime: 'Thời gian tập trung',
    heatmapTitle: 'Bản đồ nhiệt', last26w: '52 tuần gần nhất', last14: '14 ngày gần nhất',
    byWeekday: 'Theo thứ trong tuần', last12w: '12 tuần gần nhất', perHabit: 'Chi tiết từng thói quen',
    habit: 'Thói quen', total: 'Tổng', less: 'Ít', more: 'Nhiều', noData: 'Chưa có dữ liệu',
    journalSub: 'Ghi lại cảm xúc và suy nghĩ mỗi ngày', autoSave: 'Tự động lưu', saving: 'Đang lưu…',
    moodQ: 'Hôm nay bạn cảm thấy thế nào?',
    mood1: 'Tệ', mood2: 'Không vui', mood3: 'Bình thường', mood4: 'Vui', mood5: 'Rất vui',
    noteQ: 'Ghi chú', notePh: 'Hôm nay bạn đã học được gì? Điều gì khiến bạn biết ơn?…',
    dayProgress: 'Tiến độ thói quen ngày này: {0}/{1}', recentEntries: 'Nhật ký gần đây', noEntries: 'Chưa có nhật ký nào.',
    focusSub: 'Phương pháp Pomodoro giúp bạn làm việc sâu', mode_focus: 'Tập trung', mode_short: 'Nghỉ ngắn', mode_long: 'Nghỉ dài',
    reset: 'Đặt lại', skip: 'Bỏ qua', start: 'Bắt đầu', pause: 'Tạm dừng', resume: 'Tiếp tục',
    todayFocus: 'Hôm nay', sessions: 'Phiên', minutes: 'Phút', allTime: 'Tổng cộng',
    durations: 'Thời lượng', min: 'phút', sound: 'Âm thanh',
    tipTitle: 'Mẹo', tipText: 'Tắt thông báo điện thoại, chỉ làm một việc trong mỗi phiên. Sau 4 phiên tập trung, hãy nghỉ dài để nạp lại năng lượng.',
    focusDone: 'Hoàn thành phiên tập trung! +15 XP', breakDone: 'Hết giờ nghỉ, quay lại tập trung nào!',
    rewardsSub: 'Kiếm XP và xu bằng cách giữ kỷ luật mỗi ngày',
    xpHow: 'Mỗi thói quen hoàn thành: +10 XP, +2 xu · Mỗi phiên tập trung: +15 XP, +3 xu · Hoàn thành nhiệm vụ để nhận thêm.',
    resetsDaily: 'Làm mới mỗi ngày', rankTiers: 'Cấp bậc',
    rank_1: 'Tân binh', rank_5: 'Đồng', rank_10: 'Bạc', rank_15: 'Vàng', rank_22: 'Bạch kim', rank_30: 'Kim cương', rank_40: 'Huyền thoại',
    achievements: 'Huy hiệu',
    ach_first: 'Khởi đầu', achd_first: 'Hoàn thành thói quen đầu tiên',
    ach_c50: 'Chăm chỉ', achd_c50: '50 lượt hoàn thành',
    ach_c250: 'Bền bỉ', achd_c250: '250 lượt hoàn thành',
    ach_s7: 'Một tuần lửa', achd_s7: 'Chuỗi 7 ngày',
    ach_s30: 'Một tháng thép', achd_s30: 'Chuỗi 30 ngày',
    ach_s100: 'Không thể dừng', achd_s100: 'Chuỗi 100 ngày',
    ach_perfect: 'Ngày hoàn hảo', achd_perfect: 'Hoàn thành mọi thói quen trong 1 ngày',
    ach_perfect10: 'Cầu toàn', achd_perfect10: '10 ngày hoàn hảo',
    ach_focus10: 'Tập trung', achd_focus10: '10 phiên Pomodoro',
    ach_focus50: 'Làm việc sâu', achd_focus50: '50 phiên Pomodoro',
    ach_journal7: 'Người viết', achd_journal7: 'Viết 7 trang nhật ký',
    ach_lv10: 'Cao thủ', achd_lv10: 'Đạt cấp 10',
    shopThemes: 'Cửa hàng · Màu chủ đạo', shopTitles: 'Cửa hàng · Danh hiệu',
    inUse: 'Đang dùng', apply: 'Áp dụng',
    theme_indigo: 'Chàm', theme_ocean: 'Đại dương', theme_emerald: 'Ngọc lục bảo', theme_sunset: 'Hoàng hôn',
    theme_rose: 'Hoa hồng', theme_violet: 'Tím', theme_gold: 'Hoàng kim', theme_slate: 'Đá xám',
    title_newbie: 'Người mới bắt đầu', title_steady: 'Người kiên định', title_warrior: 'Chiến binh kỷ luật',
    title_master: 'Bậc thầy thói quen', title_unstoppable: 'Không thể ngăn cản', title_legend: 'Huyền thoại sống',
    claimed: 'Đã nhận', claim: 'Nhận',
    q_one: 'Hoàn thành 1 thói quen', q_three: 'Hoàn thành 3 thói quen', q_all: 'Hoàn thành mọi thói quen hôm nay',
    q_focus: 'Hoàn thành 1 phiên tập trung', q_note: 'Viết nhật ký hôm nay',
    notEnough: 'Không đủ xu', bought: 'Đã mua và áp dụng!', applied: 'Đã áp dụng',
    levelUp: '🎉 Lên cấp {0}!', toastAllDone: '🎉 Hoàn thành tất cả thói quen hôm nay!', questClaimed: '+{0} XP, +{1} xu',
    settingsSub: 'Tùy chỉnh ứng dụng theo ý bạn', personal: 'Cá nhân',
    yourName: 'Tên của bạn', yourNameD: 'Dùng để chào bạn mỗi ngày', namePh: 'Nhập tên…',
    language: 'Ngôn ngữ', appearance: 'Giao diện', light: 'Sáng', dark: 'Tối',
    soundD: 'Phát âm thanh khi hoàn thành',
    data: 'Dữ liệu', dataD: 'Toàn bộ dữ liệu chỉ lưu trên máy này. Hãy sao lưu định kỳ để không bị mất khi xóa dữ liệu trình duyệt.',
    export: 'Sao lưu (xuất file)', import: 'Khôi phục từ file', imported: 'Đã khôi phục dữ liệu', importFail: 'File không hợp lệ',
    resetAll: 'Xóa toàn bộ dữ liệu', resetConfirm: 'Xóa TOÀN BỘ dữ liệu? Hành động này không thể hoàn tác.', resetDone: 'Đã xóa dữ liệu',
    about: 'Giới thiệu', aboutD: 'HabitFlow — ứng dụng theo dõi thói quen chạy hoàn toàn offline, không cần tài khoản, không quảng cáo, mọi tính năng đều miễn phí.',
    welcome: 'Chào mừng đến với HabitFlow! Nhấn vào một thói quen để đánh dấu hoàn thành.',
  },
  en: {
    tagline: 'Build habits every day',
    nav_today: 'Today', nav_habits: 'Habits', nav_stats: 'Statistics', nav_journal: 'Journal',
    nav_focus: 'Focus', nav_rewards: 'Rewards', nav_settings: 'Settings',
    greetMorning: 'Good morning', greetNoon: 'Good day', greetAfternoon: 'Good afternoon', greetEvening: 'Good evening',
    today: 'Today', todayLower: 'today',
    noHabitsToday: 'No habits scheduled for this day',
    allDone: 'Awesome! Everything is done 🎉',
    keepGoing: '{0} habits left, keep going!',
    level: 'Level', bestStreak: 'Best streak', coins: 'Coins',
    habitsFor: 'Habits {0}', addHabit: 'Add habit',
    notScheduled: 'Not scheduled today ({0})',
    emptyHabits: "You don't have any habits yet. Start with something small!",
    addFirst: 'Create your first habit',
    dailyQuests: "Today's quests", viewAll: 'View all',
    habitsSub: 'Tracking {0} habits', archived: 'Archived',
    restore: 'Restore', moveUp: 'Up', moveDown: 'Down', edit: 'Edit', archive: 'Archive', delete: 'Delete', best: 'Best',
    everyday: 'Every day', weekdays: 'Weekdays', weekends: 'Weekends',
    editHabit: 'Edit habit', newHabit: 'New habit',
    habitName: 'Habit name', habitNamePh: 'e.g. Read 20 minutes',
    icon: 'Icon', color: 'Color', schedule: 'Repeat on', category: 'Category',
    goal: 'Goal (optional)', goalPh: 'e.g. 20 pages', startDate: 'Start date',
    cancel: 'Cancel', save: 'Save',
    needName: 'Please enter a habit name', needDays: 'Pick at least one day',
    saved: 'Saved', deleteConfirm: 'Permanently delete "{0}" and all its history?',
    archivedToast: 'Habit archived', restoredToast: 'Habit restored', deletedToast: 'Habit deleted',
    cat_health: 'Health', cat_study: 'Learning', cat_work: 'Work', cat_mind: 'Mind', cat_finance: 'Finance', cat_other: 'Other',
    statsSub: 'Look back on your journey to keep improving', allHabits: 'All habits',
    totalDone: 'Total completions', rate7: '7-day rate', rate30: '30-day rate',
    curStreak: 'Current streak', longestStreak: 'Longest streak', days: 'days', focusTime: 'Focus time',
    heatmapTitle: 'Heatmap', last26w: 'Last 52 weeks', last14: 'Last 14 days',
    byWeekday: 'By weekday', last12w: 'Last 12 weeks', perHabit: 'Per-habit details',
    habit: 'Habit', total: 'Total', less: 'Less', more: 'More', noData: 'No data yet',
    journalSub: 'Capture your feelings and thoughts each day', autoSave: 'Auto-saved', saving: 'Saving…',
    moodQ: 'How do you feel today?',
    mood1: 'Awful', mood2: 'Bad', mood3: 'Okay', mood4: 'Good', mood5: 'Great',
    noteQ: 'Notes', notePh: 'What did you learn today? What are you grateful for?…',
    dayProgress: 'Habit progress for this day: {0}/{1}', recentEntries: 'Recent entries', noEntries: 'No entries yet.',
    focusSub: 'The Pomodoro technique helps you do deep work', mode_focus: 'Focus', mode_short: 'Short break', mode_long: 'Long break',
    reset: 'Reset', skip: 'Skip', start: 'Start', pause: 'Pause', resume: 'Resume',
    todayFocus: 'Today', sessions: 'Sessions', minutes: 'Minutes', allTime: 'All time',
    durations: 'Durations', min: 'min', sound: 'Sound',
    tipTitle: 'Tip', tipText: 'Silence your phone and do one thing per session. After 4 focus sessions, take a long break to recharge.',
    focusDone: 'Focus session complete! +15 XP', breakDone: 'Break is over, back to focus!',
    rewardsSub: 'Earn XP and coins by staying disciplined every day',
    xpHow: 'Each completed habit: +10 XP, +2 coins · Each focus session: +15 XP, +3 coins · Finish quests for bonuses.',
    resetsDaily: 'Resets daily', rankTiers: 'Ranks',
    rank_1: 'Rookie', rank_5: 'Bronze', rank_10: 'Silver', rank_15: 'Gold', rank_22: 'Platinum', rank_30: 'Diamond', rank_40: 'Legend',
    achievements: 'Badges',
    ach_first: 'First step', achd_first: 'Complete your first habit',
    ach_c50: 'Diligent', achd_c50: '50 completions',
    ach_c250: 'Persistent', achd_c250: '250 completions',
    ach_s7: 'Week on fire', achd_s7: '7-day streak',
    ach_s30: 'Month of steel', achd_s30: '30-day streak',
    ach_s100: 'Unstoppable', achd_s100: '100-day streak',
    ach_perfect: 'Perfect day', achd_perfect: 'Finish every habit in a day',
    ach_perfect10: 'Perfectionist', achd_perfect10: '10 perfect days',
    ach_focus10: 'Focused', achd_focus10: '10 Pomodoro sessions',
    ach_focus50: 'Deep worker', achd_focus50: '50 Pomodoro sessions',
    ach_journal7: 'Writer', achd_journal7: 'Write 7 journal entries',
    ach_lv10: 'Expert', achd_lv10: 'Reach level 10',
    shopThemes: 'Shop · Accent colors', shopTitles: 'Shop · Titles',
    inUse: 'In use', apply: 'Apply',
    theme_indigo: 'Indigo', theme_ocean: 'Ocean', theme_emerald: 'Emerald', theme_sunset: 'Sunset',
    theme_rose: 'Rose', theme_violet: 'Violet', theme_gold: 'Gold', theme_slate: 'Slate',
    title_newbie: 'Beginner', title_steady: 'Steady one', title_warrior: 'Discipline warrior',
    title_master: 'Habit master', title_unstoppable: 'Unstoppable', title_legend: 'Living legend',
    claimed: 'Claimed', claim: 'Claim',
    q_one: 'Complete 1 habit', q_three: 'Complete 3 habits', q_all: 'Complete every habit today',
    q_focus: 'Finish 1 focus session', q_note: "Write today's journal",
    notEnough: 'Not enough coins', bought: 'Purchased and applied!', applied: 'Applied',
    levelUp: '🎉 Level {0} reached!', toastAllDone: '🎉 All habits done for today!', questClaimed: '+{0} XP, +{1} coins',
    settingsSub: 'Make the app yours', personal: 'Personal',
    yourName: 'Your name', yourNameD: 'Used to greet you each day', namePh: 'Enter name…',
    language: 'Language', appearance: 'Appearance', light: 'Light', dark: 'Dark',
    soundD: 'Play sounds on completion',
    data: 'Data', dataD: 'All data is stored only on this device. Back up regularly so you do not lose it when clearing browser data.',
    export: 'Back up (export)', import: 'Restore from file', imported: 'Data restored', importFail: 'Invalid file',
    resetAll: 'Erase all data', resetConfirm: 'Erase ALL data? This cannot be undone.', resetDone: 'Data erased',
    about: 'About', aboutD: 'HabitFlow — a fully offline habit tracker. No account, no ads, every feature free.',
    welcome: 'Welcome to HabitFlow! Tap a habit to mark it done.',
  },
};
function t(k, ...a) {
  let s = (I18N[S.settings.lang] || I18N.vi)[k] ?? I18N.vi[k] ?? k;
  a.forEach((v, i) => { s = s.replace(`{${i}}`, v); });
  return s;
}
const dayNames = () => S.settings.lang === 'en' ? ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const locale = () => S.settings.lang === 'en' ? 'en-US' : 'vi-VN';
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const fmtDate = d => cap(d.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
const fmtShort = d => d.toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
const fmtTime = s => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
const fmtMin = m => m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;

/* ================= Icons ================= */
const P = {
  logo: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>',
  timetable: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7.5 14h2M11 14h2M14.5 14h2M7.5 17.5h2M11 17.5h2"/>',
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  habits: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',
  stats: '<path d="M4 20V11M10 20V4M16 20v-6M21 20H3"/>',
  journal: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h4"/>',
  focus: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
  rewards: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  settings: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  left: '<path d="M15 18l-6-6 6-6"/>',
  right: '<path d="M9 18l6-6-6-6"/>',
  up: '<path d="M18 15l-6-6-6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>',
  archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11h14V8M10 12h4"/>',
  restore: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  skip: '<path d="M5 4l10 8-10 8z"/><path d="M19 5v14"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  upload: '<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>',
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;

/* ================= Timetable module ================= */
const TT = window.createTimetable({
  get S() { return S; },
  I18N, t, icon, esc, uid, pad, dk, pd, addDays, todayKey, isDateKey, clamp, $,
  dayNames, locale, cap, fmtDate, fmtShort,
  save: () => save(), render: () => render(), toast: m => toast(m),
  openModal: h => openModal(h), closeModal: () => closeModal(),
  go: v => { view = v; render(); window.scrollTo(0, 0); },
});

/* ================= State ================= */
function defaults() {
  return {
    version: 1, name: '',
    habits: [], logs: {}, notes: {}, focus: {}, quests: {},
    events: [], tt: TT.defaults(),
    bonus: { xp: 0, coins: 0 }, spent: 0,
    owned: { themes: ['indigo'], titles: ['newbie'] }, theme: 'indigo', title: 'newbie',
    settings: { lang: 'vi', mode: 'light', focusMin: 25, breakMin: 5, longBreakMin: 15, sound: true },
  };
}
function normalize(d) {
  const b = defaults();
  const s = Object.assign(b, d);
  s.settings = Object.assign(defaults().settings, d.settings || {});
  s.owned = Object.assign(defaults().owned, d.owned || {});
  s.bonus = Object.assign({ xp: 0, coins: 0 }, d.bonus || {});
  ['logs', 'notes', 'focus', 'quests'].forEach(k => { if (!s[k] || typeof s[k] !== 'object') s[k] = {}; });
  s.habits = (Array.isArray(s.habits) ? s.habits : []).filter(h => h && h.id && h.name).map(h => ({
    icon: '🎯', color: COLORS[0], category: 'other', goal: '', archived: false,
    days: [0, 1, 2, 3, 4, 5, 6], createdAt: todayKey(), ...h,
  }));
  TT.normalize(s);
  return s;
}
function load() {
  try { const raw = localStorage.getItem(STORE); return raw ? normalize(JSON.parse(raw)) : null; }
  catch (e) { return null; }
}
let S = load();
const firstRun = !S;
if (!S) { S = defaults(); seed(); }
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { toast('⚠ Không thể lưu dữ liệu'); }
}
function seed() {
  const k = todayKey();
  const mk = (name, icon, color, category, goal, days = [0, 1, 2, 3, 4, 5, 6]) =>
    ({ id: uid(), name, icon, color, category, goal, days, createdAt: k, archived: false });
  S.habits = [
    mk('Uống đủ 2 lít nước', '💧', '#0ea5e9', 'health', '8 ly'),
    mk('Đọc sách', '📚', '#8b5cf6', 'study', '20 phút'),
    mk('Tập thể dục', '🏃', '#10b981', 'health', '30 phút', [1, 2, 3, 4, 5]),
    mk('Thiền buổi sáng', '🧘', '#f59e0b', 'mind', '10 phút'),
  ];
  save();
}

/* ================= Domain logic ================= */
const activeHabits = () => S.habits.filter(h => !h.archived);
const scheduled = (h, d) => h.days.includes(d.getDay()) && dk(d) >= h.createdAt;
const isDone = (h, k) => !!(S.logs[k] && S.logs[k][h.id]);

function dayStats(k) {
  const d = pd(k);
  const hs = activeHabits().filter(h => scheduled(h, d));
  return { total: hs.length, done: hs.filter(h => isDone(h, k)).length };
}
function rate(hs, from, to) {
  let s = 0, d = 0;
  for (let x = addDays(from, 0); x <= to; x = addDays(x, 1)) {
    const k = dk(x);
    for (const h of hs) if (scheduled(h, x)) { s++; if (isDone(h, k)) d++; }
  }
  return { s, d };
}
const pctTxt = r => r.s ? Math.round(r.d / r.s * 100) + '%' : '—';

function streak(h) {
  let d = new Date(), n = 0;
  if (scheduled(h, d) && !isDone(h, dk(d))) d = addDays(d, -1); // hôm nay chưa làm chưa tính là đứt chuỗi
  for (let i = 0; i < 4000; i++) {
    const k = dk(d);
    if (k < h.createdAt) break;
    if (scheduled(h, d)) { if (isDone(h, k)) n++; else break; }
    d = addDays(d, -1);
  }
  return n;
}
function bestStreak(h) {
  let best = 0, cur = 0;
  const end = new Date(), tk = todayKey();
  for (let x = pd(h.createdAt); x <= end; x = addDays(x, 1)) {
    if (!scheduled(h, x)) continue;
    const k = dk(x);
    if (isDone(h, k)) { cur++; if (cur > best) best = cur; }
    else if (k !== tk) cur = 0;
  }
  return best;
}
function metrics() {
  const ids = new Set(S.habits.map(h => h.id));
  let totalChecks = 0;
  for (const k in S.logs) for (const id in S.logs[k]) if (ids.has(id)) totalChecks++;
  let focusSessions = 0, focusMinutes = 0;
  for (const k in S.focus) { focusSessions += S.focus[k].sessions || 0; focusMinutes += S.focus[k].minutes || 0; }
  const streaks = {}, bests = {};
  let bestCurrent = 0, longest = 0;
  for (const h of activeHabits()) {
    streaks[h.id] = streak(h); bests[h.id] = bestStreak(h);
    bestCurrent = Math.max(bestCurrent, streaks[h.id]); longest = Math.max(longest, bests[h.id]);
  }
  let perfectDays = 0;
  for (const k in S.logs) { const st = dayStats(k); if (st.total > 0 && st.done === st.total) perfectDays++; }
  const notes = Object.values(S.notes).filter(n => n && (n.text || '').trim()).length;
  const xp = totalChecks * 10 + focusSessions * 15 + S.bonus.xp;
  const coins = totalChecks * 2 + focusSessions * 3 + S.bonus.coins - S.spent;
  const level = Math.floor(Math.sqrt(Math.max(0, xp) / 50)) + 1;
  const base = 50 * (level - 1) ** 2, next = 50 * level ** 2;
  const rank = [...RANKS].reverse().find(r => level >= r.lv);
  return { totalChecks, focusSessions, focusMinutes, streaks, bests, bestCurrent, longest, perfectDays, notes, xp, coins, level, base, next, rank };
}
function questList() {
  const k = todayKey(), st = dayStats(k);
  const ctx = { done: st.done, total: st.total, focus: (S.focus[k] || {}).sessions || 0, note: !!(S.notes[k] && (S.notes[k].text || '').trim()) };
  const claimed = S.quests[k] || [];
  return QUESTS.map(q => ({ id: q.id, xp: q.xp, coins: q.coins, ok: q.test(ctx), claimed: claimed.includes(q.id) }));
}
function withLevelCheck(fn) {
  const L0 = metrics().level;
  fn();
  const L1 = metrics().level;
  if (L1 > L0) { setTimeout(() => { toast(t('levelUp', L1)); chime(); confetti(); }, 300); }
}
function daysLabel(days) {
  const s = [...days].sort().join(',');
  if (days.length === 7) return t('everyday');
  if (s === '1,2,3,4,5') return t('weekdays');
  if (s === '0,6') return t('weekends');
  const n = dayNames();
  return [1, 2, 3, 4, 5, 6, 0].filter(d => days.includes(d)).map(d => n[d]).join(' ');
}

/* ================= UI pieces ================= */
function ring(p, size, sw, inner) {
  const r = (size - sw) / 2, c = 2 * Math.PI * r, off = c * (1 - clamp(p, 0, 1)), h = size / 2;
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 ${size} ${size}">
    <circle cx="${h}" cy="${h}" r="${r}" class="ring-bg" stroke-width="${sw}"/>
    <circle cx="${h}" cy="${h}" r="${r}" class="ring-fg" stroke-width="${sw}" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 ${h} ${h})"/>
  </svg><div class="ring-inner">${inner}</div></div>`;
}
function xpBar(M) {
  const p = clamp((M.xp - M.base) / (M.next - M.base) * 100, 0, 100);
  return `<div class="xp"><div class="xp-bar"><i style="width:${p}%"></i></div><small class="muted">${M.xp - M.base} / ${M.next - M.base} XP</small></div>`;
}
function emptyHabits() {
  return `<div class="empty"><div class="empty-ic">🌱</div><p>${t('emptyHabits')}</p><button class="btn" data-act="addHabit">${icon('plus')} ${t('addFirst')}</button></div>`;
}
function questsHtml(qs) {
  return `<div class="quests">${qs.map(q => `
    <div class="quest ${q.ok ? 'ok' : ''} ${q.claimed ? 'claimed' : ''}">
      <span class="q-check">${q.ok ? icon('check') : ''}</span>
      <div class="q-main"><b>${t('q_' + q.id)}</b><small>+${q.xp} XP · 🪙 ${q.coins}</small></div>
      ${q.claimed ? `<span class="muted sm">${t('claimed')}</span>` : `<button class="btn sm" data-act="claim" data-id="${q.id}" ${q.ok ? '' : 'disabled'}>${t('claim')}</button>`}
    </div>`).join('')}</div>`;
}
function statCard(ic, label, val) {
  return `<div class="stat"><div class="s-ic">${ic}</div><b>${val}</b><span>${label}</span></div>`;
}
function barChart(items) {
  return `<div class="bars">${items.map(it => `
    <div class="bar-col" title="${esc(it.label)}: ${it.v == null ? '—' : it.v + '%'} (${it.sub})">
      <div class="bar-val">${it.v == null ? '' : it.v}</div>
      <div class="bar-track"><div class="bar-fill ${it.v == null ? 'none' : ''}" style="height:${it.v ?? 0}%"></div></div>
      <div class="bar-label">${esc(it.label)}</div>
    </div>`).join('')}</div>`;
}
function heatmap(hs, weeks = 52) {
  const today = addDays(new Date(), 0);
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  const start = addDays(monday, -(weeks - 1) * 7);
  let cells = '';
  for (let i = 0; i < weeks * 7; i++) {
    const d = addDays(start, i);
    if (d > today) { cells += '<div class="hm-cell future"></div>'; continue; }
    const r = rate(hs, d, d);
    let lv;
    if (!r.s) lv = 'none';
    else { const p = r.d / r.s; lv = p === 0 ? 0 : p < .34 ? 1 : p < .67 ? 2 : p < 1 ? 3 : 4; }
    cells += `<div class="hm-cell l${lv}" title="${esc(fmtShort(d))}: ${r.d}/${r.s}"></div>`;
  }
  const n = dayNames();
  const labels = [1, 2, 3, 4, 5, 6, 0].map((d, i) => `<span>${i % 2 === 0 ? n[d] : ''}</span>`).join('');
  return `<div class="heatmap-wrap"><div class="hm-days">${labels}</div><div class="heatmap">${cells}</div></div>
    <div class="hm-legend">${t('less')} <div class="hm-cell l0"></div><div class="hm-cell l1"></div><div class="hm-cell l2"></div><div class="hm-cell l3"></div><div class="hm-cell l4"></div> ${t('more')}</div>`;
}

/* ================= Views ================= */
let view = 'today';
let viewKey = todayKey();
let journalKey = todayKey();
let statsFilter = 'all';

function habitRow(h, k, M, dim) {
  const done = isDone(h, k), s = M.streaks[h.id] || 0;
  return `<div class="habit-row ${done ? 'done' : ''} ${dim ? 'dim' : ''}" style="--hc:${h.color}" data-act="toggle" data-id="${h.id}">
    <div class="habit-icon">${h.icon}</div>
    <div class="habit-main">
      <div class="habit-name">${esc(h.name)}</div>
      <div class="habit-meta">${t('cat_' + h.category)} · ${daysLabel(h.days)}${h.goal ? ' · ' + esc(h.goal) : ''}</div>
    </div>
    ${s ? `<span class="streak-chip">🔥 ${s}</span>` : ''}
    <button class="check" tabindex="-1">${icon('check')}</button>
  </div>`;
}

function vToday(M) {
  const k = viewKey, d = pd(k), isToday = k === todayKey();
  const act = activeHabits();
  const sched = act.filter(h => scheduled(h, d));
  const extra = act.filter(h => !scheduled(h, d) && k >= h.createdAt);
  const done = sched.filter(h => isDone(h, k)).length, total = sched.length, p = total ? done / total : 0;
  const hr = new Date().getHours();
  const greet = t(hr < 11 ? 'greetMorning' : hr < 13 ? 'greetNoon' : hr < 18 ? 'greetAfternoon' : 'greetEvening');
  const headline = total === 0 ? t('noHabitsToday') : done === total ? t('allDone') : t('keepGoing', total - done);
  return `
  <div class="page-head">
    <div><h1>${greet}${S.name ? ', ' + esc(S.name) : ''} 👋</h1><p class="muted">${fmtDate(d)}</p></div>
    <div class="day-nav">
      <button class="icon-btn" data-act="dayPrev" title="←">${icon('left')}</button>
      <button class="btn ghost sm" data-act="dayToday" ${isToday ? 'disabled' : ''}>${t('today')}</button>
      <button class="icon-btn" data-act="dayNext" ${isToday ? 'disabled' : ''} title="→">${icon('right')}</button>
    </div>
  </div>
  <div class="grid today-grid">
    <section class="card summary-card">
      ${ring(p, 136, 12, `<b>${Math.round(p * 100)}%</b><span>${done}/${total}</span>`)}
      <div class="summary-info">
        <h3>${headline}</h3>
        <div class="mini-stats">
          <div><span class="muted">${t('level')}</span><b>${M.level}</b></div>
          <div><span class="muted">${t('bestStreak')}</span><b>🔥 ${M.bestCurrent}</b></div>
          <div><span class="muted">${t('coins')}</span><b>🪙 ${M.coins}</b></div>
        </div>
        ${xpBar(M)}
      </div>
    </section>
    <section class="card">
      <div class="card-head"><h2>${t('dailyQuests')}</h2><button class="btn ghost sm" data-act="go" data-view="rewards">${t('viewAll')}</button></div>
      ${questsHtml(questList().slice(0, 3))}
    </section>
  </div>
  ${TT.todayCard(k)}
  <section class="card">
    <div class="card-head">
      <h2>${t('habitsFor', isToday ? t('todayLower') : fmtShort(d))}</h2>
      <button class="btn sm" data-act="addHabit">${icon('plus')} ${t('addHabit')}</button>
    </div>
    ${act.length === 0 ? emptyHabits() : `
      <div class="habit-list">${sched.map(h => habitRow(h, k, M)).join('') || `<p class="muted">${t('noHabitsToday')}</p>`}</div>
      ${extra.length ? `<details class="extra"><summary>${t('notScheduled', extra.length)}</summary><div class="habit-list">${extra.map(h => habitRow(h, k, M, true)).join('')}</div></details>` : ''}`}
  </section>`;
}

function vHabits(M) {
  const act = activeHabits(), arch = S.habits.filter(h => h.archived);
  const row = (h, i, arr) => `
    <div class="manage-row" style="--hc:${h.color}">
      <div class="habit-icon">${h.icon}</div>
      <div class="habit-main">
        <div class="habit-name">${esc(h.name)}</div>
        <div class="habit-meta">${t('cat_' + h.category)} · ${daysLabel(h.days)}${h.archived ? '' : ` · 🔥 ${M.streaks[h.id] || 0} · ${t('best')} ${M.bests[h.id] || 0}`}</div>
      </div>
      <div class="row-actions">
        ${h.archived
          ? `<button class="icon-btn" title="${t('restore')}" data-act="restoreHabit" data-id="${h.id}">${icon('restore')}</button>`
          : `<button class="icon-btn" title="${t('moveUp')}" data-act="moveHabit" data-dir="-1" data-id="${h.id}" ${i === 0 ? 'disabled' : ''}>${icon('up')}</button>
             <button class="icon-btn" title="${t('moveDown')}" data-act="moveHabit" data-dir="1" data-id="${h.id}" ${i === arr.length - 1 ? 'disabled' : ''}>${icon('down')}</button>
             <button class="icon-btn" title="${t('edit')}" data-act="editHabit" data-id="${h.id}">${icon('edit')}</button>
             <button class="icon-btn" title="${t('archive')}" data-act="archiveHabit" data-id="${h.id}">${icon('archive')}</button>`}
        <button class="icon-btn danger" title="${t('delete')}" data-act="deleteHabit" data-id="${h.id}">${icon('trash')}</button>
      </div>
    </div>`;
  return `
  <div class="page-head">
    <div><h1>${t('nav_habits')}</h1><p class="muted">${t('habitsSub', act.length)}</p></div>
    <button class="btn" data-act="addHabit">${icon('plus')} ${t('addHabit')}</button>
  </div>
  <section class="card">${act.length ? `<div class="manage-list">${act.map(row).join('')}</div>` : emptyHabits()}</section>
  ${arch.length ? `<section class="card"><div class="card-head"><h2>${t('archived')} (${arch.length})</h2></div><div class="manage-list">${arch.map(row).join('')}</div></section>` : ''}`;
}

function vStats(M) {
  const act = activeHabits();
  if (statsFilter !== 'all' && !act.some(h => h.id === statsFilter)) statsFilter = 'all';
  const hs = statsFilter === 'all' ? act : act.filter(h => h.id === statsFilter);
  const now = new Date();
  const r7 = rate(hs, addDays(now, -6), now), r30 = rate(hs, addDays(now, -29), now);
  const ids = new Set(hs.map(h => h.id));
  let total = 0;
  for (const k in S.logs) for (const id in S.logs[k]) if (ids.has(id)) total++;
  const cur = Math.max(0, ...hs.map(h => M.streaks[h.id] || 0));
  const best = Math.max(0, ...hs.map(h => M.bests[h.id] || 0));
  const last14 = [];
  for (let i = 13; i >= 0; i--) {
    const d = addDays(now, -i), r = rate(hs, d, d);
    last14.push({ label: `${d.getDate()}/${d.getMonth() + 1}`, v: r.s ? Math.round(r.d / r.s * 100) : null, sub: `${r.d}/${r.s}` });
  }
  const n = dayNames();
  const weekday = [1, 2, 3, 4, 5, 6, 0].map(wd => {
    let s = 0, dn = 0;
    for (let i = 0; i < 84; i++) {
      const d = addDays(now, -i);
      if (d.getDay() !== wd) continue;
      for (const h of hs) if (scheduled(h, d)) { s++; if (isDone(h, dk(d))) dn++; }
    }
    return { label: n[wd], v: s ? Math.round(dn / s * 100) : null, sub: `${dn}/${s}` };
  });
  return `
  <div class="page-head">
    <div><h1>${t('nav_stats')}</h1><p class="muted">${t('statsSub')}</p></div>
    <select class="select" data-change="statsFilter">
      <option value="all">${t('allHabits')}</option>
      ${act.map(h => `<option value="${h.id}" ${statsFilter === h.id ? 'selected' : ''}>${h.icon} ${esc(h.name)}</option>`).join('')}
    </select>
  </div>
  <div class="stat-grid">
    ${statCard('✅', t('totalDone'), total)}
    ${statCard('📅', t('rate7'), pctTxt(r7))}
    ${statCard('📈', t('rate30'), pctTxt(r30))}
    ${statCard('🔥', t('curStreak'), `${cur} ${t('days')}`)}
    ${statCard('🏆', t('longestStreak'), `${best} ${t('days')}`)}
    ${statCard('⏱️', t('focusTime'), fmtMin(M.focusMinutes))}
  </div>
  <section class="card">
    <div class="card-head"><h2>${t('heatmapTitle')}</h2><span class="muted sm">${t('last26w')}</span></div>
    ${heatmap(hs)}
  </section>
  <div class="grid two">
    <section class="card"><div class="card-head"><h2>${t('last14')}</h2><span class="muted sm">%</span></div>${barChart(last14)}</section>
    <section class="card"><div class="card-head"><h2>${t('byWeekday')}</h2><span class="muted sm">${t('last12w')}</span></div>${barChart(weekday)}</section>
  </div>
  <section class="card">
    <div class="card-head"><h2>${t('perHabit')}</h2></div>
    ${act.length ? `<div class="table">
      <div class="tr th"><div>${t('habit')}</div><div>${t('curStreak')}</div><div>${t('longestStreak')}</div><div>${t('rate30')}</div><div>${t('total')}</div></div>
      ${act.map(h => {
        const r = rate([h], addDays(now, -29), now);
        let c = 0; for (const k in S.logs) if (S.logs[k][h.id]) c++;
        return `<div class="tr">
          <div class="td-name"><span class="dot" style="background:${h.color}"></span>${h.icon} ${esc(h.name)}</div>
          <div>🔥 ${M.streaks[h.id] || 0}</div>
          <div>${M.bests[h.id] || 0}</div>
          <div><div class="mini-bar"><i style="width:${r.s ? r.d / r.s * 100 : 0}%;background:${h.color}"></i></div><span class="sm muted">${pctTxt(r)}</span></div>
          <div>${c}</div>
        </div>`;
      }).join('')}
    </div>` : `<p class="muted">${t('noData')}</p>`}
  </section>`;
}

function vJournal() {
  const k = journalKey, n = S.notes[k] || { text: '', mood: 0 }, isToday = k === todayKey();
  const entries = Object.keys(S.notes)
    .filter(x => S.notes[x] && ((S.notes[x].text || '').trim() || S.notes[x].mood))
    .sort().reverse().slice(0, 40);
  const st = dayStats(k);
  return `
  <div class="page-head">
    <div><h1>${t('nav_journal')}</h1><p class="muted">${t('journalSub')}</p></div>
    <div class="day-nav">
      <button class="icon-btn" data-act="jPrev">${icon('left')}</button>
      <input type="date" class="select" data-change="journalDate" value="${k}" max="${todayKey()}">
      <button class="icon-btn" data-act="jNext" ${isToday ? 'disabled' : ''}>${icon('right')}</button>
    </div>
  </div>
  <div class="grid journal-grid">
    <section class="card">
      <div class="card-head"><h2>${fmtDate(pd(k))}</h2><span class="muted sm" id="saveState">${t('autoSave')}</span></div>
      <div class="field"><span>${t('moodQ')}</span>
        <div class="moods">${MOODS.map((m, i) => `<button class="mood ${n.mood === i + 1 ? 'on' : ''}" data-act="setMood" data-v="${i + 1}" title="${t('mood' + (i + 1))}">${m}</button>`).join('')}</div>
      </div>
      <div class="field"><span>${t('noteQ')}</span><textarea id="noteText" rows="11" placeholder="${t('notePh')}">${esc(n.text)}</textarea></div>
      <p class="muted sm">${t('dayProgress', st.done, st.total)}</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>${t('recentEntries')}</h2></div>
      ${entries.length ? `<div class="entries">${entries.map(x => {
        const e = S.notes[x];
        return `<button class="entry ${x === k ? 'on' : ''}" data-act="openNote" data-k="${x}">
          <div class="entry-top"><b>${esc(fmtShort(pd(x)))}</b><span>${e.mood ? MOODS[e.mood - 1] : ''}</span></div>
          <p>${esc((e.text || '').slice(0, 100)) || '—'}</p>
        </button>`;
      }).join('')}</div>` : `<p class="muted">${t('noEntries')}</p>`}
    </section>
  </div>`;
}

/* ---------- Focus timer ---------- */
const T = { mode: 'focus', running: false, end: 0, remaining: 0, total: 0, cycle: 0 };
const modeSecs = m => (m === 'focus' ? S.settings.focusMin : m === 'short' ? S.settings.breakMin : S.settings.longBreakMin) * 60;
function resetTimer(mode = T.mode) { T.mode = mode; T.running = false; T.total = modeSecs(mode); T.remaining = T.total; }
resetTimer('focus');

function vFocus(M) {
  const f = S.focus[todayKey()] || { sessions: 0, minutes: 0 };
  const size = 260, sw = 12, r = (size - sw) / 2, c = 2 * Math.PI * r;
  return `
  <div class="page-head"><div><h1>${t('nav_focus')}</h1><p class="muted">${t('focusSub')}</p></div></div>
  <div class="grid focus-grid">
    <section class="card focus-card mode-${T.mode}">
      <div class="seg">${['focus', 'short', 'long'].map(m => `<button class="${T.mode === m ? 'on' : ''}" data-act="timerMode" data-v="${m}">${t('mode_' + m)}</button>`).join('')}</div>
      <div class="timer-ring">
        <svg viewBox="0 0 ${size} ${size}" class="tr-svg">
          <circle cx="130" cy="130" r="${r}" class="ring-bg" stroke-width="${sw}"/>
          <circle id="timerRing" cx="130" cy="130" r="${r}" class="ring-fg" stroke-width="${sw}" stroke-dasharray="${c}" stroke-dashoffset="0" transform="rotate(-90 130 130)"/>
        </svg>
        <div class="timer-center"><div id="timerText" class="timer-text">${fmtTime(T.remaining)}</div><div class="muted">${t('mode_' + T.mode)}</div></div>
      </div>
      <div class="timer-actions">
        <button class="icon-btn lg" data-act="timerReset" title="${t('reset')}">${icon('restore')}</button>
        <button class="btn xl" id="timerBtn" data-act="timerToggle"></button>
        <button class="icon-btn lg" data-act="timerSkip" title="${t('skip')}">${icon('skip')}</button>
      </div>
      <div class="cycle-dots">${[0, 1, 2, 3].map(i => `<i class="${i < T.cycle % 4 ? 'on' : ''}"></i>`).join('')}</div>
    </section>
    <div class="stack">
      <section class="card">
        <div class="card-head"><h2>${t('todayFocus')}</h2></div>
        <div class="mini-stats big">
          <div><span class="muted">${t('sessions')}</span><b>${f.sessions}</b></div>
          <div><span class="muted">${t('minutes')}</span><b>${f.minutes}</b></div>
          <div><span class="muted">${t('allTime')}</span><b>${fmtMin(M.focusMinutes)}</b></div>
        </div>
      </section>
      <section class="card">
        <div class="card-head"><h2>${t('durations')}</h2></div>
        <div class="dur-grid">${[['focusMin', 'mode_focus'], ['breakMin', 'mode_short'], ['longBreakMin', 'mode_long']].map(([key, l]) =>
          `<label class="field"><span>${t(l)} (${t('min')})</span><input type="number" min="1" max="180" value="${S.settings[key]}" data-change="setting" data-key="${key}"></label>`).join('')}</div>
        <label class="switch-row"><span>${t('sound')}</span><input type="checkbox" ${S.settings.sound ? 'checked' : ''} data-change="setting" data-key="sound"></label>
      </section>
      <section class="card tips"><h3>💡 ${t('tipTitle')}</h3><p class="muted">${t('tipText')}</p></section>
    </div>
  </div>`;
}
function updateTimerUI() {
  const txt = fmtTime(T.remaining);
  const el = $('#timerText'); if (el) el.textContent = txt;
  const rg = $('#timerRing');
  if (rg) { const c = +rg.getAttribute('stroke-dasharray'); rg.setAttribute('stroke-dashoffset', c * (1 - T.remaining / T.total)); }
  const b = $('#timerBtn');
  if (b) b.innerHTML = T.running ? `${icon('pause')} ${t('pause')}` : `${icon('play')} ${T.remaining < T.total ? t('resume') : t('start')}`;
  document.title = T.running ? `${txt} · ${t('mode_' + T.mode)}` : 'HabitFlow';
}
function finishTimer(skipped) {
  T.running = false;
  let next;
  if (T.mode === 'focus') {
    if (!skipped) {
      withLevelCheck(() => {
        const k = todayKey(), f = S.focus[k] || (S.focus[k] = { sessions: 0, minutes: 0 });
        f.sessions++; f.minutes += S.settings.focusMin; save();
      });
      toast(t('focusDone')); chime(); notify(t('focusDone'));
    }
    T.cycle++;
    next = T.cycle % 4 === 0 ? 'long' : 'short';
  } else {
    if (!skipped) { toast(t('breakDone')); chime(); notify(t('breakDone')); }
    next = 'focus';
  }
  resetTimer(next);
  render();
}
setInterval(() => {
  if (!T.running) return;
  T.remaining = Math.max(0, Math.ceil((T.end - Date.now()) / 1000));
  if (T.remaining <= 0) finishTimer(false); else updateTimerUI();
}, 250);
function notify(msg) {
  try { if ('Notification' in window && Notification.permission === 'granted' && document.hidden) new Notification('HabitFlow', { body: msg }); } catch (e) { /* ignore */ }
}

function vRewards(M) {
  const shop = (list, kind) => list.map(it => {
    const own = S.owned[kind].includes(it.id), cur = (kind === 'themes' ? S.theme : S.title) === it.id;
    const vis = kind === 'themes' ? `<span class="sw-lg" style="background:${it.color}"></span>` : `<span class="title-ic">${it.icon}</span>`;
    const name = t((kind === 'themes' ? 'theme_' : 'title_') + it.id);
    return `<button class="shop-item ${cur ? 'cur' : ''}" data-act="buy" data-kind="${kind}" data-id="${it.id}">${vis}<b>${name}</b><small>${cur ? t('inUse') : own ? t('apply') : '🪙 ' + it.price}</small></button>`;
  }).join('');
  const got = ACH.filter(a => a.test(M)).length;
  return `
  <div class="page-head">
    <div><h1>${t('nav_rewards')}</h1><p class="muted">${t('rewardsSub')}</p></div>
    <div class="coin-pill">🪙 ${M.coins}</div>
  </div>
  <section class="card level-card">
    <div class="lv-badge">${M.rank.icon}</div>
    <div class="lv-info">
      <div class="lv-top"><h2>${t('rank_' + M.rank.lv)} · ${t('level')} ${M.level}</h2><span class="title-chip">${t('title_' + S.title)}</span></div>
      ${xpBar(M)}
      <p class="muted sm">${t('xpHow')}</p>
    </div>
  </section>
  <div class="grid two">
    <section class="card"><div class="card-head"><h2>${t('dailyQuests')}</h2><span class="muted sm">${t('resetsDaily')}</span></div>${questsHtml(questList())}</section>
    <section class="card"><div class="card-head"><h2>${t('rankTiers')}</h2></div>
      <div class="ranks">${RANKS.map(r => `<div class="rank ${M.level >= r.lv ? 'on' : ''} ${M.rank.lv === r.lv ? 'cur' : ''}"><span>${r.icon}</span><b>${t('rank_' + r.lv)}</b><small>${t('level')} ${r.lv}+</small></div>`).join('')}</div>
    </section>
  </div>
  <section class="card">
    <div class="card-head"><h2>${t('achievements')}</h2><span class="muted sm">${got}/${ACH.length}</span></div>
    <div class="ach-grid">${ACH.map(a => `<div class="ach ${a.test(M) ? 'on' : ''}"><div class="ach-ic">${a.icon}</div><b>${t('ach_' + a.id)}</b><small>${t('achd_' + a.id)}</small></div>`).join('')}</div>
  </section>
  <section class="card"><div class="card-head"><h2>${t('shopThemes')}</h2></div><div class="shop-grid">${shop(THEMES, 'themes')}</div></section>
  <section class="card"><div class="card-head"><h2>${t('shopTitles')}</h2></div><div class="shop-grid">${shop(TITLES, 'titles')}</div></section>`;
}

function vSettings() {
  const sel = (key, opts) => `<select class="select" data-change="setting" data-key="${key}">${opts.map(([v, l]) => `<option value="${v}" ${S.settings[key] === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  return `
  <div class="page-head"><div><h1>${t('nav_settings')}</h1><p class="muted">${t('settingsSub')}</p></div></div>
  <section class="card">
    <div class="card-head"><h2>${t('personal')}</h2></div>
    <div class="settings-list">
      <label class="set-row"><div><b>${t('yourName')}</b><small>${t('yourNameD')}</small></div><input class="select" value="${esc(S.name)}" maxlength="30" data-change="name" placeholder="${t('namePh')}"></label>
      <label class="set-row"><div><b>${t('language')}</b></div>${sel('lang', [['vi', 'Tiếng Việt'], ['en', 'English']])}</label>
      <label class="set-row"><div><b>${t('appearance')}</b></div>${sel('mode', [['light', t('light')], ['dark', t('dark')]])}</label>
      <label class="set-row"><div><b>${t('sound')}</b><small>${t('soundD')}</small></div><input type="checkbox" ${S.settings.sound ? 'checked' : ''} data-change="setting" data-key="sound"></label>
    </div>
  </section>
  <section class="card">
    <div class="card-head"><h2>${t('data')}</h2></div>
    <p class="muted">${t('dataD')}</p>
    <div class="btn-row">
      <button class="btn" data-act="exportData">${icon('download')} ${t('export')}</button>
      <button class="btn ghost" data-act="importData">${icon('upload')} ${t('import')}</button>
      <button class="btn danger" data-act="resetData">${icon('trash')} ${t('resetAll')}</button>
    </div>
    <input type="file" id="importFile" accept=".json,application/json" hidden data-change="import">
  </section>
  <section class="card"><div class="card-head"><h2>${t('about')}</h2></div><p class="muted">${t('aboutD')}</p></section>`;
}

/* ================= Habit form (modal) ================= */
let draft = null;
function habitForm() {
  const d = draft;
  const n = dayNames();
  return `
  <div class="modal-head"><h2>${d.id ? t('editHabit') : t('newHabit')}</h2><button class="icon-btn" data-act="closeModal">${icon('x')}</button></div>
  <div class="modal-body">
    <div class="name-row">
      <div class="habit-icon" style="--hc:${d.color}">${d.icon}</div>
      <label class="field"><span>${t('habitName')}</span><input id="hfName" maxlength="60" value="${esc(d.name)}" placeholder="${t('habitNamePh')}" autocomplete="off"></label>
    </div>
    <div class="field"><span>${t('icon')}</span>
      <div class="icon-grid">${ICONS.map(i => `<button class="pick ${d.icon === i ? 'on' : ''}" data-act="pickIcon" data-v="${i}">${i}</button>`).join('')}</div>
    </div>
    <div class="field"><span>${t('color')}</span>
      <div class="color-row">${COLORS.map(c => `<button class="swatch ${d.color === c ? 'on' : ''}" style="background:${c}" data-act="pickColor" data-v="${c}"></button>`).join('')}</div>
    </div>
    <div class="field"><span>${t('schedule')}</span>
      <div class="days-row">${[1, 2, 3, 4, 5, 6, 0].map(i => `<button class="day ${d.days.includes(i) ? 'on' : ''}" data-act="toggleDay" data-v="${i}">${n[i]}</button>`).join('')}</div>
      <div class="presets">
        <button class="chip" data-act="presetDays" data-v="all">${t('everyday')}</button>
        <button class="chip" data-act="presetDays" data-v="wd">${t('weekdays')}</button>
        <button class="chip" data-act="presetDays" data-v="we">${t('weekends')}</button>
      </div>
    </div>
    <div class="two-col">
      <label class="field"><span>${t('category')}</span><select id="hfCat" data-change="hfCat">${CATS.map(c => `<option value="${c}" ${d.category === c ? 'selected' : ''}>${t('cat_' + c)}</option>`).join('')}</select></label>
      <label class="field"><span>${t('startDate')}</span><input type="date" id="hfStart" data-change="hfStart" value="${d.createdAt}" max="${todayKey()}"></label>
    </div>
    <label class="field"><span>${t('goal')}</span><input id="hfGoal" maxlength="40" value="${esc(d.goal || '')}" placeholder="${t('goalPh')}" autocomplete="off"></label>
  </div>
  <div class="modal-foot">
    <button class="btn ghost" data-act="closeModal">${t('cancel')}</button>
    <button class="btn" data-act="saveHabit">${t('save')}</button>
  </div>`;
}
function habitModal(id) {
  const h = id ? S.habits.find(x => x.id === id) : null;
  draft = h ? JSON.parse(JSON.stringify(h))
    : { name: '', icon: '🎯', color: COLORS[0], days: [0, 1, 2, 3, 4, 5, 6], category: 'health', goal: '', createdAt: todayKey() };
  openModal(habitForm());
  setTimeout(() => $('#hfName')?.focus(), 30);
}
function refreshForm() {
  const m = $('.modal'); if (!m) return;
  const sc = m.scrollTop; m.innerHTML = habitForm(); m.scrollTop = sc;
}
function openModal(html) {
  $('#modal').innerHTML = `<div class="modal-bg" data-act="closeModalBg"><div class="modal" role="dialog">${html}</div></div>`;
}
function closeModal() { $('#modal').innerHTML = ''; draft = null; TT.onClose(); }

/* ================= Effects ================= */
let toastTimer;
function toast(msg) {
  const el = $('#toast'); if (!el) return;
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
let actx;
function beep(f = 660, dur = 0.12) {
  if (!S.settings.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain(), now = actx.currentTime;
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.18, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g).connect(actx.destination); o.start(now); o.stop(now + dur + 0.02);
  } catch (e) { /* ignore */ }
}
function chime() { beep(660, .18); setTimeout(() => beep(880, .18), 180); setTimeout(() => beep(1046, .32), 360); }
function confetti() {
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9', '#ec4899', '#8b5cf6'];
  for (let i = 0; i < 70; i++) {
    const s = document.createElement('i');
    s.style.left = Math.random() * 100 + '%';
    s.style.background = cols[i % cols.length];
    s.style.animationDelay = Math.random() * 0.5 + 's';
    s.style.animationDuration = 1.8 + Math.random() * 1.4 + 's';
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 4000);
}

/* ================= Render ================= */
function applyTheme() {
  const r = document.documentElement;
  r.dataset.mode = S.settings.mode;
  r.lang = S.settings.lang;
  r.style.setProperty('--accent', (THEMES.find(x => x.id === S.theme) || THEMES[0]).color);
}
function renderNav(M) {
  const items = NAV.map(v => `<button class="nav-item ${view === v ? 'active' : ''}" data-act="go" data-view="${v}">${icon(v)}<span>${t('nav_' + v)}</span>${v === 'focus' && T.running ? '<i class="live-dot"></i>' : ''}</button>`).join('');
  $('#sidebar').innerHTML = `
    <div class="brand"><div class="logo">${icon('logo')}</div><div><b>HabitFlow</b><small>${t('tagline')}</small></div></div>
    <nav class="nav">${items}</nav>
    <div class="side-card" data-act="go" data-view="rewards">
      <div class="side-rank"><span class="rank-ic">${M.rank.icon}</span><div><b>${t('rank_' + M.rank.lv)}</b><small>${t('title_' + S.title)}</small></div></div>
      ${xpBar(M)}
      <div class="side-foot"><span>${t('level')} ${M.level}</span><span>🪙 ${M.coins}</span></div>
    </div>`;
  $('#bottomnav').innerHTML = items;
}
const VIEWS = { timetable: () => TT.view(), today: vToday, habits: vHabits, stats: vStats, journal: vJournal, focus: vFocus, rewards: vRewards, settings: vSettings };
function render() {
  applyTheme();
  const M = metrics();
  renderNav(M);
  $('#view').innerHTML = VIEWS[view](M);
  if (view === 'focus') updateTimerUI();
  const hm = $('.heatmap'); if (hm) hm.scrollLeft = hm.scrollWidth;
  if (view === 'timetable') TT.afterRender();
}

/* ================= Actions ================= */
function toggleHabit(id, k) {
  const h = S.habits.find(x => x.id === id); if (!h) return;
  const before = dayStats(k);
  withLevelCheck(() => {
    const day = S.logs[k] || (S.logs[k] = {});
    if (day[id]) { delete day[id]; if (!Object.keys(day).length) delete S.logs[k]; }
    else { day[id] = 1; beep(740, .1); }
    save();
  });
  const after = dayStats(k);
  if (after.total > 0 && after.done === after.total && before.done < before.total) {
    confetti(); toast(t('toastAllDone')); setTimeout(chime, 150);
  }
  render();
}

const A = {
  go: el => { view = el.dataset.view; render(); window.scrollTo(0, 0); },
  dayPrev: () => { viewKey = dk(addDays(pd(viewKey), -1)); render(); },
  dayNext: () => { const n = dk(addDays(pd(viewKey), 1)); if (n <= todayKey()) { viewKey = n; render(); } },
  dayToday: () => { viewKey = todayKey(); render(); },
  toggle: el => toggleHabit(el.dataset.id, viewKey),

  addHabit: () => habitModal(),
  editHabit: el => habitModal(el.dataset.id),
  archiveHabit: el => { const h = S.habits.find(x => x.id === el.dataset.id); if (h) { h.archived = true; save(); render(); toast(t('archivedToast')); } },
  restoreHabit: el => { const h = S.habits.find(x => x.id === el.dataset.id); if (h) { h.archived = false; save(); render(); toast(t('restoredToast')); } },
  deleteHabit: el => {
    const h = S.habits.find(x => x.id === el.dataset.id); if (!h) return;
    if (!confirm(t('deleteConfirm', h.name))) return;
    S.habits = S.habits.filter(x => x.id !== h.id);
    for (const k in S.logs) { delete S.logs[k][h.id]; if (!Object.keys(S.logs[k]).length) delete S.logs[k]; }
    save(); render(); toast(t('deletedToast'));
  },
  moveHabit: el => {
    const act = activeHabits(), i = act.findIndex(h => h.id === el.dataset.id), j = i + Number(el.dataset.dir);
    if (i < 0 || j < 0 || j >= act.length) return;
    const a = S.habits.indexOf(act[i]), b = S.habits.indexOf(act[j]);
    [S.habits[a], S.habits[b]] = [S.habits[b], S.habits[a]];
    save(); render();
  },
  pickIcon: el => { draft.icon = el.dataset.v; refreshForm(); },
  pickColor: el => { draft.color = el.dataset.v; refreshForm(); },
  toggleDay: el => {
    const v = Number(el.dataset.v);
    draft.days = draft.days.includes(v) ? draft.days.filter(x => x !== v) : [...draft.days, v];
    refreshForm();
  },
  presetDays: el => { draft.days = { all: [0, 1, 2, 3, 4, 5, 6], wd: [1, 2, 3, 4, 5], we: [0, 6] }[el.dataset.v]; refreshForm(); },
  saveHabit: () => {
    const d = draft; d.name = (d.name || '').trim();
    if (!d.name) { toast(t('needName')); $('#hfName')?.focus(); return; }
    if (!d.days.length) { toast(t('needDays')); return; }
    if (!isDateKey(d.createdAt) || d.createdAt > todayKey()) d.createdAt = todayKey();
    if (d.id) { const i = S.habits.findIndex(h => h.id === d.id); if (i >= 0) S.habits[i] = { ...S.habits[i], ...d }; }
    else S.habits.push({ ...d, id: uid(), archived: false });
    save(); closeModal(); render(); toast(t('saved'));
  },
  closeModal: () => closeModal(),
  closeModalBg: (el, e) => { if (e.target === el) closeModal(); },

  claim: el => {
    const q = questList().find(x => x.id === el.dataset.id);
    if (!q || !q.ok || q.claimed) return;
    withLevelCheck(() => {
      const k = todayKey();
      (S.quests[k] || (S.quests[k] = [])).push(q.id);
      S.bonus.xp += q.xp; S.bonus.coins += q.coins; save();
    });
    toast(t('questClaimed', q.xp, q.coins)); beep(880, .12);
    render();
  },
  buy: el => {
    const kind = el.dataset.kind, id = el.dataset.id;
    const list = kind === 'themes' ? THEMES : TITLES, it = list.find(x => x.id === id); if (!it) return;
    const setCur = () => { if (kind === 'themes') S.theme = id; else S.title = id; };
    if (S.owned[kind].includes(id)) { setCur(); save(); render(); toast(t('applied')); return; }
    if (metrics().coins < it.price) { toast(t('notEnough')); return; }
    S.spent += it.price; S.owned[kind].push(id); setCur(); save(); render(); toast(t('bought')); chime();
  },

  setMood: el => {
    const v = Number(el.dataset.v), n = S.notes[journalKey] || { text: '', mood: 0 };
    n.mood = n.mood === v ? 0 : v;
    if (!n.mood && !(n.text || '').trim()) delete S.notes[journalKey]; else S.notes[journalKey] = n;
    save(); render();
  },
  openNote: el => { journalKey = el.dataset.k; render(); },
  jPrev: () => { journalKey = dk(addDays(pd(journalKey), -1)); render(); },
  jNext: () => { const n = dk(addDays(pd(journalKey), 1)); if (n <= todayKey()) { journalKey = n; render(); } },

  timerToggle: () => {
    if (T.running) { T.remaining = Math.max(0, Math.ceil((T.end - Date.now()) / 1000)); T.running = false; }
    else {
      T.end = Date.now() + T.remaining * 1000; T.running = true;
      try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (e) { /* ignore */ }
    }
    render();
  },
  timerReset: () => { resetTimer(T.mode); render(); },
  timerSkip: () => finishTimer(true),
  timerMode: el => { resetTimer(el.dataset.v); render(); },

  exportData: () => {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `habitflow-backup-${todayKey()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  importData: () => $('#importFile')?.click(),
  resetData: () => {
    if (!confirm(t('resetConfirm'))) return;
    const lang = S.settings.lang;
    S = defaults(); S.settings.lang = lang; save();
    resetTimer('focus'); viewKey = journalKey = todayKey(); render(); toast(t('resetDone'));
  },
};
Object.assign(A, TT.actions);

/* ================= Events ================= */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = A[el.dataset.act]; if (!fn) return;
  if (el.tagName === 'BUTTON' && el.disabled) return;
  fn(el, e);
});
let noteTimer;
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'noteText') {
    const n = S.notes[journalKey] || { text: '', mood: 0 };
    n.text = el.value;
    if (!n.text.trim() && !n.mood) delete S.notes[journalKey]; else S.notes[journalKey] = n;
    const st = $('#saveState'); if (st) st.textContent = t('saving');
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { save(); const s2 = $('#saveState'); if (s2) s2.textContent = '✓ ' + t('saved'); }, 500);
  }
  if (draft && el.id === 'hfName') draft.name = el.value;
  if (draft && el.id === 'hfGoal') draft.goal = el.value;
  TT.onInput(el);
});
document.addEventListener('change', e => {
  const el = e.target, c = el.dataset.change; if (!c) return;
  switch (c) {
    case 'statsFilter': statsFilter = el.value; render(); break;
    case 'journalDate': if (isDateKey(el.value) && el.value <= todayKey()) { journalKey = el.value; render(); } break;
    case 'hfCat': if (draft) draft.category = el.value; break;
    case 'hfStart': if (draft && isDateKey(el.value) && el.value <= todayKey()) draft.createdAt = el.value; break;
    case 'name': S.name = el.value.trim().slice(0, 30); save(); render(); break;
    case 'setting': {
      const k = el.dataset.key;
      const v = el.type === 'checkbox' ? el.checked : el.type === 'number' ? clamp(parseInt(el.value, 10) || 1, 1, 180) : el.value;
      S.settings[k] = v; save();
      if (['focusMin', 'breakMin', 'longBreakMin'].includes(k) && !T.running) resetTimer(T.mode);
      render(); break;
    }
    case 'import': {
      const f = el.files && el.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const d = JSON.parse(rd.result);
          if (!d || !Array.isArray(d.habits)) throw new Error('bad');
          S = normalize(d); save(); resetTimer('focus'); render(); toast(t('imported'));
        } catch (err) { toast(t('importFail')); }
      };
      rd.readAsText(f);
      el.value = '';
      break;
    }
    default: TT.onChange(el, c);
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#modal').innerHTML) { closeModal(); return; }
  if ((view === 'timetable' || $('#evTitle')) && TT.onKey(e)) return;
  if (e.key === 'Enter' && draft && e.target.tagName === 'INPUT' && e.target.type !== 'date') A.saveHabit();
});
// Tự chuyển sang ngày mới khi qua nửa đêm
let lastDay = todayKey();
setInterval(() => {
  const k = todayKey();
  if (k !== lastDay) {
    if (viewKey === lastDay) viewKey = k;
    if (journalKey === lastDay) journalKey = k;
    lastDay = k;
    if (!draft) render();
  }
}, 30000);

const fromHash = location.hash.slice(1);
if (NAV.includes(fromHash)) view = fromHash;
render();
if (firstRun) setTimeout(() => toast(t('welcome')), 400);
})();
