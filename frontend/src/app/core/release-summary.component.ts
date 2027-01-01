import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { ReleaseOption } from './releases-api.service';
import { describeRelease } from './release-info';

@Component({
  selector: 'app-release-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h3>{{ info().quality }} <span>{{ size() }}</span>@if (info().portuguese; as portuguese) { <strong>{{ portuguese }}</strong> }</h3>
    <ul>
      @if (info().language; as language) { <li [class]="language.tone"><i class="ph ph-translate" aria-hidden="true"></i>{{ language.label }}</li> }
      @if (info().subtitles; as subtitles) { <li><i class="ph ph-subtitles" aria-hidden="true"></i>{{ subtitles }}</li> }
      @if (info().compatibility; as tv) { <li [class]="tv.tone"><i class="ph ph-television" aria-hidden="true"></i>{{ tv.label }}</li> }
      @if (info().origin; as origin) { <li [class.warn]="info().poorOrigin"><i class="ph ph-film-strip" aria-hidden="true"></i>{{ origin }}</li> }
      @if (info().sound; as sound) { <li><i class="ph ph-speaker-high" aria-hidden="true"></i>{{ sound }}</li> }
    </ul>
    <p>{{ info().speed }}@if (release().seeders !== null) { ({{ release().seeders }}) } · {{ release().indexer || 'Fonte não informada' }}</p>
    <small>{{ info().technicalName }}</small>
  `,
  styles: `
    :host { display: block; min-width: 0; flex: 1; }
    h3 { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 0; font-size: 16px; }
    h3 strong { padding: 3px 8px; border-radius: var(--radius-sm); background: var(--accent); color: var(--bg); font-size: 12px; }
    h3 span { color: var(--muted); font-size: 14px; font-weight: 500; }
    ul { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0; padding: 0; list-style: none; }
    li { display: inline-flex; align-items: center; gap: 6px; padding: 4px 8px; border-radius: var(--radius-sm); background: var(--surface-2); color: var(--text); font-size: 13px; }
    li.good { background: var(--accent-soft); color: var(--accent); }
    li.warn i { color: var(--warning); }
    li.unknown { color: var(--muted); }
    p { margin: 0; color: var(--muted); font-size: 13px; }
    small { display: block; margin-top: 6px; color: var(--muted); font: 11px/1.4 var(--mono); overflow-wrap: anywhere; }
  `,
})
export class ReleaseSummaryComponent {
  readonly release = input.required<ReleaseOption>();
  readonly size = input.required<string>();
  readonly info = computed(() => describeRelease(this.release().title, this.release().seeders));
}
