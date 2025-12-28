export interface Frequency {
  type: 'DAILY' | 'WEEKLY';
  choreDay: string | null;
}

export interface Chore {
  id: number;
  name: string;
  categoryId: number;
  frequency: Frequency;
}

export interface Category {
  id: number;
  name: string;
  chores: Chore[];
}
