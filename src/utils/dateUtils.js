/**
 * Pure date and calendar helper functions using local YYYY-MM-DD civil date keys.
 * Owner: Feng Kaiduo
 */

/** 将 JS Date 对象格式化为本地 YYYY-MM-DD 字符串（年/月/日均补零至固定位数） */
export function getTodayKey(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 将 YYYY-MM-DD 字符串解析为本地 Date 对象：
 * 刻意将时间锁定在本地中午 12:00，避免零点跨时区或夏令时切换导致日期退后一天。
 */
export function parseDateKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(0);
  date.setHours(12, 0, 0, 0);
  date.setFullYear(year, month - 1, day);
  return date;
}

/** 校验字符串是否为合法的 YYYY-MM-DD 日历日期（可自动拦截如 2026-02-29 等不存在日期） */
export function isValidDateKey(key) {
  // 先检查格式是否为 4位-2位-2位，并拒绝 0000 年
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || key.startsWith('0000')) {
    return false;
  }
  // 解析后再反向格式化：如果 JS Date 自动顺延进位（如 2月29日 变 3月1日），这里必然不等
  return getTodayKey(parseDateKey(key)) === key;
}

/** 校验 24 小时制 HH:MM 时间格式（合法范围 00:00 到 23:59） */
export function isValidTime(time) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

/** 将 JS Date 对象格式化为本地 24 小时制 HH:MM 字符串 */
export function getCurrentTimeKey(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/** 返回将指定 YYYY-MM-DD 日期键偏移 offset 天（正数向后、负数向前）后的新日期键 */
export function addDays(key, offset) {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + offset);
  return getTodayKey(date);
}

/** 使用新加坡英语区域设置（en-SG）将 YYYY-MM-DD 日期键格式化为可读日期 */
export function formatDisplayDate(key, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  // 空值或非法日期键统一返回 'No due date'
  if (!key || !isValidDateKey(key)) {
    return 'No due date';
  }
  return new Intl.DateTimeFormat('en-SG', options).format(parseDateKey(key));
}

/** 将月份键（YYYY-MM-01）向前或向后移动 offset 个月，并固定落在目标月 1 号 */
export function moveMonth(monthKey, offset) {
  const date = parseDateKey(monthKey);
  date.setMonth(date.getMonth() + offset, 1);
  return getTodayKey(date);
}

/**
 * 构建以周一为第一列的 7 列月历日期键数组：
 * 自动包含上个月末尾补齐天数和下个月开头补齐天数，总格子数永远是 7 的整数倍。
 */
export function getMonthGrid(monthKey) {
  const firstDay = parseDateKey(monthKey);
  firstDay.setDate(1);
  // 将 JS 默认的 Sunday=0..Saturday=6 映射为 Monday=0..Sunday=6，算出月初前需要补几天
  const leadingDays = (firstDay.getDay() + 6) % 7;

  // 下个月第 0 天即当前月的最后一天，用来读取当月总天数
  const lastDay = parseDateKey(moveMonth(monthKey, 1));
  lastDay.setDate(0);
  // 向上取整到 7 的倍数，保证日历网格每行完整
  const totalCells = Math.ceil((leadingDays + lastDay.getDate()) / 7) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const cellDate = new Date(firstDay);
    cellDate.setDate(1 - leadingDays + index);
    return getTodayKey(cellDate);
  });
}

/**
 * 统一截止状态机：根据任务完成状态、本地日期与当前分钟数，返回互斥状态：
 * 'completed' | 'pending' | 'dueToday' | 'overdue'。
 * （所有未完成状态统一属于 Active 范围）
 */
export function getTaskDeadlineStatus(task, todayKey, currentTime = getCurrentTimeKey()) {
  // 1. 已完成任务直接归为 completed
  if (task.completed) {
    return 'completed';
  }

  // 2. 无截止日期或截止日期在今天之后的未完成任务 -> pending
  if (!task.dueDate || task.dueDate > todayKey) {
    return 'pending';
  }

  // 3. 截止日期严格早于今天 -> overdue
  if (task.dueDate < todayKey) {
    return 'overdue';
  }

  // 4. 截止日期就是今天且设置了具体时间、当前分钟已超过该时间 -> overdue
  if (task.time && task.time < currentTime) {
    return 'overdue';
  }

  // 5. 截止日期为今天且未过具体时间（或未设置时间） -> dueToday
  return 'dueToday';
}

/** 快捷判断函数：基于统一状态机检查任务是否逾期（已完成或无日期永远返回 false） */
export function isOverdue(task, todayKey, currentTime = getCurrentTimeKey()) {
  return getTaskDeadlineStatus(task, todayKey, currentTime) === 'overdue';
}
