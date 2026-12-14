# Texyte Angular – example files (Angular 22)

## `src/main.ts`

```ts
import { bootstrapApplication } from '@angular/platform-browser';

import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';
import { environment } from './environments/environment';
import { environmentLoader } from './environments/environment-loader';
import './app/extension/extension-observable';

// Load the runtime environment before the application starts
environmentLoader.then(env => {
    Object.assign(environment, env);

    bootstrapApplication(AppComponent, appConfig)
        .catch(err => console.error(err));
});
```

## `src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withHashLocation } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

import { routes } from './app.routes';
import { authenticationInterceptor } from './security/interceptor/authentication.interceptor';
import { notificationInterceptor } from './shared/interceptor/notification.interceptor';
import { WINDOW } from './shared/service/window.token';

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideRouter(routes, withHashLocation(), withComponentInputBinding()),
        provideHttpClient(withInterceptors([ authenticationInterceptor, notificationInterceptor ])),
        provideAnimationsAsync(),
        provideTranslateService({
            loader: provideTranslateHttpLoader({ prefix: './assets/i18n/', suffix: '.json' }),
            fallbackLang: 'en',
        }),
        { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'fill' } },
        { provide: WINDOW, useValue: window },
    ],
};
```

> ngx-translate provider names differ between major versions – check the installed version's docs.

## `src/app/app.routes.ts`

```ts
import { Routes } from '@angular/router';

import { authorizationGuard } from './security/guard/authorization.guard';
import { deactivateGuard } from './security/guard/deactivate.guard';

export const routes: Routes = [
    {
        path: '', canActivate: [ authorizationGuard ], canActivateChild: [ authorizationGuard ], children: [
            // default
            { path: '', redirectTo: 'home', pathMatch: 'full' },
            { path: 'home', loadComponent: () => import('./shared/component/home/home.component').then(m => m.HomeComponent) },
            { path: 'login', loadComponent: () => import('./shared/component/login/login.component').then(m => m.LoginComponent) },
            // feature
            { path: 'password', loadComponent: () => import('./feature/password/password.component').then(m => m.PasswordComponent) },
            { path: 'routing', loadComponent: () => import('./feature/routing/routing.component').then(m => m.RoutingComponent), canDeactivate: [ deactivateGuard ], data: { restricted: true } },
        ],
    },
    {
        path: '**',
        redirectTo: '',
    },
];
```

## Service – `src/app/api/service/feature.service.ts`

```ts
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiFactoryService } from '../base/api-factory.service';
import { ApiService } from '../base/api.service';
import { environment } from '../../../environments/environment';
import { HashingAlgorithm } from '../data/hashing-algorithm';

@Service()
export class FeatureService {
    private readonly _service: ApiService = inject(ApiFactoryService).create(environment.api.baseUri);
    private readonly _passwordPath: string = 'password';
    private readonly _hashingPath: string = 'hashing';

    public password(parameter: PasswordParameter): Observable<string> {
        return this._service.post(this._passwordPath, parameter);
    }

    public hashing(parameter: { algorithm: HashingAlgorithm, content: string }): Observable<string> {
        return this._service.post(this._hashingPath, parameter);
    }
}

export interface PasswordParameter {
    length: number;
    number: boolean;
    upper: boolean;
    lower: boolean;
    special: boolean;
    custom: string;
}
```

## Enum – `src/app/api/data/hashing-algorithm.ts`

```ts
export enum HashingAlgorithm {
    Md5 = 'MD5',
    Sha1 = 'SHA1',
    Sha256 = 'SHA256',
    Sha384 = 'SHA384',
    Sha512 = 'SHA512',
}
```

## Base component – `src/app/shared/component/base/relay.component.ts`

```ts
import { DestroyRef, Directive, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, filter, map, Observable, of, Subject, switchMap, tap } from 'rxjs';

/**
 * Relays parameter changes to a backend call, debounced and without overlapping requests.
 * If the parameter changed while a request was running, the relay is triggered again.
 */
@Directive()
export abstract class RelayComponent<TParameter, TResult> {
    protected readonly _destroyRef = inject(DestroyRef);
    private readonly _relay$ = new Subject<void>();
    private readonly _result = signal<TResult>(undefined);
    private readonly _busy = signal<boolean>(false);

