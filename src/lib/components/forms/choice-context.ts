export const CHOICES = Symbol('woopify-choices');
export interface ChoiceContext {
  readonly multiple: boolean;
  readonly variant?: 'auto' | 'card';
  readonly required?: boolean;
  readonly name: string;
  readonly disabled: boolean;
  readonly error: boolean;
  readonly describedBy?: string;
  readonly values: string[];
  choose(value: string, checked: boolean, event: Event): void;
  register(value: string): void;
}
