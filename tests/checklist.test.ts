import { describe, expect, it } from 'vitest';
import {
  createReviewChecklist,
  DEFAULT_CHECKLIST_CATEGORIES,
} from '../src/checklist.js';

describe('createReviewChecklist', () => {
  it('creates a checklist with default items for all categories', () => {
    const checklist = createReviewChecklist({
      id: 'checklist-001',
      requestId: 'review-001',
    });

    expect(checklist.id).toBe('checklist-001');
    expect(checklist.requestId).toBe('review-001');
    expect(checklist.items).toHaveLength(DEFAULT_CHECKLIST_CATEGORIES.length);

    for (const category of DEFAULT_CHECKLIST_CATEGORIES) {
      const item = checklist.items.find((i) => i.category === category);
      expect(item).toBeDefined();
      expect(item?.checked).toBe(false);
      expect(item?.prompt).toBeTruthy();
    }
  });

  it('accepts custom items', () => {
    const checklist = createReviewChecklist({
      id: 'checklist-002',
      requestId: 'review-002',
      items: [
        {
          id: 'custom-1',
          category: 'security',
          prompt: 'Custom security check',
          checked: true,
          notes: 'Looks good',
          metadata: {},
        },
      ],
    });

    expect(checklist.items).toHaveLength(1);
    expect(checklist.items[0]?.checked).toBe(true);
    expect(checklist.items[0]?.notes).toBe('Looks good');
  });

  it('throws when id is empty', () => {
    expect(() =>
      createReviewChecklist({
        id: '',
        requestId: 'review-001',
      }),
    ).toThrow('ReviewChecklist id is required');
  });
});
