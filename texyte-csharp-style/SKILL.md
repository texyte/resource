---
name: "texyte-csharp-style"
description: Texyte C# code style (StyleCop, naming, singular namespaces, project layout) learned from the Texyte framework. Use for every C# / .NET task – writing, reviewing or setting up projects.
---

# Texyte C# code style

Derived from the Texyte framework (18 repositories, ~1000 files) plus explicit rules
of the owner. Apply it to **all** C# code: new projects, new files, edits and reviews. When existing code in a
project deviates, follow this guide for new code and mention deviations instead of silently rewriting unrelated code.

Explicit owner rules always win over what the framework code happens to do (marked **[owner]** below).

## 1. Solution and project layout

- One repository per product. Solution `<Product>.sln` (or `.slnx`) next to the projects – flat, no `src/` or `build/`.
- Projects: `<Product>` (library), `<Product>.Example` (console example), `<Product>.UnitTest` (MSTest).
  Further projects follow the same `<Product>.<Part>` pattern.
- Solution-level files (copy from `assets/solution/`): `StyleCop.json`, `StyleCop.RuleSet`, `Framework.RuleSet`,
  `Analyzers.RuleSet`, `Settings.StyleCop`, `.editorconfig`, `.gitattributes`, `.gitignore`, `GitVersion.yml`,
  `NuGet.Config` (from `assets/project/`, **never with credentials**), `Directory.Build.props`.
  Copy `Framework.DotSettings` as `<Solution file name>.DotSettings` (e.g. `Texyte.Framework.Core.sln.DotSettings`).
- `.csproj` files are indented with **tabs** **[owner]** and always contain the analyzer block
  (templates in `assets/project/`): `TreatWarningsAsErrors True`, `TreatSpecificWarningsAsErrors`, both
  `CodeAnalysisRuleSet` lines (`$(SolutionDir)\Analyzers.RuleSet`, then `$(SolutionDir)\StyleCop.RuleSet`),
  `AdditionalFiles $(SolutionDir)\StyleCop.json`, `StyleCop.Analyzers 1.1.118` with `PrivateAssets all`.
- `<Nullable>disable</Nullable>` in every project **[owner]**; no `?` on reference types.
- `RootNamespace` is the product namespace without technical suffixes (framework core: `Texyte.Framework`, not
  `Texyte.Framework.Core`); tests use `<Root>.UnitTest`, examples `<Root>.Example`.
- `Directory.Build.props` carries the package metadata (Title, Description, Company `Texyte Solutions GmbH`,
  Copyright `Copyright © Texyte <year>`, Product, InformationalVersion).

## 2. Folders and namespaces – always singular

- Folder and namespace names are **singular**: `Extension`, `Contract`, `Provider`, `Exception`, `Attribute`,
  `Controller`, `Converter`, `Filter`, `Resolver`, `Repository`, `Handler`, `Type`, `Event`, `Configuration`,
  `Utility`, `Mock`, `Dummy`, `Security`, `Serializer`, `Setting` … – never `Extensions`, `Providers`, `Helpers`, `Models`.
- Exception **[owner]**: the .NET standard folders `Properties` and `Resources` keep their names.
- `Properties/` holds the resource *definition* files: `Localization.resx` (neutral/English),
  `Localization.<culture>.resx` per language (e.g. `Localization.de.resx`), the generated `Localization.Designer.cs`
  (class `<Project>.Properties.Localization`, `PublicResXFileCodeGenerator`). A `Resources.resx` for
  language-independent resources would go here as well. No extra holder classes (no static `Texts` class) – see 5a.
- **Only language-dependent texts** go into `Localization*.resx`; icons, images, fixed strings and files never do.
- `Resources/` holds only the concrete resource files themselves – icons, images, other assets (no `Assets` folder),
  e.g. `Resources/TexTray.ico` (WPF build action `Resource`, or `EmbeddedResource`).
- Code imports the localization class with an alias, placed last in the using block:
  `using Strings = <Project>.Properties.Localization;` and uses `Strings.<Name>`. Files inside `Properties/` use
  `Localization.<Name>` directly.
- Namespace = root namespace + folder path (`dotnet_style_namespace_match_folder`).
- Organise by feature first, then by role: `Channel/`, `Codec/`, `Data/Storage/`, each with role subfolders:
  - `Contract/` – all interfaces. **Interfaces always live in `Contract/`, mirroring the folder of the
    implementation** **[owner]**: `Provider/DefaultStorageProvider` → `Contract/Provider/IStorageProvider`;
    `Data/Storage/DriveFileStorage` → `Data/Contract/Storage/IFileStorage`.
  - `Exception/` – feature exceptions (`Channel/Exception/ChannelException`).
  - `Event/` – `<Name>EventArgs` and `<Name>EventHandler` delegate, one file each.
  - `Extension/` – extension classes for the feature.
  - `Type/` – DTOs, value types, enums of the feature; abstract base types in `Type/Base/`.
