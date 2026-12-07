import { Component, inject, signal } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { SupabaseService } from '../core/supabase.service';

/**
 * Small floating "Help" button. Opens Circles (the Spread Apps help desk) in a
 * new tab, already signed in as this user through the circles-sso function.
 * Circles gets its own session, so signing out here doesn't sign out there.
 */
@Component({
  selector: 'app-help-button',
  imports: [LucideAngularModule],
  template: `
    <button
      type="button"
      class="fixed right-4 bottom-20 z-40 flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-lg ring-1 ring-slate-200 transition hover:text-brand hover:ring-brand/40 md:bottom-5"
      (click)="open()"
      [disabled]="busy()"
      title="Report a problem or see your requests (opens Circles)"
      aria-label="Help"
    >
      <lucide-icon name="life-buoy" class="size-4" [class.animate-spin]="busy()" />
      Help
    </button>
  `,
})
export class HelpButton {
  private readonly supabase = inject(SupabaseService);
  protected readonly busy = signal(false);

  async open() {
    // Open the tab inside the click so pop-up blockers allow it.
    const tab = window.open('about:blank', '_blank');
    let url = 'https://circles.spreadapps.in/help-desk?app=dbbot';
    this.busy.set(true);
    try {
      const { data } = await this.supabase.client.functions.invoke('circles-sso', { body: {} });
      if (data?.token_hash) url = `https://circles.spreadapps.in/sso#t=${encodeURIComponent(data.token_hash)}&app=dbbot`;
    } catch {
      /* fall back to the Circles sign-in */
    } finally {
      this.busy.set(false);
    }
    if (tab) tab.location.href = url;
    else location.href = url;
  }
}
