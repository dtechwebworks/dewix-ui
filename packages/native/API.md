# API reference — @dewix/native

Generated from the TypeScript source. Each table lists the props Dewix declares. Props inherited from React Native (such as `onPress` or `testID`) also work but are not repeated. `?` means optional.

## AccordionItemProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |
| `title` | `string` |  |
| `subtitle?` | `string` |  |
| `icon?` | `ReactNode` |  |
| `triggerIcon?` | `ReactNode` | Replaces the chevron. It is rotated 180° when expanded. |
| `disabled?` | `boolean` |  |
| `children` | `ReactNode` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |

## AccordionProps

| Prop | Type | Notes |
| --- | --- | --- |
| `children` | `ReactNode` |  |
| `variant?` | `AccordionVariant` |  |
| `theme?` | `ThemeProp` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `type?` | `"single"` |  |
| `value?` | `string` |  |
| `defaultValue?` | `string` |  |
| `onValueChange?` | `(value: string) => void` |  |

## AgendaEvent

| Prop | Type | Notes |
| --- | --- | --- |
| `id` | `string` |  |
| `title` | `string` |  |
| `start` | `Date` |  |
| `end` | `Date` |  |
| `color?` | `string` |  |

## AgendaProps

| Prop | Type | Notes |
| --- | --- | --- |
| `events` | `AgendaEvent[]` |  |
| `date?` | `Date` |  |
| `defaultDate?` | `Date` |  |
| `onDateChange?` | `(date: Date) => void` |  |
| `view?` | `AgendaView` |  |
| `defaultView?` | `AgendaView` |  |
| `onViewChange?` | `(view: AgendaView) => void` |  |
| `defaultCollapsed?` | `boolean` |  |
| `onEventPress?` | `(event: AgendaEvent) => void` |  |
| `onEventChange?` | `( event: AgendaEvent, next: { start: Date; end: Date } ) => void` | Enables drag and resize. Update `events` in response, or the event snaps back. |
| `hourHeight?` | `number` |  |
| `snapMinutes?` | `number` |  |
| `initialHour?` | `number` | Hour scrolled to on open. |
| `weekStartsOn?` | `WeekStart` |  |
| `locale?` | `string` |  |
| `theme?` | `ThemeProp` |  |

## AreaBand

| Prop | Type | Notes |
| --- | --- | --- |
| `lowerKey` | `string` |  |
| `upperKey` | `string` |  |
| `color?` | `string` |  |

## AreaChartProps

| Prop | Type | Notes |
| --- | --- | --- |
| `series` | `ChartSeries[]` |  |
| `stacked?` | `boolean` | Stack series to show each contribution to the total. |
| `band?` | `AreaBand` | Confidence or range band drawn behind the series. |
| `curve?` | `Curve` |  |
| `strokeWidth?` | `number` |  |
| `showDots?` | `boolean` |  |
| `fillOpacity?` | `number` |  |
| `data` | `ChartDatum[]` |  |
| `xKey` | `string` | Field used for the category labels. |
| `height?` | `number` |  |
| `showGrid?` | `boolean` |  |
| `showXAxis?` | `boolean` |  |
| `showYAxis?` | `boolean` |  |
| `showLegend?` | `boolean` | Defaults to true with two or more series. |
| `yDomain?` | `[number, number]` | Fixes the value axis instead of fitting it to the data. |
| `yTickCount?` | `number` |  |
| `formatX?` | `(label: string) => string` |  |
| `formatY?` | `(value: number) => string` |  |
| `interactive?` | `boolean` | Press and drag to inspect values. |
| `renderTooltip?` | `(info: TooltipInfo) => ReactNode` |  |
| `onSelect?` | `(index: number \| null) => void` |  |
| `emptyText?` | `string` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## AutocompleteProps

