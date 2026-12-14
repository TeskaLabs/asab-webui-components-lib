# DateTime

- display date in absolute form

## DateTime

```
<DateTime value={'2025-01-02T03:04:05.123456Z'} />;
<DateTime value={'2025-01-02T03:04:05.123456Z'} dateTimeFormat='long' />;
<DateTime value={'2025-01-02T03:04:05.123456Z'} dateTimeFormat='yyyy-MM-dd HH:mm:ss.SSS' />;
```

`props`
  - value ('string'|'integer'|'float'|'BigInt') - input datetime value, mandatory parameter
  - dateTimeFormat (undefined|'medium'|'long'|'iso'|'\<any date-fns supported format\>') - format of the datetime, default is `undefined`

## timeToString

```
timeToString('2025-01-02T03:04:05.123456Z');
timeToString('2025-01-02T03:04:05.123456Z', 'long');
timeToString('2025-01-02T03:04:05.123456Z', 'yyyy-MM-dd HH:mm:ss.SSS');
```

```
import { cs } from 'date-fns/locale/cs';

timeToString('2025-01-02T03:04:05.123456Z', 'long', cs);
```

`props`
  - value ('string'|'integer'|'float'|'BigInt') - input datetime value, mandatory parameter
  - dateTimeFormat (undefined|'medium'|'long'|'iso'|'\<any date-fns supported format\>') - format of the datetime, default is `undefined`
  - locale (undefined|'date-fns/locale') - locale to translation, default is `undefined`

# DateTimeRelative

- display date in relative form

## DateTimeRelative

```
<DateTimeRelative value={'2025-01-02T03:04:05.123456Z'} />;
<DateTimeRelative value={'2025-01-02T03:04:05.123456Z'} dateTimeFormat='long' />;
<DateTimeRelative value={'2025-01-02T03:04:05.123456Z'} dateTimeFormat='yyyy-MM-dd HH:mm:ss.SSS' addSuffix={true} />;
```

`props`
  - value ('string'|'integer'|'float'|'BigInt') - input datetime value, mandatory parameter
  - dateTimeFormat (undefined|'medium'|'long'|'iso'|'\<any date-fns supported format\>') - format of the datetime, default is `undefined`
  - addSuffix (undefined|true|false) - display the suffix, default is `false`

## timeToStringRelative

```
timeToStringRelative('2025-01-02T03:04:05.123456Z');
timeToStringRelative('2025-01-02T03:04:05.123456Z', 'long');
timeToStringRelative('2025-01-02T03:04:05.123456Z', 'yyyy-MM-dd HH:mm:ss.SSS', true);
```

```
import { cs } from 'date-fns/locale/cs';

timeToString('2025-01-02T03:04:05.123456Z', 'long', false, cs);
```

`props`
  - value ('string'|'integer'|'float'|'BigInt') - input datetime value, mandatory parameter
  - dateTimeFormat (undefined|'medium'|'long'|'iso'|'\<any date-fns supported format\>') - format of the datetime, default is `undefined`
  - addSuffix (undefined|true|false) - display the suffix, default is `false`
  - locale (undefined|'date-fns/locale') - locale to translation, default is `undefined`

# DateTimeDuration

- display a duration in a localized, human-readable form (date-fns `formatDuration`)
- length in seconds is shown on hover by default
- UI language uses the same date-fns locales as `DateTimeRelative` (`cs`, `pl`, default English)

## DateTimeDuration

```
<DateTimeDuration value={3600} />
<DateTimeDuration value={4215} />
<DateTimeDuration start={0} end={93784 * 1000} />
<DateTimeDuration start="2025-01-01T00:00:00Z" end="2025-01-02T20:15:00Z" />
```

`props`
  - value ('number') - total duration in seconds (case 1); omit when using `start` + `end`
  - start, end - interval endpoints (case 2: numeric ms offsets when both &lt; 1e11; case 3: datetimes via `validateDateTime`)

## timeToStringDuration

```
timeToStringDuration(3600);
timeToStringDuration({ start: 0, end: 93784 * 1000 });
```

```
import { cs } from 'date-fns/locale/cs';

timeToStringDuration(3600, cs);
```

`args`
  - input (`number` | `{ value?, start?, end? }`) - same as `getFormattedTimeDuration`
  - locale (optional) - date-fns locale
