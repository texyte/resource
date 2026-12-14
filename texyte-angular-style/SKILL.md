---
name: texyte-angular-style
description: Texyte Angular/TypeScript code style with RxJS and signals, learned from the Texyte web app and updated to Angular 22. Use for every Angular, TypeScript or RxJS task – writing, reviewing, migrating or setting up projects.
---

# Texyte Angular code style (Angular 22, RxJS 7)

Derived from the Texyte web app (Angular 18, NgModules) and lifted to
**Angular 22** (released 2026-06-03, active until 2027-06, LTS until 2028-06; requires TypeScript 6.0, Node ^22.22.3 /
^24.15 / ^26, RxJS ^7.4). Apply it to all Angular code: new projects, new files, edits, reviews and migrations.

Rules marked **[texyte]** are the owner's own conventions and stay as they are. Rules marked **[modern]** replace
patterns of the existing code base with the current Angular way. When editing old code, follow this guide for new
code and migrate old patterns only when asked or when the file is touched anyway.

If a project must stay on Angular 21 (current LTS), see section 11.

## 1. Project setup

- Angular CLI 22, builder `@angular/build:application` (esbuild), **standalone only** – no `NgModule`s **[modern]**.
- Bootstrap with `bootstrapApplication(AppComponent, appConfig)`; providers live in `src/app/app.config.ts`
  (`provideRouter`, `provideHttpClient(withInterceptors([...]))`, `provideAnimationsAsync()`, translation, …).
- Zoneless, OnPush by default: no `zone.js` polyfill, component state is held in **signals**.
- Runtime configuration: keep the Texyte pattern **[texyte]** – load `assets/environment.json` before bootstrap and
  merge it into `environment` (`environment-loader.ts`), typed by `environment.types.ts`.
- i18n with `@ngx-translate/core` + HTTP loader, `assets/i18n/en.json` / `de.json`, default `en`,
  preselected from the browser language **[texyte]**.
- UI: Angular Material (fill appearance via `MAT_FORM_FIELD_DEFAULT_OPTIONS`), charts `ngx-echarts`, maps `leaflet`,
  utilities `lodash-es`.
- Tests: Vitest (`ng test`), E2E: Playwright. Karma/Jasmine are legacy (`ng g @angular/core:migrate-karma-to-vitest`).
- Lint: ESLint flat config with `angular-eslint` – use `assets/eslint.config.js` (a port of the Texyte rules).
- Copy `assets/.editorconfig`, `assets/tsconfig.json`, `assets/eslint.config.js` into new projects.
- Selector prefix `app` (components `app-kebab-case`, directives `appCamelCase`) unless the project defines another.
- Schematics: `skipTests: true` for components, directives, services, pipes, classes and guards; component style `scss` **[texyte]**.
- `.npmrc` / registry files never contain tokens.

## 2. Folder structure – singular names **[texyte]**

```
src/app/
  api/                    backend access
    base/                 ApiService, ApiFactoryService, base data interfaces (Data, CodeNameData, GenericData<T>), service contracts
    data/                 DTO interfaces + enums of the API, DataFactoryService
    service/              one service per API area (FeatureService, AuthenticationService, *.mock.service.ts)
  extension/              prototype extensions (extension-array.ts, extension-string.ts, extension-observable.ts)
  feature/<name>/         one folder per feature page: <name>.component.ts/.html/.scss
  security/
    guard/                authorization.guard.ts, deactivate.guard.ts
    interceptor/          authentication.interceptor.ts
  shared/
    component/<name>/     reusable components; component/base/ for abstract base components
    data/                 UI types and enums (dialog.ts, notification-type.ts, position.ts)
    interceptor/          notification.interceptor.ts
    pipe/                 <name>.pipe.ts
    service/              UI services (busy, dialog, notification, navigation, session, menu)
src/assets/i18n/          en.json, de.json
src/environments/         environment.ts, environment.prod.ts, environment.types.ts, environment-loader.ts
src/styles/               global partials: button, color, flex, font, general, layout, material, popup, table, theme
```

- Folder names are **singular** (`component`, `service`, `pipe`, `guard`, `interceptor`, `extension`, `feature`, `data`).
- File names kebab-case **with type suffix** **[texyte]**: `password.component.ts`, `session.service.ts`,
  `euro.pipe.ts`, `authorization.guard.ts`, `authentication.interceptor.ts`, `authentication.mock.service.ts`,
  plain types without suffix (`user.ts`, `about-type.ts`). Keep the suffixes even though the v20+ style guide drops them.
- Class names carry the suffix: `PasswordComponent`, `SessionService`, `EuroPipe`, `AuthenticationInterceptor`.
  Functional guards/interceptors: `authorizationGuard`, `authenticationInterceptor` (camelCase consts).
- No barrel `*.module.ts` files any more **[modern]**; import from the defining file.

## 3. Formatting **[texyte]**

- TypeScript: 4 spaces, **single quotes**, semicolons always, LF→**CRLF** line endings (repo files are CRLF),
  UTF-8 without BOM, max. 1 empty line (none at start/end of file), right margin 240, 1TBS braces, braces always.