| Prop | Type | Notes |
| --- | --- | --- |
| `suggestions` | `Suggestion[]` |  |
| `onSuggestionSelect?` | `(suggestion: Suggestion) => void` |  |
| `filter?` | `boolean` | Turn off when the server already filtered the suggestions. |
| `loading?` | `boolean` |  |
| `minChars?` | `number` |  |
| `emptyText?` | `string` |  |
| `label?` | `string` |  |
| `helperText?` | `string` |  |
| `errorText?` | `string` |  |
| `leftIcon?` | `ReactNode` |  |
| `rightIcon?` | `ReactNode` |  |
| `clearable?` | `boolean` |  |
| `onClear?` | `() => void` |  |
| `size?` | `InputSize` |  |
| `variant?` | `InputVariant` |  |
| `disabled?` | `boolean` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` | Outer wrapper (label + field + helper). |
| `contentStyle?` | `StyleProp<ViewStyle>` | The bordered field. |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## AvatarGroupProps

| Prop | Type | Notes |
| --- | --- | --- |
| `children` | `ReactNode` |  |
| `max?` | `number` | Avatars shown before collapsing into +N. |
| `total?` | `number` | Real total when you only render some of them. |
| `size?` | `AvatarSize` |  |
| `shape?` | `AvatarShape` |  |
| `theme?` | `ThemeProp` |  |

## AvatarProps

| Prop | Type | Notes |
| --- | --- | --- |
| `source?` | `ImageSourcePropType` |  |
| `uri?` | `string` | Shorthand for a remote image. |
| `name?` | `string` | Used for fallback initials and the accessibility label. |
| `size?` | `AvatarSize` |  |
| `shape?` | `AvatarShape` |  |
| `status?` | `AvatarStatus` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## BadgeProps

| Prop | Type | Notes |
| --- | --- | --- |
| `label?` | `string \| number` |  |
| `children?` | `ReactNode` |  |
| `variant?` | `BadgeVariant` |  |
| `colorScheme?` | `BadgeColor` |  |
| `color?` | `string` | Text color override. |
| `size?` | `BadgeSize` |  |
| `dot?` | `boolean` | A small status dot with no content. |
| `pill?` | `boolean` |  |
| `leftIcon?` | `ReactNode` |  |
| `rightIcon?` | `ReactNode` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## BarChartProps

| Prop | Type | Notes |
| --- | --- | --- |
| `series` | `ChartSeries[]` |  |
| `mode?` | `"grouped" \| "stacked"` | How several series share a category. |
| `horizontal?` | `boolean` |  |
| `barRadius?` | `number` |  |
| `categoryGap?` | `number` | Fraction of each category slot left empty, 0 to 0.9. |
| `data` | `ChartDatum[]` |  |
| `xKey` | `string` | Field used for the category labels. |
| `height?` | `number` |  |
| `showGrid?` | `boolean` |  |
| `showXAxis?` | `boolean` |  |
| `showYAxis?` | `boolean` |  |
| `showLegend?` | `boolean` | Defaults to true with two or more series. |
| `yDomain?` | `[number, number]` | Fixes the value axis instead of fitting it to the data. |
| `yTickCount?` | `number` |  |
| `formatX?` | `(label: string) => string` |  |
| `formatY?` | `(value: number) => string` |  |
| `interactive?` | `boolean` | Press and drag to inspect values. |
| `renderTooltip?` | `(info: TooltipInfo) => ReactNode` |  |
| `onSelect?` | `(index: number \| null) => void` |  |
| `emptyText?` | `string` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## BottomSheetProps

| Prop | Type | Notes |
| --- | --- | --- |
| `visible` | `boolean` |  |
| `onClose` | `() => void` |  |
| `children` | `ReactNode` |  |
| `title?` | `string` |  |
| `header?` | `ReactNode` |  |
| `footer?` | `ReactNode` |  |
| `height?` | `SheetHeight` | Fixed height. Omit both this and snapPoints to size to content. |
| `snapPoints?` | `SheetHeight[]` |  |
| `initialSnapIndex?` | `number` |  |
| `onSnapChange?` | `(index: number) => void` |  |
| `scrollable?` | `boolean` | Wrap children in a ScrollView. Turn off when passing your own list. |
| `keyboardAvoiding?` | `boolean` |  |
| `dismissOnBackdrop?` | `boolean` |  |
| `showHandle?` | `boolean` |  |
| `bottomInset?` | `number` | Space under the content for the home indicator / navigation bar. |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## ButtonProps

| Prop | Type | Notes |
| --- | --- | --- |
| `title?` | `string` |  |
| `children?` | `ReactNode` |  |
| `variant?` | `ButtonVariant` |  |
| `size?` | `ButtonSize` |  |
| `shape?` | `ButtonShape` |  |
| `fullWidth?` | `boolean` |  |
| `loading?` | `boolean` |  |
| `loadingText?` | `string` |  |
| `spinnerColor?` | `string` |  |
| `leftIcon?` | `ReactNode` |  |
| `rightIcon?` | `ReactNode` |  |
| `rippleColor?` | `string` |  |
| `activeOpacity?` | `number` |  |
| `numberOfLines?` | `number` |  |
| `theme?` | `ThemeMode \| Theme` |  |
| `bg?` | `string` |  |
| `color?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |

## CalendarBaseProps

| Prop | Type | Notes |
| --- | --- | --- |
| `month?` | `Date` | Visible month (controlled). |
| `defaultMonth?` | `Date` |  |
| `onMonthChange?` | `(month: Date) => void` |  |
| `minDate?` | `Date` |  |
| `maxDate?` | `Date` |  |
| `isDateDisabled?` | `(date: Date) => boolean` |  |
| `locale?` | `string` | BCP 47 tag for month and weekday names. Defaults to the device locale. |
| `weekStartsOn?` | `WeekStart` | 0 = Sunday. |
| `markedDates?` | `Date[]` |  |
| `renderDay?` | `(info: DayInfo) => ReactNode` | Replaces the inside of a day cell. |
| `theme?` | `ThemeProp` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## CalendarProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value?` | `Date \| null` |  |
| `defaultValue?` | `Date \| null` |  |
| `onValueChange?` | `(date: Date) => void` |  |
| `month?` | `Date` | Visible month (controlled). |
| `defaultMonth?` | `Date` |  |
| `onMonthChange?` | `(month: Date) => void` |  |
| `minDate?` | `Date` |  |
| `maxDate?` | `Date` |  |
| `isDateDisabled?` | `(date: Date) => boolean` |  |
| `locale?` | `string` | BCP 47 tag for month and weekday names. Defaults to the device locale. |
| `weekStartsOn?` | `WeekStart` | 0 = Sunday. |
| `markedDates?` | `Date[]` |  |
| `renderDay?` | `(info: DayInfo) => ReactNode` | Replaces the inside of a day cell. |
| `theme?` | `ThemeProp` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## CardProps

| Prop | Type | Notes |
| --- | --- | --- |
| `children?` | `ReactNode` |  |
| `variant?` | `CardVariant` |  |
| `activeOpacity?` | `number` |  |
| `rippleColor?` | `string` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## CardSectionProps

| Prop | Type | Notes |
| --- | --- | --- |
| `theme?` | `ThemeProp` |  |

## CarouselProps

| Prop | Type | Notes |
| --- | --- | --- |
| `items` | `ReactNode[]` | One node per slide. |
| `index?` | `number` |  |
| `defaultIndex?` | `number` |  |
| `onIndexChange?` | `(index: number) => void` |  |
| `height?` | `number` | Slide height. |
| `showButtons?` | `boolean` |  |
| `showDots?` | `boolean` |  |
| `renderThumbnail?` | `(index: number, active: boolean) => ReactNode` | Providing this adds a thumbnail strip. |
| `thumbnailSize?` | `number` |  |
| `theme?` | `ThemeProp` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## ChartSeries

| Prop | Type | Notes |
| --- | --- | --- |
| `key` | `string` |  |
| `label?` | `string` |  |
| `color?` | `string` |  |

## CheckboxProps

