import {Component, OnInit, inject} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {FormBuilder, ReactiveFormsModule} from '@angular/forms';
import {AsyncPipe, NgForOf, NgIf} from '@angular/common';
import {TranslateModule} from '@ngx-translate/core';
import {switchMap, map, tap} from 'rxjs/operators';
import {Observable, of} from 'rxjs';

import {ResourceService} from '../core/services/resource.service';
import {FileItemComponent} from '../file-item/file-item.component';
import {Resource} from '../core/models/resource';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [
    AsyncPipe,
    FileItemComponent,
    NgIf,
    NgForOf,
    TranslateModule,
    ReactiveFormsModule
  ],
  templateUrl: './search.component.html',
  styleUrl: './search.component.css'
})
export class SearchComponent implements OnInit {
  private fb = inject(FormBuilder);
  private readonly resultLimit = 4;

  searchForm = this.fb.group({
    query: [''],
    folder: ['']
  });

  results$!: Observable<Resource[]>;
  query: string = '';
  folder: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private resourceService: ResourceService
  ) {}

  ngOnInit() {
    this.results$ = this.route.queryParams.pipe(
      map(params => ({
        query: params['query']?.trim() || '',
        folder: params['folder']?.trim() || ''
      })),
      tap(({query, folder}) => {
        this.query = query;
        this.folder = folder;
        this.searchForm.patchValue({query, folder}, {emitEvent: false});
      }),
      switchMap(({query, folder}) => {
        if (!query && !folder) {
          return of([]);
        }
        return this.resourceService.search(query, folder, this.resultLimit).pipe(
          map(results => results.slice(0, this.resultLimit))
        );
      })
    );
  }

  onSubmit() {
    const query = this.searchForm.value.query?.trim() || '';
    const folder = this.searchForm.value.folder?.trim() || '';

    if (!query && !folder) {
      return;
    }

    this.navigateWithFilters(query, folder);
  }

  resetFilters() {
    this.searchForm.reset({query: '', folder: ''});
    this.query = '';
    this.folder = '';
    this.navigateWithFilters('', '');
  }

  get hasActiveFilters(): boolean {
    return !!(this.query || this.folder);
  }

  get isSearchDisabled(): boolean {
    const query = this.searchForm.value.query?.trim();
    const folder = this.searchForm.value.folder?.trim();
    return !(query || folder);
  }

  get displayName(): string {
    return this.query || '—';
  }

  get displayFolder(): string {
    return this.folder || '—';
  }

  private navigateWithFilters(query: string, folder: string) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        query: query || null,
        folder: folder || null
      },
      queryParamsHandling: 'merge'
    });
  }
}