- HTML and SCSS: 2 spaces; JSON: 4 spaces.
- Spaces inside braces: `import { Component } from '@angular/core';`, `{ headers: headers }`, `{{ value }}`.
- **No object shorthand**: write `{ identity: identity, token: token }`, not `{ identity, token }` (`object-shorthand: never`).
- Trailing commas in multi-line arrays, objects, parameter lists and operator chains.
- Multi-line constructor/function parameters: one per line, closing `)` on its own line.

## 4. TypeScript rules

- **Explicit access modifiers on every member** (`public`, `protected`, `private`), also `public constructor` and
  `public ngOnInit()`.
- Private and protected fields start with **underscore**: `_session$`, `_parameter`, `_busy`, `_destroyRef` **[texyte]**.
  Public members, getters, methods: camelCase without underscore. Static readonly: `_sessionKey` (private) or
  `DEFAULT_TIMEOUT` (public constant).
- Observables and Subjects end with **`$`**: `session$`, `_relay$`, `dispose$` (suffix, never prefix – `$busy` is a
  legacy deviation).
- Use `readonly` wherever possible; `inject()` results are always `private readonly`.
- Member order (`@typescript-eslint/member-ordering`): static fields → instance fields (incl. `inject()`, `input()`,
  `output()`, `viewChild()`) → constructor → public methods (getter/setter pairs after the fields) → protected methods
  → private methods → private static helpers.
- Explicit return types on methods (`: void`, `: Observable<Session>`); explicit field types where not obvious.
- `interface` over `type` for object shapes (`consistent-type-definitions`); `type` only for unions (`Query`,
  `NavigationParameterMap`). Interfaces have **no `I` prefix**. DTOs are interfaces with optional members.
- Enums: PascalCase name, **PascalCase members**, string values matching the API (`HashingAlgorithm.Sha256 = 'SHA256'`);
  numeric UI enums with explicit values and a blank line between members.