| Prop | Type | Notes |
| --- | --- | --- |
| `checked?` | `boolean` |  |
| `defaultChecked?` | `boolean` |  |
| `onCheckedChange?` | `(checked: boolean) => void` |  |
| `indeterminate?` | `boolean` |  |
| `label?` | `string` |  |
| `description?` | `string` |  |
| `error?` | `boolean \| string` | `true` for a red box, or a message to show under it. |
| `size?` | `ComponentSize` |  |
| `theme?` | `ThemeProp` | `color` is the checked fill color. |
| `style?` | `StyleProp<ViewStyle>` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## ChipProps

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `string` |  |
| `variant?` | `ChipVariant` |  |
| `colorScheme?` | `ChipColor` |  |
| `size?` | `ChipSize` |  |
| `selectable?` | `boolean` |  |
| `selected?` | `boolean` |  |
| `defaultSelected?` | `boolean` |  |
| `onSelectedChange?` | `(selected: boolean) => void` |  |
| `onClose?` | `() => void` |  |
| `leftIcon?` | `ReactNode` |  |
| `rightIcon?` | `ReactNode` |  |
| `avatar?` | `ReactNode` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## ComboBoxProps

| Prop | Type | Notes |
| --- | --- | --- |
| `options` | `Suggestion[]` |  |
| `value?` | `string` | The selected option's value, or "" for none. |
| `defaultValue?` | `string` |  |
| `onValueChange?` | `(value: string) => void` |  |
| `emptyText?` | `string` |  |
| `style?` | `StyleProp<ViewStyle>` | Outer wrapper (label + field + helper). |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |
| `disabled?` | `boolean` |  |
| `label?` | `string` |  |
| `helperText?` | `string` |  |
| `errorText?` | `string` |  |
| `leftIcon?` | `ReactNode` |  |
| `rightIcon?` | `ReactNode` |  |
| `clearable?` | `boolean` |  |
| `onClear?` | `() => void` |  |
| `size?` | `InputSize` |  |
| `variant?` | `InputVariant` |  |
| `theme?` | `ThemeProp` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` | The bordered field. |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## ComposedChartProps

| Prop | Type | Notes |
| --- | --- | --- |
| `series` | `ComposedSeries[]` |  |
| `curve?` | `Curve` |  |
| `strokeWidth?` | `number` |  |
| `showDots?` | `boolean` |  |
| `barRadius?` | `number` |  |
| `data` | `ChartDatum[]` |  |
| `xKey` | `string` | Field used for the category labels. |
| `height?` | `number` |  |
| `showGrid?` | `boolean` |  |
| `showXAxis?` | `boolean` |  |
| `showYAxis?` | `boolean` |  |
| `showLegend?` | `boolean` | Defaults to true with two or more series. |
| `yDomain?` | `[number, number]` | Fixes the value axis instead of fitting it to the data. |
| `yTickCount?` | `number` |  |
| `formatX?` | `(label: string) => string` |  |
| `formatY?` | `(value: number) => string` |  |
| `interactive?` | `boolean` | Press and drag to inspect values. |
| `renderTooltip?` | `(info: TooltipInfo) => ReactNode` |  |
| `onSelect?` | `(index: number \| null) => void` |  |
| `emptyText?` | `string` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## ComposedSeries

| Prop | Type | Notes |
| --- | --- | --- |
| `type` | `"bar" \| "line" \| "area"` |  |
| `key` | `string` |  |
| `label?` | `string` |  |
| `color?` | `string` |  |

## Country

| Prop | Type | Notes |
| --- | --- | --- |
| `code` | `string` | ISO 3166-1 alpha-2. |
| `name` | `string` |  |
| `dialCode` | `string` |  |
| `minLength` | `number` | National number digit counts. Only the length is validated. |
| `maxLength` | `number` |  |

## DateFieldProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value?` | `Date \| null` |  |
| `defaultValue?` | `Date \| null` |  |
| `onValueChange?` | `(date: Date \| null) => void` | A date once dd/mm/yyyy is complete and valid, otherwise null. |
| `minDate?` | `Date` |  |
| `maxDate?` | `Date` |  |
| `withCalendar?` | `boolean` |  |
| `invalidText?` | `string` |  |
| `style?` | `StyleProp<ViewStyle>` | Outer wrapper (label + field + helper). |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |
| `disabled?` | `boolean` |  |
| `label?` | `string` |  |
| `helperText?` | `string` |  |
| `errorText?` | `string` |  |
| `leftIcon?` | `ReactNode` |  |
| `rightIcon?` | `ReactNode` |  |
| `clearable?` | `boolean` |  |
| `onClear?` | `() => void` |  |
| `size?` | `InputSize` |  |
| `variant?` | `InputVariant` |  |
| `theme?` | `ThemeProp` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` | The bordered field. |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## DatePickerProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value?` | `Date \| null` |  |
| `defaultValue?` | `Date \| null` |  |
| `onValueChange?` | `(date: Date) => void` |  |
| `formatValue?` | `(date: Date) => string` |  |
| `calendarProps?` | `Omit< CalendarProps, "value" \| "defaultValue" \| "onValueChange" \| "theme" >` |  |
| `label?` | `string` |  |
| `placeholder?` | `string` |  |
| `error?` | `boolean \| string` |  |
| `size?` | `ComponentSize` |  |
| `disabled?` | `boolean` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## DateRange

| Prop | Type | Notes |
| --- | --- | --- |
| `start` | `Date \| null` |  |
| `end` | `Date \| null` |  |

## DateRangePickerProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value?` | `DateRange` |  |
| `defaultValue?` | `DateRange` |  |
| `onValueChange?` | `(range: DateRange) => void` | Fires on Apply, with both ends set. |
| `calendarProps?` | `Omit< RangeCalendarProps, "value" \| "defaultValue" \| "onValueChange" \| "theme" >` |  |
| `label?` | `string` |  |
| `placeholder?` | `string` |  |
| `error?` | `boolean \| string` |  |
| `size?` | `ComponentSize` |  |
| `disabled?` | `boolean` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## DateTimePickerProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value?` | `Date \| null` |  |
| `defaultValue?` | `Date \| null` |  |
| `onValueChange?` | `(date: Date) => void` |  |
| `use12Hour?` | `boolean` |  |
| `minuteStep?` | `number` |  |
| `calendarProps?` | `Omit< CalendarProps, "value" \| "defaultValue" \| "onValueChange" \| "theme" >` |  |
| `label?` | `string` |  |
| `placeholder?` | `string` |  |
| `error?` | `boolean \| string` |  |
| `size?` | `ComponentSize` |  |
| `disabled?` | `boolean` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## DayInfo

