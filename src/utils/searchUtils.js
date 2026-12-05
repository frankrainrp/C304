/**
 * Pure cross-workspace search helper spanning shared tasks and revision notes.
 * Owner: Feng Kaiduo
 */

/**
 * 跨工作区联合检索函数：
 * 忽略首尾空格与大小写，同时匹配任务（标题/模块/描述）和笔记（标题/模块/正文）；
 * 当输入为空白字符串时直接返回空集合，避免把全量列表当作搜索结果。
 */
export function searchWorkspace(tasks, notes, rawQuery) {
  // 规范化搜索词：转字符串、去除前后空格并统一转为小写
  const query = String(rawQuery || '').trim().toLowerCase();
  // 空关键词边界处理：返回结构一致的空结果对象
  if (!query) {
    return {
      query: '',
      tasks: [],
      notes: [],
      totalCount: 0,
    };
  }

  // 在任务列表中匹配标题、所属模块与描述字段
  const matchedTasks = tasks.filter((task) => {
    const haystack = `${task.title} ${task.module} ${task.description}`.toLowerCase();
    return haystack.includes(query);
  });

  // 在笔记列表中匹配标题、所属模块与正文内容
  const matchedNotes = notes.filter((note) => {
    const haystack = `${note.title} ${note.module} ${note.content}`.toLowerCase();
    return haystack.includes(query);
  });

  // 返回标准化后的检索词、两类匹配数组与总命中条数
  return {
    query,
    tasks: matchedTasks,
    notes: matchedNotes,
    totalCount: matchedTasks.length + matchedNotes.length,
  };
}
