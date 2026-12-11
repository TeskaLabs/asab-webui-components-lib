# CHANGELOG for ASAB WebUI Components

## 28.2.2

- Implement `getFileName` function to extract a file name from a path with or without an extension (#102)

## 28.2.1

- Remove obsoleted initialLimit from DataTable2 (#104)

## 28.2.0

- Unified table initialization parameters under `initialParams` and removed the separate `initialLimit` prop (#98)

## 28.1.0

- Add `asab_webui_components/monaco/loadLanguage` for lazy language loading by file extension (async chunks), rename import of `asab_webui_components/monaco/setup` to `asab_webui_components/monaco/initialize` (#100)

## 28.0.1

- Add Polish localization of relative/absolute DateTime component (#97)

## 28.0.0

- Version bumps of external dependencies, updating the code accordingly (#96)
- Making separate `monaco` exports (entry point) with a shareable setup of the monaco environment (workers) (#96)

## 27.8.2

- Fix DataTable2 filter input cursor jumping always to the end of the text (#92)

## 27.8.1

- Make spinner consistent while in re-renders (#94)
- Fix DateTime issue with react hooks (#94)

## 27.8.0

- Implement initalParams prop for DataTable2, refactor auto row calculation (#87)

## 27.7.1

- Refactor Line feed marker (displaying invisible character) to actually break the line (#91)

## 27.7.0

- Remove legacy DataTable component (#89)

## 27.6.2

- Strip zeros within the invisible characters (#90)

## 27.6.0

- Remove advanced mode and Advanced Card component (#88)

## 27.5.7

- Created visualization of whitespaces in Renderer component to show hidden spaces. Replace highlighting of fulltexts to Renderer component (#78)

## 27.5.6

- Update deprecated node version in github workflow (#86)

## 27.5.5

- Implement a reusable `backlink` utility to "remember" navigation of a previous screen (#85)

## 27.5.4

- `AsabReactJson` - Define `14px` as a default fontsize (#84)

## 27.5.3

- `AsabReactJson` - Reduce padding around `JsonEditor` (#83)

## 27.5.2

- `AsabReactJson` - Make `JsonEditor` expand to its whole container size (#81)

## 27.5.1

- More understandable messages have been added for `IPv4` and `IPv6` in the `classifyIpAddresses` (#79)

## 27.5.0

- Replace react-json-view With json-edit-react in AsabReactJson. Replace react-json-view with AsabReactJson elsewhere (#76)

## 27.4.3

- Add optional prop to set `DataTableCard2` and `DataTableCardFooter2` custom row limits per page (#75)

## 27.4.2

- Unpin the `axios` version to `^1.15.0` (#74)

## 27.4.1

- Add support for translations in DataTable2 Filters (#65)

## 27.3.10

- Temporaly pin the `axios` version within range of `1.8.4` to `1.14.0` included (#73)

## 27.3.9

- Fix on datatable filtering issue, when the rows were decreasing everytime a new filter has been applied (#71)

## 27.3.8

- Add `sortDirection` prop for DataTable2 for Columns sorting. Update docs for DataTable2 (#66)

## 27.3.7

- Fix on normalization of IPV6 values (#70)

## 27.3.6

- Set `escapeValues` to `true` in ErrorHandler translation util component to prevent potential XSS attacks. (#67)

## 27.3.5

- Allowed to pass `resource` prop as an array or as a string for LinkWithAuthz, ButtonWithAuthz, UncontrolledSwitchWithAuthz and ControlledSwitchWithAuthz. (#63)

## 27.3.4

- Add optional `className` prop to `DataTable2` to support Card Fullscreen functionality (#61)

## 27.3.3

- Use trusted publishing to NPM repo using OIDC (#59)

## 27.3.2

- Fix microseconds when calculating the bigint in the DateTime (#58)

## 27.3.1

- Assign publish and subscribe methods of PubSub to a object, that it can be used in non-react environments (#51)

## 27.2.4

- Reduce size of the `Spinner` component (#57)

## 27.2.3

- Visual update for the `Spinner` component (#56)

## 27.2.2

- Visual fix for ASABProfress, percentage no longer breaking to new line (#55)

## 27.2.1

- Extend functionality for ResultCard to handle more states. Prop `isSuccessful` has been replaced by `status` (`'success' | 'warning' | 'danger'`). Fix for ResultCard floating out of the screen. Expanded CopyableInput functionality. (#46)

## 27.1.1

- Upgrade to react router v7, upgrade other "out of date" dependencies (#52)

## 26.1.8

- Implement new `DataTableAdvCustomFilter` with `CustomPill` feature for `DataTable2` (#38)

## 26.1.7

- Extended the condition for DateTime in `validateDateTime`, whether the string is bigint. (#53)

## 26.1.6

- Add `CopyableInput` component (#49)

## 26.1.5

- Add `ASABProgress` reusable component / progress bar (#43)

## 26.1.4

- Bugfix on Application store when initialState was declared twice, causing the overriding dynamically aded content with initial values (#50)

## 26.1.3

- Refactor Application store with state values updated dynamically, created createAppStore() method for initializing the application store. (#47)
- Fix issue with adding 1 month to the splang datetime conversion, causing displaying incorrect datetime (#48)

## 26.1.2

- Add `FlowbiteIllustration` component - use for loading illustrations into informational screens (#45)

## 26.1.1

- Upgrade to react v19, remove redux dependency and replace it with custom redux-like context and AppStore, replace obsoleted `react-json-view` library with `@microlink/react-json-view` (#35)

## 25.6.2

- Increase defensiveness in DataTable2 when rows are of unsupported type (#44)

## 25.6.1

- Remove `isoCodeCountries` lookup util. This has been moved into lmio_webui_components (#40)

## 25.5.1

- Remove TreeMenu and Console component. This has been moved into lmio_webui_components (#39)

## 25.4.3

- Update ResulCard styles. Card alignment on top of the screen (#37)

## 25.4.2

- Add `translateFromContent` utility function for handling multi-language content objects with language-specific text (#36)

## 25.4.1

- Move Authz folder to seacat-auth folder (#21)

## 25.3.3

- Refactor `timeToString` and `timeToStringRelative` methods to return just the value of time. (#34)

## 25.3.2

- Remove styles folder and move in to asab_webui_shell_lib (#31)

## 25.2.19

- Create a RendererWrapper component. (#19)
- Updated conditions for the `classyfyIPAddress` to check ip spalng objects with keys `h` and `l`. (#33)
- Update colors for Alerts (#11)

## 25.2.18

- Refactor IP address classification to comphrehend the value normalization and proper IP address classification. (#30)

## 25.2.17

- Add option to return `level` in TreeMenu. Add option to configure the TreeMenu over memoized paths on opened nodes. (#6)

## 25.2.16

- Add title for unauthorized access using LinkWithAuthz. (#29)

## 25.2.15

- Implemented more defensiveness in DateTime components to avoid application crashes when invalid datetime value is being injected. (#28)

## 25.2.14

- Refactor DateTime and RelativeDateTime components with unification of methods which can be reused. Update structure of DateTime section. Create timeToStringRelative method. Add option to RelativeDateTime to display/not display suffix. (#27)

## 25.2.13

- Increased visibility of hr separators (#26)

## 25.2.12

- Update babel.config to allow handling recent features like BigInt on compilation (#24)

## 25.2.11

- Replace isValidIP and isPrivateIP utils by classifyIPAddress feature which classifies the IP addresses (#23)

## 25.2.10

- Display biging values in the Renderer. Convert bigint to string (#22)

## 25.2.9

- Add splang format processing for DateTime (#17)

## 25.2.8

- ConsoleCard - Add a `shouldWrap` option to specify default wrapping (!20)

## 25.2.7

- Upgrade axios peer dependency to `^1.8.4` (!18)

## 25.2.6

- Added new component `AsabReactJson`. `ReactJson` in `Renderer.js` is replaced by `AsabReactJson` (!7)

## 25.2.5

- Add relative DateTime component that displays relative time and shows absolute time on hover (#16)

## 25.2.4

- Refactor timeToString react hook render issues by moving the locale hook out of the method (#13)

## 25.2.3

- Enable TreeMenu data obtainment based on loader params change, add a custom classname for treemenu card, add new colors to the palette (#10)

## 25.2.1

- Fix on problem markers

## 25.1.3

- Replace yarn with pnpm in github workflow (#3)

## 25.1.2

### Refactor

- Allow publish to npm only on tag build (#1)