| Prop | Type | Notes |
| --- | --- | --- |
| `date` | `Date` |  |
| `selected` | `boolean` |  |
| `inRange` | `boolean` |  |
| `today` | `boolean` |  |
| `disabled` | `boolean` |  |
| `marked` | `boolean` |  |

## DewixNativeProviderProps

| Prop | Type | Notes |
| --- | --- | --- |
| `children` | `ReactNode` |  |
| `initialMode?` | `ColorMode` |  |
| `mode?` | `ColorMode` |  |
| `light?` | `Theme` |  |
| `dark?` | `Theme` |  |

## DewixThemeContextValue

| Prop | Type | Notes |
| --- | --- | --- |
| `theme` | `Theme` |  |
| `mode` | `ColorMode` |  |
| `resolvedMode` | `ThemeMode` |  |
| `isDark` | `boolean` |  |
| `setMode` | `(mode: ColorMode) => void` |  |

## DialogProps

| Prop | Type | Notes |
| --- | --- | --- |
| `visible` | `boolean` |  |
| `onClose` | `() => void` |  |
| `title?` | `string` |  |
| `description?` | `string` |  |
| `content?` | `ReactNode` |  |
| `children?` | `ReactNode` |  |
| `actions?` | `ReactNode` | Replaces the confirm/cancel buttons. |
| `confirmText?` | `string` |  |
| `cancelText?` | `string` |  |
| `onConfirm?` | `() => void` | Does not close by itself, so async work can keep the dialog open. |
| `onCancel?` | `() => void` | Defaults to onClose. |
| `confirmVariant?` | `ButtonVariant` |  |
| `confirmLoading?` | `boolean` |  |
| `size?` | `ComponentSize` |  |
| `dismissOnBackdrop?` | `boolean` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## DividerProps

| Prop | Type | Notes |
| --- | --- | --- |
| `orientation?` | `"horizontal" \| "vertical"` |  |
| `label?` | `string` | Horizontal dividers only. |
| `labelPosition?` | `"left" \| "center" \| "right"` |  |
| `thickness?` | `number` |  |
| `color?` | `string` | Line color. |
| `dashed?` | `boolean` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## EmptyStateAction

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `string` |  |
| `onPress` | `() => void` |  |

## EmptyStateProps

| Prop | Type | Notes |
| --- | --- | --- |
| `icon?` | `ReactNode` |  |
| `title` | `string` |  |
| `description?` | `string` |  |
| `action?` | `EmptyStateAction` |  |
| `secondaryAction?` | `EmptyStateAction` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## FieldProps

| Prop | Type | Notes |
| --- | --- | --- |
| `label?` | `string` |  |
| `placeholder?` | `string` |  |
| `error?` | `boolean \| string` |  |
| `size?` | `ComponentSize` |  |
| `disabled?` | `boolean` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## FlipCardProps

| Prop | Type | Notes |
| --- | --- | --- |
| `front` | `ReactNode` |  |
| `back` | `ReactNode` |  |
| `flipped?` | `boolean` |  |
| `defaultFlipped?` | `boolean` |  |
| `onFlipChange?` | `(flipped: boolean) => void` |  |
| `direction?` | `"horizontal" \| "vertical"` | `horizontal` turns around the vertical axis. |
| `height?` | `number` |  |
| `disabled?` | `boolean` |  |
| `faceStyle?` | `StyleProp<ViewStyle>` |  |
| `theme?` | `ThemeProp` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## InputProps

