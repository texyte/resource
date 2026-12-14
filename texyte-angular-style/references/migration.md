# Migrating existing Texyte Angular code (v18 → v22)

Upgrade one major version at a time (`ng update @angular/core@19 @angular/cli@19`, then 20, 21, 22) and run the
official schematics. Commit after each step; `ng build` and `ng lint` must pass.

| Step | Command / action |
| --- | --- |
| Standalone | `ng g @angular/core:standalone` (three passes: convert, remove modules, bootstrap) |
| Control flow | `ng g @angular/core:control-flow` |
| `inject()` | `ng g @angular/core:inject` |
| Signal inputs/outputs/queries | `ng g @angular/core:signal-input-migration`, `output-migration`, `signal-queries-migration` |
| Lazy routes | `ng g @angular/core:route-lazy-loading` |
| Builder | `ng update @angular/cli --name use-application-builder` |
| Karma → Vitest | `ng g @angular/core:migrate-karma-to-vitest` |
| ESLint flat config | replace `.eslintrc.json` with `eslint.config.js` from this skill |
| Zoneless | `ng g @angular/core:zoneless-migration` (v21+) or remove `zone.js` once state is in signals |
| OnPush | the v22 migration adds `ChangeDetectionStrategy.Eager` to old components – remove it once the component uses signals |

## Pattern replacements

| Old (Texyte web, v18) | New |
| --- | --- |
| `@NgModule` barrels (`shared.module.ts`, `data.module.ts`, `pipe.module.ts`) | standalone + direct imports |
| `standalone: false` | remove (standalone is default) |
| constructor injection | `private readonly _x = inject(X);` |
| `@Injectable({ providedIn: 'root' })` | `@Service()` |
| `@Inject('Window')` | `inject(WINDOW)` with `InjectionToken<Window>` |
| `@Input() / @Output() EventEmitter` | `input()`, `model()`, `output()` |
| `@ViewChild(MatDrawer)` | `viewChild.required(MatDrawer)` |
| `*ngIf`, `*ngFor` | `@if`, `@for (...; track ...)` |
| `styleUrls: [ '...' ]` | `styleUrl: '...'` |
| class guards/interceptors + `HTTP_INTERCEPTORS` | `CanActivateFn`, `HttpInterceptorFn`, `withInterceptors([...])` |
| `provideHttpClient(withInterceptorsFromDi())` | `provideHttpClient(withInterceptors([...]))` |
| `RouterModule.forRoot(routes, { useHash: true })` | `provideRouter(routes, withHashLocation())` |
| `import { map } from 'rxjs/operators'` | `import { map } from 'rxjs'` |
| `rxjs/internal/...` imports | public `rxjs` API only |
| `mapTo(x)` | `map(() => x)` |
| `switchMapTo(o)` | `switchMap(() => o)` |
| `multicast(...)` / `ConnectableObservable` | `share()` or `connectable()` |
| `throwError(error)` | `throwError(() => error)` |
| `takeWhile(() => this._alive)` | `takeUntilDestroyed(this._destroyRef)` |
| `BaseComponent.dispose$` + `takeUntil` | `takeUntilDestroyed()` |
| component fields + setters + `ngModel` | signals / Signal Forms (`form()`, `[formField]`) |
| `$busy` (prefix) | `busy$` or signal `busy` |
| enum members `md5`, `default` | PascalCase `Md5`, `Default` |
| `private readonly featureService` (no underscore) | `private readonly _featureService` |
| `@angular-devkit/build-angular:browser` | `@angular/build:application` |
| `"moduleResolution": "node"` | `"moduleResolution": "bundler"` |
| `.eslintrc.json`, `tslint:` comments | `eslint.config.js`, remove `tslint` comments |

## Known issues in the current code base

- `AirQualityComponent` uses selector `app-password` (copy/paste) – must be unique (`app-airquality`).
- `Array.prototype.skip = (count) => Array.skip(this, count)` uses an arrow function – `this` is not the array;
  use `function (this: Array<any>, count: number) { return Array.skip(this, count); }`.
- `SessionService.verify()` builds `redirect().pipe(mapTo(...))` and discards the result – dead code, return or drop it.
- `ApiService.put()` builds `endpoint + '/' + '/' + key` (double slash).
- Typos: `verfy$`, `EnvrionmentApi`, `pricacy`, `Textdialog`.
