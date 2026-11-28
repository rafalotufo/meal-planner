import { SearchError } from './errors';
/** Shared only by the two runtime entry points; factories default to isolated budgets. */
export class RequestBudget {
  private active = 0;
  private accepted: number[] = [];
  constructor(private readonly now = Date.now) {}
  private recent() { this.accepted = this.accepted.filter(time => time > this.now() - 60000); }
  acquire(): () => void {
    this.recent();
    if (this.active >= 2 || this.accepted.length >= 20) throw new SearchError('SEARCH_BUSY');
    this.active++;
    let released = false;
    return () => { if (!released) {released=true;this.active--;} };
  }
  accept() {
    this.recent();
    if (this.accepted.length >= 20) throw new SearchError('SEARCH_BUSY');
    this.accepted.push(this.now());
  }
}
export const runtimeRecipeBudget = new RequestBudget();