| Prop | Type | Notes |
| --- | --- | --- |
| `label?` | `string` |  |
| `helperText?` | `string` |  |
| `errorText?` | `string` |  |
| `leftIcon?` | `ReactNode` |  |
| `rightIcon?` | `ReactNode` |  |
| `clearable?` | `boolean` |  |
| `onClear?` | `() => void` |  |
| `size?` | `InputSize` |  |
| `variant?` | `InputVariant` |  |
| `disabled?` | `boolean` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` | Outer wrapper (label + field + helper). |
| `contentStyle?` | `StyleProp<ViewStyle>` | The bordered field. |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## LineChartProps

| Prop | Type | Notes |
| --- | --- | --- |
| `series` | `ChartSeries[]` |  |
| `curve?` | `Curve` |  |
| `strokeWidth?` | `number` |  |
| `showDots?` | `boolean` |  |
| `sparkline?` | `boolean` | Compact trend line without axes, grid, legend or touch. |
| `data` | `ChartDatum[]` |  |
| `xKey` | `string` | Field used for the category labels. |
| `height?` | `number` |  |
| `showGrid?` | `boolean` |  |
| `showXAxis?` | `boolean` |  |
| `showYAxis?` | `boolean` |  |
| `showLegend?` | `boolean` | Defaults to true with two or more series. |
| `yDomain?` | `[number, number]` | Fixes the value axis instead of fitting it to the data. |
| `yTickCount?` | `number` |  |
| `formatX?` | `(label: string) => string` |  |
| `formatY?` | `(value: number) => string` |  |
| `interactive?` | `boolean` | Press and drag to inspect values. |
| `renderTooltip?` | `(info: TooltipInfo) => ReactNode` |  |
| `onSelect?` | `(index: number \| null) => void` |  |
| `emptyText?` | `string` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## ListItemProps

| Prop | Type | Notes |
| --- | --- | --- |
| `title` | `string` |  |
| `subtitle?` | `string` |  |
| `left?` | `ReactNode` |  |
| `right?` | `ReactNode` | Any trailing node, for example a Switch. |
| `value?` | `string` |  |
| `badge?` | `string \| number` |  |
| `chevron?` | `boolean` |  |
| `divider?` | `boolean` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## LiveChartProps

| Prop | Type | Notes |
| --- | --- | --- |
| `data` | `LivePoint[]` |  |
| `windowMs?` | `number` | Visible time span in milliseconds. |
| `height?` | `number` |  |
| `paused?` | `boolean` | Freezes the scrolling window. |
| `fps?` | `number` | Redraws per second while scrolling. |
| `curve?` | `Curve` |  |
| `lineColor?` | `string` |  |
| `fill?` | `boolean` |  |
| `showValue?` | `boolean` |  |
| `yDomain?` | `[number, number]` |  |
| `formatValue?` | `(value: number) => string` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## LivePoint

| Prop | Type | Notes |
| --- | --- | --- |
| `time` | `number` | Epoch milliseconds. Points must be in ascending order. |
| `value` | `number` |  |

## MeterSegment

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `string` |  |
| `value` | `number` |  |
| `color?` | `string` |  |

## MorphTabItem

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |
| `label` | `string` |  |
| `icon` | `ReactElement \| ((color: string) => ReactNode)` | Called with the tint for the current state. |
| `content` | `ReactNode` |  |

## MorphTabsProps

| Prop | Type | Notes |
| --- | --- | --- |
| `items` | `MorphTabItem[]` |  |
| `value?` | `string` |  |
| `defaultValue?` | `string` |  |
| `onValueChange?` | `(value: string) => void` |  |
| `height?` | `number` |  |
| `barPosition?` | `"top" \| "bottom"` |  |
| `theme?` | `ThemeProp` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## NumberPadProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value?` | `string` |  |
| `defaultValue?` | `string` |  |
| `onValueChange?` | `(value: string) => void` |  |
| `onKeyPress?` | `(key: string) => void` |  |
| `maxLength?` | `number` |  |
| `decimal?` | `boolean` | Adds a "." key in the bottom left. |
| `leftAction?` | `ReactNode` | Custom bottom-left key, e.g. a biometrics button. Ignored when `decimal`. |
| `disabled?` | `boolean` |  |
| `theme?` | `ThemeProp` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## NumberStepperProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value?` | `number` |  |
| `defaultValue?` | `number` |  |
| `onValueChange?` | `(value: number) => void` |  |
| `min?` | `number` |  |
| `max?` | `number` |  |
| `step?` | `number` |  |
| `label?` | `string` |  |
| `formatValue?` | `(value: number) => string` |  |
| `size?` | `ComponentSize` |  |
| `disabled?` | `boolean` |  |
| `theme?` | `ThemeProp` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## OTPInputProps

| Prop | Type | Notes |
| --- | --- | --- |
| `length?` | `number` |  |
| `value?` | `string` |  |
| `defaultValue?` | `string` |  |
| `onValueChange?` | `(code: string) => void` |  |
| `onComplete?` | `(code: string) => void` |  |
| `type?` | `"numeric" \| "alphanumeric"` |  |
| `masked?` | `boolean` |  |
| `error?` | `boolean \| string` |  |
| `disabled?` | `boolean` |  |
| `label?` | `string` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## PhoneMeta

| Prop | Type | Notes |
| --- | --- | --- |
| `e164` | `string` | e.g. "+919876543210", or "" when empty. |
| `isValid` | `boolean` | Length check only, not a carrier lookup. |

## PhoneNumberFieldProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value?` | `PhoneValue` |  |
| `defaultValue?` | `PhoneValue` |  |
| `onValueChange?` | `(value: PhoneValue, meta: PhoneMeta) => void` |  |
| `countries?` | `Country[]` |  |
| `style?` | `StyleProp<ViewStyle>` | Outer wrapper (label + field + helper). |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |
| `disabled?` | `boolean` |  |
| `label?` | `string` |  |
| `helperText?` | `string` |  |
| `errorText?` | `string` |  |
| `rightIcon?` | `ReactNode` |  |
| `clearable?` | `boolean` |  |
| `onClear?` | `() => void` |  |
| `size?` | `InputSize` |  |
| `variant?` | `InputVariant` |  |
| `theme?` | `ThemeProp` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` | The bordered field. |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## PhoneValue

| Prop | Type | Notes |
| --- | --- | --- |
| `country` | `string` |  |
| `number` | `string` | National digits only. |

## PieChartProps

| Prop | Type | Notes |
| --- | --- | --- |
| `data` | `PieDatum[]` |  |
| `variant?` | `"pie" \| "donut" \| "segmented"` |  |
| `size?` | `number` | Diameter. |
| `innerRadius?` | `number` | Hole size as a fraction of the radius, for donut variants. |
| `centerContent?` | `ReactNode` | Replaces the default total or selection text in a donut hole. |
| `selectedIndex?` | `number \| null` |  |
| `onSelectedIndexChange?` | `(index: number \| null) => void` |  |
| `showLegend?` | `boolean` |  |
| `formatValue?` | `(value: number) => string` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## PieDatum

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `string` |  |
| `value` | `number` |  |
| `color?` | `string` |  |

## ProgressProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value?` | `number` |  |
| `max?` | `number` |  |
| `indeterminate?` | `boolean` |  |
| `size?` | `ComponentSize \| number` |  |
| `colorScheme?` | `ToneColor` |  |
| `color?` | `string` | Fill color override. |
| `showLabel?` | `boolean` |  |
| `striped?` | `boolean` |  |
| `rounded?` | `boolean` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## RadarChartProps

| Prop | Type | Notes |
| --- | --- | --- |
| `data` | `ChartDatum[]` | One row per axis. |
| `labelKey` | `string` | Field that names each axis. |
| `series` | `ChartSeries[]` |  |
| `max?` | `number` | Outer ring value. Defaults to the largest value. |
| `levels?` | `number` |  |
| `size?` | `number` |  |
| `fillOpacity?` | `number` |  |
| `showDots?` | `boolean` |  |
| `showLegend?` | `boolean` |  |
| `formatValue?` | `(value: number) => string` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## RadialChartProps