    public readonly result = this._result.asReadonly();
    public readonly busy = this._busy.asReadonly();
    public readonly resultChange = output<TResult>();

    protected constructor(
        relayResolver: (parameter: TParameter) => Observable<TResult>,
        parameterResolver: () => TParameter,
        fingerprintResolver: (parameter: TParameter) => string = parameter => JSON.stringify(parameter),
    ) {
        let fingerprint: string;

        this._relay$.pipe(
            debounceTime(100),
            filter(() => !this._busy()),
            tap(() => {
                this._busy.set(true);
                this._result.set(undefined);
            }),
            map(() => {
                const parameter = parameterResolver();
                fingerprint = fingerprintResolver(parameter);
                return parameter;
            }),
            switchMap(parameter => relayResolver(parameter).pipe(
                catchError(() => of(undefined)),
            )),
            tap(result => {
                this._result.set(result);
                this.resultChange.emit(result);
                this._busy.set(false);

                // Parameter changed while the request was running
                if (fingerprintResolver(parameterResolver()) != fingerprint) {
                    this.relay();
                }
            }),
            takeUntilDestroyed(this._destroyRef),
        ).subscribe();
    }

    protected relay(): void {
        this._relay$.next();
    }

    protected reset(): void {
        this._result.set(undefined);
    }

    protected copy(): void {
        navigator?.clipboard?.writeText(this.result() as string);
    }
}
```

## Feature component – `src/app/feature/password/password.component.ts`

```ts
import { Component, effect, inject, signal } from '@angular/core';
import { form, FormField, max, min, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { TranslatePipe } from '@ngx-translate/core';

import { FeatureService, PasswordParameter } from '../../api/service/feature.service';
import { RelayComponent } from '../../shared/component/base/relay.component';

@Component({
    selector: 'app-password',
    templateUrl: './password.component.html',
    styleUrl: './password.component.scss',
    imports: [ FormField, MatButtonModule, MatCardModule, MatCheckboxModule, MatDividerModule, MatInputModule, MatProgressBarModule, TranslatePipe ],
})
export class PasswordComponent extends RelayComponent<PasswordParameter, string> {
    private static readonly _default: PasswordParameter = {
        length: 16,
        number: true,
        upper: true,
        lower: true,
        special: false,
        custom: '',
    };

    private readonly _featureService = inject(FeatureService);
    private readonly _model = signal<PasswordParameter>({ ...PasswordComponent._default });

    protected readonly passwordForm = form(this._model, schema => {
        required(schema.length);
        min(schema.length, 1);
        max(schema.length, 256);
    });

    public constructor() {
        super(parameter => this._featureService.password(parameter), () => this._model());

        // Relay on every parameter change
        effect(() => {
            this._model();
            this.relay();
        });
    }

    public onRelay(): void {
        this.relay();
    }

    public onReset(): void {
        this._model.set({ ...PasswordComponent._default });
        this.reset();
    }

    public onCopy(): void {
        this.copy();
    }
}
```

## Template – `password.component.html`

```html
<form>
  <mat-card class="layout-vertical">
    <mat-card-header><span>{{ 'page.password.title' | translate }}</span></mat-card-header>
    <mat-progress-bar [mode]="busy() ? 'indeterminate' : 'determinate'"></mat-progress-bar>
    <mat-card-content>
      <div class="layout-row">
        <div class="layout-cell">
          <mat-form-field>
            <input name="inputAlphabet" [formField]="passwordForm.custom" type="text" matInput/>
            <mat-hint>{{ 'page.password.control.inputAlphabet' | translate }}</mat-hint>
          </mat-form-field>
        </div>
        <div class="layout-cell" style="max-width:75px">
          <mat-form-field>
            <input name="inputLength" [formField]="passwordForm.length" type="number" matInput/>
            <mat-hint>{{ 'page.password.control.inputLength' | translate }}</mat-hint>
          </mat-form-field>
        </div>
      </div>
      <mat-divider></mat-divider>
      @if (result()) {
        <div class="layout-row">
          <div class="layout-cell">
            <mat-form-field>
              <input name="outputResult" [value]="result()" type="text" matInput readonly/>
              <mat-hint>{{ 'page.password.control.outputResult' | translate }}</mat-hint>
            </mat-form-field>
          </div>
        </div>
      }
    </mat-card-content>
    <mat-divider></mat-divider>
    <mat-card-footer>
      <div class="layout-row">
        <div class="layout-cell">
          <button class="primary" mat-button type="submit" (click)="onRelay()" [disabled]="busy() || passwordForm().invalid()">{{ 'page.password.control.actionExecute' | translate }}</button>
        </div>
        <div class="layout-space"></div>
        <div class="layout-cell">
          <button class="secondary" mat-button type="button" (click)="onCopy()" [disabled]="!result()">{{ 'page.password.control.actionCopy' | translate }}</button>
        </div>
        <div class="layout-cell">
          <button class="secondary" mat-button type="button" (click)="onReset()" [disabled]="busy()">{{ 'page.password.control.actionReset' | translate }}</button>
        </div>
      </div>
    </mat-card-footer>
  </mat-card>
</form>
```

## Component with inputs/outputs – `header.component.ts`

```ts
import { Component, computed, inject, model } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, tap } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { SessionService } from '../../service/session.service';