- Generic parameters `T`, `TItem`, `TParameter`, `TResult`.
- `strict: false` (like `Nullable disable` in C#) – no `!`/`?` noise on fields; check with `!value`, `value?.x`, `?? default`.
  Loose comparison `== undefined` / `!= undefined` is allowed for null-or-undefined checks; otherwise `==` on
  primitives is the house style (`eqeqeq` off).
- Setters short-circuit unchanged values (`if (this._x == value) { return; }`) before mutating and relaying **[texyte]**.
- No bitwise operators; `console` only `log`, `warn`, `error`.
- Comments and JSDoc in **English**, short, explaining *why*.

## 5. Dependency injection **[modern]**

- `inject()` instead of constructor parameters:
  `private readonly _http = inject(HttpClient);`
- Root services use **`@Service()`** (Angular 22 shorthand for `@Injectable({ providedIn: 'root' })`, requires `inject()`).
  Use `@Service({ autoProvided: false })` + explicit provider when a service must be scoped.
- Large, rarely used services: `injectAsync(() => import('./report.service').then(m => m.ReportService))`.
- `Window` via an `InjectionToken<Window>` (`WINDOW`) instead of the string token `'Window'`.
- Abstract base classes do not need `@Injectable()`; they use `inject()` in field initialisers.

## 6. Components

- Standalone, `imports: [...]` per component; `templateUrl` + `styleUrl` (singular) in separate files.
- OnPush is the default in v22 – do not set it; never use `ChangeDetectionStrategy.Eager` in new code.
- Inputs/outputs/queries as functions: `input()`, `input.required()`, `model()`, `output()`, `viewChild()`,
  `viewChild.required()`. No `@Input/@Output/@ViewChild/EventEmitter` in new code.
- State: `signal()`, `computed()`, `linkedSignal()`; side effects in `effect()` only when nothing else fits.
- Template control flow `@if`, `@for (x of list; track x.id)`, `@switch`, `@defer`; no `*ngIf/*ngFor/ngClass/ngStyle`
  (use `[class.x]`, `[style.x]`).
- Event handlers named **`on<Action>()`**: `onRelay()`, `onCopy()`, `onReset()`, `onHeaderOpen(state)` **[texyte]**.
- Keep the Texyte base-component hierarchy **[texyte]**, modernised (see `references/code-examples.md`):
  - `BaseComponent` – `_destroyRef = inject(DestroyRef)`, `dispose$` for legacy code.
  - `RelayComponent<TParameter, TResult>` – debounced request relay with `busy`, `result`, `relay()`, `reset()`,
    `copy()`; now signal based.
  - `RoutedComponent` / `BackRoutedComponent<TItem>` – route parameters; prefer `withComponentInputBinding()` and
    `input()` for route params in new code.
- Translation in templates via pipe: `{{ 'page.password.control.inputLength' | translate }}`.
- Element names in templates follow the i18n control keys: `inputX` (inputs), `outputX` (read-only results),
  `actionX` (buttons) **[texyte]**.
- Page layout: `mat-card.layout-vertical` → header / progress bar (`busy()`) / content with `layout-row` + `layout-cell`
  / divider / footer with primary action left, `layout-space`, secondary actions right **[texyte]**.
- Component SCSS starts with the shared imports (`@use '../../../styles/color' as color;`) and nests under `:host`.

## 7. RxJS **[texyte]** + **[modern]**

Signals hold state, RxJS models async flows (HTTP, debouncing, event streams, websockets). Bridge with
`toSignal()`, `toObservable()`, `rxResource()`, `httpResource()`.

- Import everything from `'rxjs'` – not from `'rxjs/operators'` and never from `'rxjs/internal/...'`.
- One operator per line inside `.pipe(`, trailing comma, `takeUntilDestroyed(...)` **last** before `subscribe`.
- **Side effects go into `tap()`; `.subscribe()` stays empty** **[texyte]**:
  ```ts
  this._session.authenticated$.pipe(
      filter(state => !state),
      tap(() => this.open.set(false)),
      takeUntilDestroyed(this._destroyRef),
  ).subscribe();
  ```
- Every long-lived subscription ends with `takeUntilDestroyed()` (in an injection context) or
  `takeUntilDestroyed(this._destroyRef)`; one-shot calls use `take(1)` or the `once()` extension.
  No `takeWhile(() => this._alive)`, no manual `Subscription` bookkeeping.
- Errors: `catchError(() => of(undefined))` where the UI should continue; `throwError(() => error)` (factory form).
- Sharing: `shareReplay({ bufferSize: 1, refCount: true })` for cached streams; `share()` for hot multicast.
- Replace deprecated operators: `mapTo(x)` → `map(() => x)`, `switchMapTo(o)` → `switchMap(() => o)`,
  `multicast`/`ConnectableObservable` → `connectable()` or `share()`, `toPromise()` → `firstValueFrom()`.
- Subjects are `private readonly`, exposed as `Observable` (`public readonly session$ = this._session$.asObservable();`)
  or converted to signals with `toSignal()`.
- Prefer `switchMap` for request-per-trigger, `exhaustMap` for "ignore while busy", `concatMap` for ordered writes.
- Prototype extensions in `extension/extension-observable.ts` (`once()`, `log()`) stay allowed **[texyte]**; declare them via
  `declare module 'rxjs'` and import the extension file once in `main.ts`.

## 8. HTTP, API layer, security

- `ApiService` wraps `HttpClient` per base URI, created by `ApiFactoryService.create(environment.api.baseUri)`;
  services keep endpoint paths as `private readonly _xxxPath: string = 'xxx';` **[texyte]**.
- `BaseService<T extends GenericData<any>>` implements the CRUD contracts (`create`, `update`, `delete`, `get`, `query`,
  `patch`) **[texyte]**. Request parameters are typed object literals or interfaces; results `Observable<T>`.
- For read-only data bound to the UI prefer `httpResource()` / `rxResource()`; keep `Observable` APIs in services.
- HttpClient uses Fetch by default in v22 (`withFetch()` is deprecated); use `withXhr()` only for upload progress.
- Interceptors and guards are **functional**: `HttpInterceptorFn`, `CanActivateFn`, `CanDeactivateFn`, using `inject()`.
  Header `X-Origin: Frontend`, `Authorization: <type> <access>` **[texyte]**.
- Session in `SessionService` (BehaviorSubjects or signals + `localStorage` keys `_session_`, `_config_`) **[texyte]**.
- Routes: hash routing (`withHashLocation()`), parent route with guards, `data: { restricted: true }` for protected
  pages, feature pages lazy-loaded via `loadComponent: () => import(...)`.

## 9. Forms

- New forms use **Signal Forms** (stable in v22): `form(model, schema => { required(schema.length); min(...); })`,
  bound with `[formField]` (import `FormField`); custom controls implement `FormValueControl`.
- Existing template-driven forms (`ngModel` + setters calling `relay()`) remain valid until the page is reworked.

## 10. Testing

- Vitest + TestBed; spec next to the file (`extension-string.spec.ts`), `describe('<ClassName>')`,
  `it('should ...')` in English. Specs are only written where logic is worth testing (schematics skip them).
- E2E with Playwright in `e2e/`.

## 11. Angular 21 (LTS) projects

If a project stays on v21 (TypeScript 5.9, Node ^20.19/^22.12/^24): use `@Injectable({ providedIn: 'root' })` instead of
`@Service()`, set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly, Signal Forms and resources are
experimental, `provideHttpClient(withFetch())` must be set explicitly, no `injectAsync()`.

## 12. Checklist

1. Standalone, `inject()`, `@Service()`, signals for state, OnPush default, `@if`/`@for`.
2. Explicit `public/protected/private`, `_private` fields, `$` suffix, member order, interfaces without `I`.
3. Single quotes, semicolons, 4 spaces TS / 2 spaces HTML+SCSS, CRLF, no object shorthand, spaces in braces.
4. RxJS from `'rxjs'`, side effects in `tap`, empty `subscribe()`, `takeUntilDestroyed` last, no deprecated operators.
5. Singular folders, suffixed file names, i18n keys `page.<feature>.control.inputX/outputX/actionX` in en + de.
6. `ng lint` and `ng build` clean.

See `references/code-examples.md` for full examples and `references/migration.md` for converting existing Texyte code.