| Prop | Type | Notes |
| --- | --- | --- |
| `data` | `RadialDatum[]` | One ring per item, outermost first. |
| `max?` | `number` |  |
| `size?` | `number` |  |
| `thickness?` | `number` |  |
| `ringGap?` | `number` |  |
| `startAngle?` | `number` | Degrees clockwise from twelve o'clock. Use -135 and 135 for a gauge. |
| `endAngle?` | `number` |  |
| `rounded?` | `boolean` |  |
| `trackColor?` | `string` |  |
| `centerLabel?` | `string` |  |
| `centerValue?` | `string` |  |
| `centerContent?` | `ReactNode` |  |
| `showLegend?` | `boolean` |  |
| `formatValue?` | `(value: number) => string` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## RadialDatum

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `string` |  |
| `value` | `number` |  |
| `max?` | `number` | Value that fills the whole arc. Falls back to the chart `max`. |
| `color?` | `string` |  |

## RadioGroupProps

| Prop | Type | Notes |
| --- | --- | --- |
| `children` | `ReactNode` |  |
| `value?` | `string` |  |
| `defaultValue?` | `string` |  |
| `onValueChange?` | `(value: string) => void` |  |
| `orientation?` | `"vertical" \| "horizontal"` |  |
| `label?` | `string` |  |
| `description?` | `string` |  |
| `error?` | `boolean \| string` |  |
| `disabled?` | `boolean` |  |
| `size?` | `ComponentSize` |  |
| `color?` | `string` | Selected color. |
| `theme?` | `ThemeProp` |  |

## RadioItemProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |
| `label?` | `string` |  |
| `description?` | `string` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |

## RangeCalendarProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value?` | `DateRange` |  |
| `defaultValue?` | `DateRange` |  |
| `onValueChange?` | `(range: DateRange) => void` |  |
| `month?` | `Date` | Visible month (controlled). |
| `defaultMonth?` | `Date` |  |
| `onMonthChange?` | `(month: Date) => void` |  |
| `minDate?` | `Date` |  |
| `maxDate?` | `Date` |  |
| `isDateDisabled?` | `(date: Date) => boolean` |  |
| `locale?` | `string` | BCP 47 tag for month and weekday names. Defaults to the device locale. |
| `weekStartsOn?` | `WeekStart` | 0 = Sunday. |
| `markedDates?` | `Date[]` |  |
| `renderDay?` | `(info: DayInfo) => ReactNode` | Replaces the inside of a day cell. |
| `theme?` | `ThemeProp` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## SearchBarProps

| Prop | Type | Notes |
| --- | --- | --- |
| `onDebouncedChange?` | `(text: string) => void` | Called after typing pauses for `debounceMs`. |
| `debounceMs?` | `number` |  |
| `loading?` | `boolean` |  |
| `showCancel?` | `boolean` |  |
| `cancelText?` | `string` |  |
| `onCancel?` | `() => void` |  |
| `onClear?` | `() => void` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## SegmentOption

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |
| `label` | `string` |  |
| `icon?` | `ReactNode` |  |
| `disabled?` | `boolean` |  |

## SegmentProps

| Prop | Type | Notes |
| --- | --- | --- |
| `options` | `SegmentOption[]` |  |
| `value?` | `string` |  |
| `defaultValue?` | `string` |  |
| `onValueChange?` | `(value: string) => void` |  |
| `size?` | `ComponentSize` |  |
| `disabled?` | `boolean` |  |
| `thumbColor?` | `string` |  |
| `theme?` | `ThemeProp` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## SelectBaseProps

| Prop | Type | Notes |
| --- | --- | --- |
| `options` | `SelectOption[]` |  |
| `placeholder?` | `string` |  |
| `label?` | `string` |  |
| `error?` | `boolean \| string` |  |
| `size?` | `ComponentSize` |  |
| `searchable?` | `boolean` |  |
| `searchPlaceholder?` | `string` |  |
| `emptyText?` | `string` |  |
| `renderOption?` | `( option: SelectOption, state: { selected: boolean } ) => ReactNode` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## SelectOption

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `string` |  |
| `value` | `string` |  |
| `description?` | `string` |  |
| `disabled?` | `boolean` |  |

## SelectProps

All `SelectBaseProps`, plus the fields below. With `multiple` set to `true`, `value`, `defaultValue` and `onValueChange` use `string[]` instead of `string`.

| Prop | Type | Notes |
| --- | --- | --- |
| `options` | `SelectOption[]` |  |
| `placeholder?` | `string` |  |
| `label?` | `string` |  |
| `error?` | `boolean \| string` |  |
| `size?` | `ComponentSize` |  |
| `searchable?` | `boolean` |  |
| `searchPlaceholder?` | `string` |  |
| `emptyText?` | `string` |  |
| `renderOption?` | `( option: SelectOption, state: { selected: boolean } ) => ReactNode` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |
| `multiple?` | `false` |  |
| `value?` | `string` |  |
| `defaultValue?` | `string` |  |
| `onValueChange?` | `(value: string) => void` |  |

## SkeletonGroupProps

| Prop | Type | Notes |
| --- | --- | --- |
| `loading?` | `boolean` | Show `children` instead of placeholders once false. |
| `count?` | `number` |  |
| `gap?` | `number` |  |
| `animation?` | `SkeletonProps["animation"]` |  |
| `skeleton?` | `ReactNode` | Custom placeholder layout. Without it, `count` text lines are drawn. |
| `children?` | `ReactNode` |  |
| `theme?` | `ThemeProp` |  |

## SkeletonProps