- Large classes are split into partial files named `<Class>.<Aspect>.cs`
  (`Condition.Message.cs`, `ConditionValidatorExtension.String.cs`).

## 3. Type naming

- Suffix by role: `…Provider`, `…Factory`, `…Repository`, `…Resolver`, `…Converter`, `…Filter`, `…Handler`,
  `…Validator`, `…Context`, `…Configuration`, `…Options`, `…Attribute`, `…Exception`, `…EventArgs`,
  `…EventHandler`, `…Controller`, `…Mock`, `…UnitTest`.
- Extension classes: `<ExtendedType>Extension` (singular), e.g. `DateTimeExtension`, `ConverterExtension`.
- Prefix by variant: `Base…` (abstract base, `BaseController`), `Default…` (default implementation),
  `Async…` (async variant, `AsyncDataController`), `Composite…`, `Isolated…`, `Generic…`, `Dummy…` (no-op test double).
- Interfaces: `I` + name; implementation names describe the variant (`DriveFileStorage : IFileStorage`,
  `EndpointAboutProvider : IAboutProvider`).
- Generic parameters: `T` alone or `T` + role: `TKey`, `TValue`, `TData`, `TEntity`, `TConfiguration`,
  `TComponent`, `TSource`, `TTarget`, `TResult`, `TRequest`, `TResponse`.
- Enums: singular name (`ChannelState`, `EventType`), explicit values, first member `Unknown = 0` (or `None = 0`),
  blank line between members.
- Abbreviations as in the DotSettings: `CSV`, `UI`, `IL`, `CD`, `KW`, `SQ`, `VS` stay upper case (`CSVReader`).

## 4. File layout

- UTF-8 **with BOM**, **CRLF**, 4 spaces (no tabs) in `.cs`; one type per file, file name = type name
  (nested private types allowed).
- **Block-scoped namespaces** **[owner]**; `using` directives **inside** the namespace, in groups separated by a
  blank line: `System.*` → third-party (`Microsoft.*`, `Newtonsoft.*`, …) → own (`Texyte.*`); alphabetical
  within a group.
- No `#region` (SA1124 / DoNotUseRegions). No file headers (SA1633 off).
- Member order (StyleCop SA1201/SA1202/SA1204/SA1214 + ReSharper layout):
  constants → static readonly fields → readonly fields → other fields → constructors (static first) → finalizer →
  delegates → events → enums → properties → indexers → methods → nested types.
  Within each group: `public` → `internal` → `protected internal` → `protected` → `private`; static before instance.

## 5. Code rules

- `this.` for every instance member (SA1101 / ReSharper `ALWAYS_USE`); never for static members.
- Private fields `camelCase` without underscore; constants and `static readonly` fields `PascalCase`;
  locals and parameters `camelCase`; local constants `PascalCase`.
- **Explicit types instead of `var`** (ReSharper `UseExplicitType`) **[owner]**.
- **Always write the type with `new`**: `new Mutex(...)`, `new List<string>()` – no target-typed `new()` **[owner]**.
- **Always `using` statements with braces**, never `using` declarations **[owner]**.
- Braces always, also for single-line `if`/`for`/`foreach`/`while`/`using`.
- Methods and constructors with block bodies; expression bodies only for trivial get-only properties/accessors.
- Built-in aliases (`string`, `int`, `object`); `string.Empty` instead of `""`.
- Prefer `public`; avoid `internal` wherever sensible **[owner]**.
- Classes are `sealed` unless designed for inheritance (base classes, exceptions meant to be derived, generic
  infrastructure). Static helper and extension classes are `static`.
- Guard clauses: `throw new ArgumentNullException(nameof(value));` (works for all target frameworks);
  `ArgumentNullException.ThrowIfNull` is acceptable in projects targeting only .NET 6+.
- Custom exceptions live in `Exception/`; because that namespace segment is called `Exception`,
  derive from `System.Exception` fully qualified.
- Async: methods end with `Async` (ASP.NET controller actions excepted), `CancellationToken cancellationToken = default`
  as last parameter, `.ConfigureAwait(false)` on every await in library code (Analyzers.RuleSet `UseConfigureAwait`).
- Disposable classes: `private bool isDisposed;`, `Dispose()` + `private`/`protected virtual Dispose(bool disposing)`,
  finalizer only when unmanaged resources are owned.
