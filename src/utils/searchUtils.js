/**
 * Pure cross-workspace search helper spanning shared tasks and revision notes.
 * Owner: Feng Kaiduo
 */

/**
 * Searches both tasks and notes case-insensitively across titles, modules,
 * descriptions, and note content. Returns empty arrays when the query is blank.
 */
export function searchWorkspace(tasks, notes, rawQuery) {
  const query = String(rawQuery || '').trim().toLowerCase();
  if (!query) {
    return {
      query: '',
      tasks: [],
      notes: [],
      totalCount: 0,
    };
  }

  const matchedTasks = tasks.filter((task) => {
    const haystack = `${task.title} ${task.module} ${task.description}`.toLowerCase();
    return haystack.includes(query);
  });

  const matchedNotes = notes.filter((note) => {
    const haystack = `${note.title} ${note.module} ${note.content}`.toLowerCase();
    return haystack.includes(query);
  });

  return {
    query,
    tasks: matchedTasks,
    notes: matchedNotes,
    totalCount: matchedTasks.length + matchedNotes.length,
  };
}