| Prop | Type | Notes |
| --- | --- | --- |
| `shape?` | `"text" \| "rect" \| "circle"` |  |
| `animation?` | `"pulse" \| "shimmer" \| "none"` |  |
| `width?` | `DimensionValue` |  |
| `height?` | `number` |  |
| `theme?` | `ThemeProp` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## SliderProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value?` | `number` |  |
| `defaultValue?` | `number` |  |
| `onValueChange?` | `(value: number) => void` |  |
| `onSlidingComplete?` | `(value: number) => void` | Fires once when the finger lifts. |
| `min?` | `number` |  |
| `max?` | `number` |  |
| `step?` | `number` |  |
| `label?` | `string` |  |
| `showValue?` | `boolean` |  |
| `formatValue?` | `(value: number) => string` |  |
| `disabled?` | `boolean` |  |
| `trackColor?` | `string` |  |
| `fillColor?` | `string` |  |
| `thumbColor?` | `string` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |

## SpinnerOverlayProps

| Prop | Type | Notes |
| --- | --- | --- |
| `visible` | `boolean` |  |
| `onRequestClose?` | `() => void` | Android back button. The overlay blocks all touches. |
| `size?` | `ComponentSize \| number` |  |
| `color?` | `string` |  |
| `label?` | `string` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## SpinnerProps

| Prop | Type | Notes |
| --- | --- | --- |
| `size?` | `ComponentSize \| number` |  |
| `color?` | `string` |  |
| `label?` | `string` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## StackedMeterProps

| Prop | Type | Notes |
| --- | --- | --- |
| `segments` | `MeterSegment[]` |  |
| `total?` | `number` | Whole track value. Anything not covered by segments stays empty. |
| `label?` | `string` |  |
| `height?` | `number` | Track thickness. |
| `gap?` | `number` |  |
| `trackColor?` | `string` |  |
| `showLegend?` | `boolean` |  |
| `formatValue?` | `(value: number) => string` |  |
| `onSegmentPress?` | `(segment: MeterSegment, index: number) => void` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## Step

| Prop | Type | Notes |
| --- | --- | --- |
| `title` | `string` |  |
| `description?` | `string` |  |
| `error?` | `boolean` |  |

## StepperProps

| Prop | Type | Notes |
| --- | --- | --- |
| `steps` | `Step[]` |  |
| `activeStep?` | `number` | Zero-based. Use `steps.length` to mark everything completed. |
| `defaultActiveStep?` | `number` |  |
| `onStepChange?` | `(index: number) => void` |  |
| `orientation?` | `"horizontal" \| "vertical"` |  |
| `tappable?` | `boolean` |  |
| `color?` | `string` | Active and completed color. |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## Suggestion

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `string` |  |
| `value` | `string` |  |
| `description?` | `string` |  |

## SwipeableRowProps

| Prop | Type | Notes |
| --- | --- | --- |
| `children` | `ReactNode` |  |
| `startActions?` | `SwipeAction[]` | Revealed by swiping toward the logical end (right in LTR). |
| `endActions?` | `SwipeAction[]` | Revealed by swiping toward the logical start (left in LTR). |
| `actionWidth?` | `number` |  |
| `fullSwipe?` | `boolean` | A long swipe runs the outermost action. |
| `disabled?` | `boolean` |  |
| `onOpenChange?` | `(side: "start" \| "end" \| null) => void` |  |
| `theme?` | `ThemeProp` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## SwipeableTabItem

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |
| `label` | `string` |  |
| `icon?` | `ReactNode` |  |
| `content` | `ReactNode` |  |

## SwipeableTabsProps

| Prop | Type | Notes |
| --- | --- | --- |
| `items` | `SwipeableTabItem[]` |  |
| `value?` | `string` |  |
| `defaultValue?` | `string` |  |
| `onValueChange?` | `(value: string) => void` |  |
| `height?` | `number` | Page height. Without it the pager fills the remaining flex space. |
| `indicatorColor?` | `string` |  |
| `theme?` | `ThemeProp` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## SwipeAction

| Prop | Type | Notes |
| --- | --- | --- |
| `key` | `string` |  |
| `label` | `string` |  |
| `icon?` | `ReactNode` |  |
| `colorScheme?` | `ToneColor` |  |
| `onPress` | `() => void` |  |

## SwitchProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value?` | `boolean` |  |
| `defaultValue?` | `boolean` |  |
| `onValueChange?` | `(value: boolean) => void` |  |
| `label?` | `string` |  |
| `description?` | `string` |  |
| `labelPosition?` | `"left" \| "right"` |  |
| `size?` | `ComponentSize` |  |
| `activeColor?` | `string` |  |
| `inactiveColor?` | `string` |  |
| `thumbColor?` | `string` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |

## TabItem

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `string` |  |
| `label` | `string` |  |
| `icon?` | `ReactNode` |  |
| `badge?` | `string \| number` |  |
| `disabled?` | `boolean` |  |
| `content?` | `ReactNode` | Rendered under the bar while this tab is active. |

## TabsProps

| Prop | Type | Notes |
| --- | --- | --- |
| `items` | `TabItem[]` |  |
| `value?` | `string` |  |
| `defaultValue?` | `string` |  |
| `onValueChange?` | `(value: string) => void` |  |
| `variant?` | `TabsVariant` |  |
| `scrollable?` | `boolean` |  |
| `fullWidth?` | `boolean` | Equal-width tabs. Defaults to true for segmented. Ignored when scrollable. |
| `indicatorColor?` | `string` | `color` is the active label color. |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## TextareaProps