@Component({
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrl: './header.component.scss',
})
export class HeaderComponent {
    private readonly _sessionService = inject(SessionService);

    public readonly open = model<boolean>(false);
    public readonly badge = computed(() => `${ environment.target }`);

    public constructor() {
        // Close the menu after logout
        this._sessionService.authenticated$.pipe(
            filter(state => !state),
            tap(() => this.open.set(false)),
            takeUntilDestroyed(),
        ).subscribe();
    }

    public get authenticated(): boolean {
        return this._sessionService.authenticated;
    }
}
```

## Functional interceptor – `security/interceptor/authentication.interceptor.ts`

```ts
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { SessionService } from '../../shared/service/session.service';

export const authenticationInterceptor: HttpInterceptorFn = (request, next) => {
    const sessionService = inject(SessionService);
    const token = sessionService.token;

    const headers: Record<string, string> = { 'X-Origin': 'Frontend' };

    if (token) {
        headers['Authorization'] = `${ token.type } ${ token.access }`;
    }

    return next(request.clone({ setHeaders: headers })).pipe(
        catchError((error: HttpErrorResponse) => {
            // Ignore errors from the authentication endpoint to avoid an infinite loop
            if (error?.status == 401 && !error.url?.includes(environment.api.authenticationUri)) {
                return sessionService.verify(true).pipe(
                    switchMap(() => throwError(() => error)),
                );
            }

            return throwError(() => error);
        }),
    );
};
```

## Functional guard – `security/guard/authorization.guard.ts`

```ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { NavigationDataParameter } from '../../shared/service/navigation-parameter';
import { SessionService } from '../../shared/service/session.service';

export const authorizationGuard: CanActivateFn = (route, state) => {
    const sessionService = inject(SessionService);
    const router = inject(Router);

    return state.url == '/login'
        || !route.data[NavigationDataParameter.Restricted]
        || sessionService.authenticated
        || router.createUrlTree([ '/login' ]);
};
```

## Busy handling without `multicast` – `busy.service.ts`

```ts
import { Service, signal } from '@angular/core';
import { finalize, Observable, share } from 'rxjs';

@Service()
export class BusyService {
    private readonly _count = signal<number>(0);
    private readonly _text = signal<string>(undefined);

    public readonly busy = () => this._count() > 0;
    public readonly text = this._text.asReadonly();

    /**
     * Shows the busy overlay while the observable is running and returns a shared stream
     */
    public observe<T>(source$: Observable<T>, text?: string): Observable<T> {
        this._text.set(text);
        this._count.update(count => count + 1);

        return source$.pipe(
            finalize(() => this._count.update(count => count - 1)),
            share(),
        );
    }
}
```

## i18n – `assets/i18n/en.json`

```json
{
    "page": {
        "password": {
            "title": "Password",
            "control": {
                "inputAlphabet": "Custom alphabet",
                "inputLength": "Length",
                "outputResult": "Password",
                "actionExecute": "Generate",
                "actionCopy": "Copy",
                "actionReset": "Reset"
            }
        }
    }
}
```
