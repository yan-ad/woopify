export const CHOICES = Symbol('volaris-choices');
export interface ChoiceContext {
  readonly multiple: boolean;
  readonly name: string;
  readonly disabled: boolean;
  readonly values: string[];
  choose(value: string, checked: boolean, event: Event): void;
  register(value: string): void;
}