| Prop | Type | Notes |
| --- | --- | --- |
| `autoHeight?` | `boolean` | Grow with content, between `rows` and `maxRows`. |
| `rows?` | `number` | Sets the number of rows for a `TextInput`. Use it with multiline set to `true` to be able to fill the lines. |
| `maxRows?` | `number` |  |
| `showCount?` | `boolean` | Character counter; shows "n / maxLength" when maxLength is set. |
| `style?` | `StyleProp<ViewStyle>` | Outer wrapper (label + field + helper). |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |
| `disabled?` | `boolean` |  |
| `label?` | `string` |  |
| `helperText?` | `string` |  |
| `errorText?` | `string` |  |
| `leftIcon?` | `ReactNode` |  |
| `rightIcon?` | `ReactNode` |  |
| `size?` | `InputSize` |  |
| `variant?` | `InputVariant` |  |
| `theme?` | `ThemeProp` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` | The bordered field. |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## TextProps

| Prop | Type | Notes |
| --- | --- | --- |
| `variant?` | `TextVariant` |  |
| `color?` | `keyof ThemeColors \| (string & {})` | A theme color name (e.g. "textMuted") or any color string. |
| `align?` | `TextStyle["textAlign"]` |  |
| `weight?` | `keyof Theme["typography"]["fontWeight"]` |  |
| `truncate?` | `boolean` | Single line with a trailing ellipsis. |
| `theme?` | `ThemeProp` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## TimelineItemProps

| Prop | Type | Notes |
| --- | --- | --- |
| `title` | `string` |  |
| `description?` | `string` |  |
| `time?` | `string` |  |
| `icon?` | `ReactNode` |  |
| `colorScheme?` | `ToneColor` |  |
| `pending?` | `boolean` | Hollow marker for upcoming milestones. |
| `children?` | `ReactNode` |  |

## TimelineProps

| Prop | Type | Notes |
| --- | --- | --- |
| `children` | `ReactNode` |  |
| `theme?` | `ThemeProp` |  |

## TimePickerProps

| Prop | Type | Notes |
| --- | --- | --- |
| `value?` | `TimeValue \| null` |  |
| `defaultValue?` | `TimeValue \| null` |  |
| `onValueChange?` | `(time: TimeValue) => void` |  |
| `use12Hour?` | `boolean` |  |
| `minuteStep?` | `number` |  |
| `label?` | `string` |  |
| `placeholder?` | `string` |  |
| `error?` | `boolean \| string` |  |
| `size?` | `ComponentSize` |  |
| `disabled?` | `boolean` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## TimeValue

| Prop | Type | Notes |
| --- | --- | --- |
| `hour` | `number` | 0–23, whatever the display format. |
| `minute` | `number` |  |

## ToastApi

| Prop | Type | Notes |
| --- | --- | --- |
| `show` | `(options: ToastOptions) => string` |  |
| `info` | `ShortToast` |  |
| `success` | `ShortToast` |  |
| `warning` | `ShortToast` |  |
| `error` | `ShortToast` |  |
| `dismiss` | `(id: string) => void` |  |
| `dismissAll` | `() => void` |  |

## ToastOptions

| Prop | Type | Notes |
| --- | --- | --- |
| `message` | `string` |  |
| `title?` | `string` |  |
| `variant?` | `ToastVariant` |  |
| `position?` | `ToastPosition` |  |
| `duration?` | `number` | Milliseconds; 0 keeps the toast until dismissed. |
| `action?` | `{ label: string; onPress: () => void }` |  |

## ToastProps

| Prop | Type | Notes |
| --- | --- | --- |
| `visible?` | `boolean` | Set to false to animate out. |
| `onDismiss` | `() => void` | Called after the exit animation. |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `message` | `string` |  |
| `title?` | `string` |  |
| `variant?` | `ToastVariant` |  |
| `position?` | `ToastPosition` |  |
| `duration?` | `number` | Milliseconds; 0 keeps the toast until dismissed. |
| `action?` | `{ label: string; onPress: () => void }` |  |

## ToastProviderProps

| Prop | Type | Notes |
| --- | --- | --- |
| `children` | `ReactNode` |  |
| `position?` | `ToastPosition` |  |
| `maxVisible?` | `number` |  |
| `topOffset?` | `number` |  |
| `bottomOffset?` | `number` |  |
| `theme?` | `ThemeProp` |  |

## TooltipInfo

| Prop | Type | Notes |
| --- | --- | --- |
| `index` | `number` |  |
| `label` | `string` |  |
| `datum` | `ChartDatum` |  |
| `items` | `LegendItem[]` |  |

## TooltipProps

| Prop | Type | Notes |
| --- | --- | --- |
| `content` | `ReactNode` |  |
| `children` | `ReactNode` | The trigger. Pass non-pressable content; a nested Button would swallow the tap. |
| `placement?` | `"top" \| "bottom"` |  |
| `variant?` | `"inverted" \| "dark" \| "light"` | "inverted" contrasts with the current theme. |
| `visible?` | `boolean` |  |
| `defaultVisible?` | `boolean` |  |
| `onVisibleChange?` | `(visible: boolean) => void` |  |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## WheelOption

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `string` |  |
| `value` | `string` |  |

## WheelPickerGroupProps

| Prop | Type | Notes |
| --- | --- | --- |
| `children` | `ReactNode` |  |
| `itemHeight?` | `number` |  |
| `visibleCount?` | `number` |  |
| `theme?` | `ThemeProp` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |

## WheelPickerProps

| Prop | Type | Notes |
| --- | --- | --- |
| `options` | `WheelOption[]` |  |
| `value?` | `string` |  |
| `defaultValue?` | `string` |  |
| `onValueChange?` | `(value: string) => void` |  |
| `itemHeight?` | `number` |  |
| `visibleCount?` | `number` | Odd number of rows shown. |
| `theme?` | `ThemeProp` |  |
| `style?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |

## WidgetProps

| Prop | Type | Notes |
| --- | --- | --- |
| `title?` | `string` |  |
| `subtitle?` | `string` |  |
| `action?` | `ReactNode` | Trailing header node, e.g. a button or badge. |
| `header?` | `ReactNode` |  |
| `footer?` | `ReactNode` |  |
| `loading?` | `boolean` |  |
| `children?` | `ReactNode` |  |
| `theme?` | `ThemeProp` |  |
| `contentStyle?` | `StyleProp<ViewStyle>` |  |
| `textStyle?` | `StyleProp<TextStyle>` |  |
| `bg?` | `string` |  |
| `borderColor?` | `string` |  |
| `borderWidth?` | `number` |  |
| `radius?` | `number \| keyof ThemeRadius` |  |
| `elevation?` | `number` |  |
| `px?` | `number` |  |
| `py?` | `number` |  |
| `color?` | `string` |  |
| `fontSize?` | `number` |  |
| `fontWeight?` | `TextStyle["fontWeight"]` |  |
