import { Component, OnInit } from '@angular/core';
import { ActivatedRoute }       from '@angular/router';
import { switchMap, map, filter } from 'rxjs/operators';
import { ResourceService }      from '../core/services/resource.service';
import { Observable }           from 'rxjs';
import {AsyncPipe, NgForOf, NgIf} from '@angular/common';
import {FileItemComponent} from '../file-item/file-item.component';
import {Resource} from '../core/models/resource';
import {TranslateModule} from '@ngx-translate/core';

@Component({
  selector: 'app-search',
  imports: [
    AsyncPipe,
    FileItemComponent,
    NgIf,
    NgForOf,
    TranslateModule
  ],
  template: `
    <h2>{{ 'SEARCH.TITLE' | translate: {query: query} }}</h2>
    <div *ngIf="results$ | async as results; else loading">
      <div *ngIf="results.length; else noResults">
        <app-file-item *ngFor="let f of results" [file]="f"></app-file-item>
      </div>
    </div>
    <ng-template #loading>{{ 'SEARCH.LOADING' | translate }}</ng-template>
    <ng-template #noResults>{{ 'SEARCH.NO_RESULTS' | translate }}</ng-template>
  `
})
export class SearchComponent implements OnInit {
  query!: string;
  folder!: string;
  results$!: Observable<Resource[]>;

  constructor(
    private route: ActivatedRoute,
    private resourceService: ResourceService
  ) {}

  ngOnInit() {
    this.results$ = this.route.queryParams.pipe(
      map(params => ({
        query: params['query']?.trim() || '',
        folder: params['folder']?.trim() || ''
      })),
      filter(p => p.query.length > 0 || p.folder.length > 0),
      map(p => {
        this.query = p.query;
        this.folder = p.folder;
        return p;
      }),
      switchMap(p => this.resourceService.search(p.query, p.folder))
    );
  }
}
