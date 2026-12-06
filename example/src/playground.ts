import { docsBase } from './site'

export const materialDateGuidelinesUrl =
  'https://m3.material.io/components/date-pickers/guidelines'

export const materialTimeGuidelinesUrl =
  'https://m3.material.io/components/time-pickers/guidelines'

export type ComponentId =
  | 'dateInput'
  | 'docked'
  | 'modalInput'
  | 'modalInputRange'
  | 'multi'
  | 'range'
  | 'scrollTime'
  | 'single'
  | 'time'

export type ComponentSpec = {
  code: string
  description: string
  docsUrl: string
  group: 'dialog' | 'inline'
  guidelineUrl: string | undefined
  id: ComponentId
  kind: 'date' | 'time'
  label: string
}

export const componentSpecs: ComponentSpec[] = [
  {
    code: 'DatePickerInput',
    description: 'Text field with a calendar button',
    docsUrl: `${docsBase}/guide/date-picker/input-date-picker`,
    group: 'inline',
    guidelineUrl: materialDateGuidelinesUrl,
    id: 'dateInput',
    kind: 'date',
    label: 'Date input',
  },
  {
    code: 'DatePickerInput · presentation="docked"',
    description: 'Calendar drops down under the field',
    docsUrl: `${docsBase}/guide/date-picker/docked-date-picker`,
    group: 'inline',
    guidelineUrl: materialDateGuidelinesUrl,
    id: 'docked',
    kind: 'date',
    label: 'Docked date',
  },
  {
    code: 'TimePicker · inputType="scroll"',
    description: 'Hour and minute wheels',
    docsUrl: `${docsBase}/guide/time-picker`,
    group: 'inline',
    guidelineUrl: materialTimeGuidelinesUrl,
    id: 'scrollTime',
    kind: 'time',
    label: 'Scroll time',
  },
  {
    code: 'DatePickerModal · mode="single"',
    description: 'Pick one day',
    docsUrl: `${docsBase}/guide/date-picker/single-date-picker`,
    group: 'dialog',
    guidelineUrl: materialDateGuidelinesUrl,
    id: 'single',
    kind: 'date',
    label: 'Single date',
  },
  {
    code: 'DatePickerModal · mode="range"',
    description: 'Pick a start and end day',
    docsUrl: `${docsBase}/guide/date-picker/range-date-picker`,
    group: 'dialog',
    guidelineUrl: materialDateGuidelinesUrl,
    id: 'range',
    kind: 'date',
    label: 'Date range',
  },
  {
    code: 'DatePickerModal · mode="multiple"',
    description: 'Pick several days',
    docsUrl: `${docsBase}/guide/date-picker/multiple-dates-picker`,
    group: 'dialog',
    guidelineUrl: undefined,
    id: 'multi',
    kind: 'date',
    label: 'Multiple dates',
  },
  {
    code: 'DatePickerModalInput · mode="single"',
    description: 'Type one date in a dialog',
    docsUrl: `${docsBase}/guide/date-picker/single-date-input`,
    group: 'dialog',
    guidelineUrl: materialDateGuidelinesUrl,
    id: 'modalInput',
    kind: 'date',
    label: 'Single date input',
  },
  {
    code: 'DatePickerModalInput · mode="range"',
    description: 'Type a start and end date',
    docsUrl: `${docsBase}/guide/date-picker/range-date-input`,
    group: 'dialog',
    guidelineUrl: materialDateGuidelinesUrl,
    id: 'modalInputRange',
    kind: 'date',
    label: 'Date range input',
  },
  {
    code: 'TimePickerModal',
    description: 'Clock dial for hours and minutes',
    docsUrl: `${docsBase}/guide/time-picker`,
    group: 'dialog',
    guidelineUrl: materialTimeGuidelinesUrl,
    id: 'time',
    kind: 'time',
    label: 'Dial time',
  },
]

export function isComponentId(value: unknown): value is ComponentId {
  return componentSpecs.some(({ id }) => id === value)
}

export type Options = {
  disabledDate: boolean
  hour24: boolean
  monday: boolean
  validRange: boolean
}

export type OptionSpec = {
  hint: string
  key: keyof Options
  kind: 'date' | 'time'
  label: string
}

export const optionSpecs: OptionSpec[] = [
  {
    hint: '5 days back to 30 days ahead',
    key: 'validRange',
    kind: 'date',
    label: 'Valid range',
  },
  {
    hint: 'Blocks the day 5 days from today',
    key: 'disabledDate',
    kind: 'date',
    label: 'Disabled date',
  },
  {
    hint: 'Calendars only',
    key: 'monday',
    kind: 'date',
    label: 'Start week on Monday',
  },
  {
    hint: 'Off follows the locale',
    key: 'hour24',
    kind: 'time',
    label: '24-hour clock',
  },
]
