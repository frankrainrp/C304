/**
 * Pure note validation helpers.
 * Logic moved from the original shared utility collection by Feng Kaiduo.
 * Notes maintenance responsibility: Paul Chin
 */

/**
 * Validates a plain-text note draft and returns field-level error messages.
 */
export function validateNote(draft) {
  const errors = {};
  if (!(draft.title || '').trim()) {
    errors.title = 'Enter a note title.';
  }
  if (!(draft.content || '').trim()) {
    errors.content = 'Enter some revision notes before saving.';
  }
  return errors;
}