- Logging through the framework extension `this.GetLog()` where Texyte.Framework.Logging is referenced.
- Hungarian prefixes are only allowed from the StyleCop.json list (`id`, `up`, `r`, `my`, `db`, `x`, `y`, `z`, `m`).

## 5a. WPF localization with live language switching **[owner]**

Texts in code are read through `Strings.<Name>` each time they are used. XAML must update open windows when the
language changes, so it binds to a `LocalizedStrings` instance instead of `x:Static` – **no static `Texts` holder class**:

- The shared library (e.g. Core) provides:
  - `LocalizedStrings : INotifyPropertyChanged` (sealed) with a parameterless constructor, a settable
    `ResourceManager` property and an indexer `this[string key]` returning
    `ResourceManager?.GetString(key, LanguageService.CurrentCulture) ?? key`; it raises `PropertyChanged("Item[]")`
    on language change and when `ResourceManager` is set.
  - `LanguageChangedEventManager : WeakEventManager` (sealed) for the static `LanguageService.LanguageChanged` event
    (`ProtectedAddHandler(null, handler)`, `StartListening`/`StopListening`, `DeliverEvent(null, e)`), so closed
    windows can be collected. A generic `WeakEventManager<TSource, TArgs>` cannot be used for a static class.
- Each window declares its own instance and binds to the indexer:
  ```xml
  <ui:ToolWindow.Resources>
      <loc:LocalizedStrings x:Key="Texts" ResourceManager="{x:Static properties:Localization.ResourceManager}" />
  </ui:ToolWindow.Resources>

  <ui:ToolWindow.Title>
      <Binding Path="[WindowTitle]" Source="{StaticResource Texts}" />
  </ui:ToolWindow.Title>
  ...
  Content="{Binding [Text], Source={StaticResource Texts}}"
  ```
  Bind the window title in a `Title` property element **after** the resources – as an attribute on the root tag the
  `StaticResource` is resolved before the resource exists.
- Shared controls and templates of the library use one application-wide instance from the theme dictionary, declared
  before its first use (e.g. `<loc:LocalizedStrings x:Key="TexTray.Texts" .../>` in `Theme.xaml`).
- xmlns prefixes: `loc` for the localization namespace, `properties` for `<Project>.Properties`.

## 6. Comments and documentation

- **All code comments, XML docs and README files in English** **[owner]**.
- XML doc `<summary>` for public types and members where it adds information; short sentences, a trailing period is
  not required (SA1629 off); `<param>`/`<returns>` optional (SA1611/SA1615 off) – leave them out rather than empty.
  Use `<inheritdoc/>` on interface implementations and overrides.
- Line comments explain *why*, not *what*; tests use `// Arrange`, `// Act`, `// Assert`.

## 7. Tests and examples

- MSTest + Moq. Test project mirrors the folders of the library.
- `[TestClass] public sealed class <Subject>UnitTest`; test methods PascalCase without underscores, describing
  subject and scenario, usually ending in `Test` (`DateTimeExtensionToStartOfDayTest`, `NormalizeNullTest`).
- Shared test setup in a static `Setup` class (e.g. culture locks).
- Example project: `public sealed class Program` with `public static async Task Main(string[] args)` that calls
  `new Program().ExecuteAsync()`.

## 8. Known deviations in the framework – do not copy

- `Texyte.Framework.Api/Security/Contact/…` is a typo for `Contract`.
- The framework `.editorconfig` suggests `using` declarations and target-typed `new()`; the owner wants the opposite –
  use `assets/solution/.editorconfig` (adjusted).
- About 16 % of local declarations in the framework use `var`, and some files use `new()`; do not imitate this.
- Never copy credentials into a repository `NuGet.Config` – package source credentials belong into the user-level
  NuGet configuration; use the template in `assets/project/NuGet.Config`.

## 9. Checklist before finishing

1. Singular folders/namespaces (except `Properties`, `Resources`); interfaces in mirrored `Contract/` folders;
   language-dependent texts only in `Properties/Localization*.resx`, concrete resource files only in `Resources/`;
   WPF texts bound to a window-level `LocalizedStrings` resource, no static `Texts` class.
2. Block namespaces, usings inside and grouped, BOM + CRLF.
3. `this.`, explicit types, `new Type()`, `using` blocks, braces, `string.Empty`, no `var`, no regions.
4. `sealed`/`public` as above, member order, Async + CancellationToken + ConfigureAwait(false).
5. csproj with tabs and the analyzer block, `Nullable disable`, solution files present.
6. English comments/README; build with `TreatWarningsAsErrors` must stay clean.

See `references/code-examples.md` for complete example files.