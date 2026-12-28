# UI Design Standards

This document outlines the design standards and component usage guidelines for the application.

---

## Table of Contents

1. [Color System](#color-system)
2. [Typography](#typography)
3. [Components](#components)
4. [Layout & Grid](#layout--grid)
5. [Forms](#forms)
6. [Tailwind CSS Rules](#tailwind-css-rules)

---

## Color System

### Tailwind Config Colors

Always use colors from the Tailwind config that support dark mode via CSS variables:

```tsx
// ✅ CORRECT - Uses config colors with dark mode support
<div className="bg-primary-main text-primary-textSecondary" />
<div className="bg-primary-paper border-primary-divider" />
<div className="text-primary-error" />

// ❌ WRONG - Hardcoded colors without dark mode
<div className="bg-blue-500 text-gray-700" />
<div className="bg-white text-black" />
```

### Available Color Classes

| Class                                | Description            |
| ------------------------------------ | ---------------------- |
| `primary-main`                       | Primary brand color    |
| `primary-dark`                       | Darker primary variant |
| `primary-textSecondary`              | Secondary text color   |
| `primary-divider`                    | Border/divider color   |
| `primary-action`                     | Hover state color      |
| `primary-actionActive`               | Active state color     |
| `primary-paper`                      | Background paper color |
| `primary-error`                      | Error state color      |
| `primary-lightBorder`                | Light border color     |
| `primary-light1` to `primary-light5` | Light variants         |
| `primary-dark1` to `primary-dark5`   | Dark variants          |
| `secondary-main`                     | Secondary text main    |

### Dark Mode Rule

**CRITICAL:** If you must use a solid Tailwind color, always provide dark mode variant:

```tsx
// ✅ CORRECT - With dark mode variant
<div className="bg-white dark:bg-gray-900" />
<div className="text-gray-800 dark:text-gray-200" />
<div className="border-gray-200 dark:border-gray-700" />

// ❌ WRONG - No dark mode variant
<div className="bg-white" />
<div className="text-gray-800" />
```

---

## Typography

Use MUI Typography component with predefined variants:

```tsx
import { Typography } from '@mui/material'

// Headings
<Typography variant="h1">Heading 1</Typography>
<Typography variant="h2">Heading 2</Typography>
<Typography variant="h3">Heading 3</Typography>
<Typography variant="h4">Heading 4</Typography>
<Typography variant="h5">Heading 5</Typography>
<Typography variant="h6">Heading 6</Typography>

// Body Text
<Typography variant="body1">Primary body text</Typography>
<Typography variant="body2">Secondary body text</Typography>

// Other
<Typography variant="subtitle1">Subtitle 1</Typography>
<Typography variant="subtitle2">Subtitle 2</Typography>
<Typography variant="caption">Caption text</Typography>
<Typography variant="overline">OVERLINE TEXT</Typography>
<Typography variant="button">Button Text</Typography>

// With Colors
<Typography color="textSecondary">Secondary color</Typography>
<Typography color="error">Error color</Typography>
<Typography color="success">Success color</Typography>
<Typography color="warning">Warning color</Typography>
```

---

## Components

### Buttons

```tsx
import { Button } from '@mui/material'
import CustomIconButton from '@/@core/components/mui/IconButton'

// Variants
<Button variant="contained">Contained</Button>
<Button variant="outlined">Outlined</Button>
<Button variant="text">Text</Button>

// Sizes
<Button size="small">Small</Button>
<Button size="medium">Medium</Button>
<Button size="large">Large</Button>

// With Icons
<Button startIcon={<i className="tabler-plus" />}>Add Item</Button>
<Button endIcon={<i className="tabler-arrow-right" />}>Next</Button>

// Icon Buttons
<CustomIconButton variant="contained" size="small">
  <i className="tabler-edit" />
</CustomIconButton>
```

### Chips

```tsx
import CustomChip from '@/@core/components/mui/Chip'

// Filled (default)
<CustomChip label="Default" />
<CustomChip label="Primary" color="primary" />
<CustomChip label="Success" color="success" />
<CustomChip label="Error" color="error" />
<CustomChip label="Warning" color="warning" />

// Tonal
<CustomChip variant="tonal" label="Tonal" color="primary" />

// Outlined
<CustomChip variant="outlined" label="Outlined" color="primary" />

// Round
<CustomChip label="Round" round="true" color="info" />
```

### Avatar

```tsx
import CustomAvatar from '@/@core/components/mui/Avatar'

// With Image
<CustomAvatar alt="User" src="/images/avatars/1.png" />

// With Initials
<CustomAvatar color="primary" skin="filled">JD</CustomAvatar>
<CustomAvatar color="secondary" skin="light">AB</CustomAvatar>
<CustomAvatar color="success" skin="light-static">XY</CustomAvatar>

// Variants
<CustomAvatar variant="rounded" color="warning">RZ</CustomAvatar>
<CustomAvatar variant="square" color="error">SQ</CustomAvatar>
```

### Dialog

```tsx
import AppDialog from "@/components/UI/AppComponent/AppDialog";
import AppDialogFooter from "@/components/UI/AppComponent/AppDialogFooter";

<AppDialog
  open={dialogOpen}
  onClose={() => setDialogOpen(false)}
  maxWidth="sm"
  title="Dialog Title"
>
  <Typography>Dialog content goes here.</Typography>
  <AppDialogFooter>
    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
    <Button variant="contained" onClick={() => setDialogOpen(false)}>
      OK
    </Button>
  </AppDialogFooter>
</AppDialog>;
```

### Drawer

```tsx
import AppDrawer from "@/components/UI/AppComponent/AppDrawer";
import AppDrawerFooter from "@/components/UI/AppComponent/AppDrawerFooter";

<AppDrawer
  open={drawerOpen}
  onClose={() => setDrawerOpen(false)}
  title="Drawer Title"
>
  <div>
    <Typography>Drawer content goes here.</Typography>
  </div>
  <AppDrawerFooter>
    <div className="flex gap-2 justify-end">
      <Button variant="outlined" onClick={() => setDrawerOpen(false)}>
        Cancel
      </Button>
      <Button variant="contained" onClick={() => setDrawerOpen(false)}>
        Save
      </Button>
    </div>
  </AppDrawerFooter>
</AppDrawer>;
```

### Popper

```tsx
import AppPopper from '@/components/UI/AppComponent/AppPopper'

const buttonRef = useRef<HTMLButtonElement>(null)
const [open, setOpen] = useState(false)

<Button ref={buttonRef} onClick={() => setOpen(!open)}>
  Toggle Popper
</Button>
<AppPopper
  open={open}
  anchorEl={buttonRef.current}
  onClose={() => setOpen(false)}
>
  <div className="p-4">
    <Typography>Popper content</Typography>
  </div>
</AppPopper>
```

### Switch

```tsx
import AppSwitch from "@/components/UI/AppComponent/AppSwitch";

<AppSwitch
  checked={switchChecked}
  onChange={(e) => setSwitchChecked(e.target.checked)}
/>;
```

### Checkbox

```tsx
import AppCheckBox from "@/components/UI/AppComponent/AppCheckBox";
import { FormControlLabel } from "@mui/material";

<FormControlLabel
  control={
    <AppCheckBox
      checked={checked}
      onChange={(e, checked) => setChecked(checked)}
    />
  }
  label="Accept terms"
/>;
```

### Option Menu

```tsx
import OptionMenu from "@/@core/components/option-menu";

<OptionMenu
  options={[
    {
      text: "Edit",
      icon: "tabler-edit",
      menuItemProps: { onClick: () => handleEdit() },
    },
    {
      text: "Delete",
      icon: "tabler-trash",
      menuItemProps: { onClick: () => handleDelete() },
    },
  ]}
/>;
```

---

## Layout & Grid

Use MUI Grid2 for responsive layouts:

```tsx
import Grid from "@mui/material/Grid2";

<Grid container spacing={2}>
  <Grid size={{ xs: 12, md: 6, lg: 4 }}>
    <Card>Item 1</Card>
  </Grid>
  <Grid size={{ xs: 12, md: 6, lg: 4 }}>
    <Card>Item 2</Card>
  </Grid>
  <Grid size={{ xs: 12, md: 6, lg: 4 }}>
    <Card>Item 3</Card>
  </Grid>
</Grid>;
```

### Card

```tsx
import { Card, CardContent } from "@mui/material";

<Card>
  <CardContent>
    <Typography variant="h6">Card Title</Typography>
    <Typography>Card content goes here.</Typography>
  </CardContent>
</Card>;
```

---

## Forms

### Text Field

```tsx
import CustomTextField from '@/@core/components/mui/TextField'
import { FormLabel } from '@mui/material'

<FormLabel className="mb-1">Email</FormLabel>
<CustomTextField
  placeholder="Enter email..."
  value={value}
  onChange={(e) => setValue(e.target.value)}
  fullWidth
  type="email"
/>
```

### Select

```tsx
import { Select, MenuItem } from "@mui/material";

<Select
  value={selectValue}
  onChange={(e) => setSelectValue(e.target.value)}
  displayEmpty
  fullWidth
>
  <MenuItem value="" disabled>
    Select an option
  </MenuItem>
  <MenuItem value="option1">Option 1</MenuItem>
  <MenuItem value="option2">Option 2</MenuItem>
</Select>;
```

### Autocomplete

```tsx
import CustomAutocomplete from "@/@core/components/mui/Autocomplete";
import CustomTextField from "@/@core/components/mui/TextField";

<CustomAutocomplete
  options={["Option 1", "Option 2", "Option 3"]}
  value={value}
  onChange={(event, newValue) => setValue(newValue || "")}
  renderInput={(params) => (
    <CustomTextField
      {...params}
      label="Choose an option"
      placeholder="Type to search..."
    />
  )}
/>;
```

### Radio Group

```tsx
import { FormLabel, RadioGroup, FormControlLabel, Radio } from '@mui/material'

<FormLabel>Choose an option</FormLabel>
<RadioGroup
  value={radioValue}
  onChange={(e) => setRadioValue(e.target.value)}
  row
  className="gap-2.5"
>
  <FormControlLabel value="option1" control={<Radio />} label="Option 1" />
  <FormControlLabel value="option2" control={<Radio />} label="Option 2" />
</RadioGroup>
```

### Required Label

```tsx
import RequiredLabel from "@/components/common/RequiredLabel";

<RequiredLabel label="Field Name" required />;
```

### Date Picker

```tsx
import AppDatePicker from '@/components/common/AppDatePicker'
import { FormLabel } from '@mui/material'

// Single Date Picker
<FormLabel className="mb-1">Select Date</FormLabel>
<AppDatePicker
  placeholder="Select a date"
  value={singleDate}
  onChange={(date) => setSingleDate(date)}
  showMonthDropdown
  showYearDropdown
  dateFormat="MM/dd/yyyy"
/>

// Date Range Picker
<FormLabel className="mb-1">Select Date Range</FormLabel>
<AppDatePicker
  placeholder="Select date range"
  value={dateRange}
  onChange={(dates) => setDateRange(dates)}
  selectsRange
  showMonthDropdown
  showYearDropdown
  dateFormat="MM/dd/yyyy"
/>

// With Min/Max Dates
<AppDatePicker
  placeholder="Select a date"
  value={date}
  onChange={(date) => setDate(date)}
  showMonthDropdown
  showYearDropdown
  dateFormat="MM/dd/yyyy"
  minDate={new Date()}
  maxDate={new Date(new Date().setMonth(new Date().getMonth() + 3))}
/>

// With Error State
<AppDatePicker
  placeholder="Select a date"
  value={date}
  onChange={(date) => setDate(date)}
  error={true}
  helperText="This field is required"
/>
```

### Time Picker

```tsx
import AppTimePicker from '@/components/common/AppTimePicker'
import { FormLabel } from '@mui/material'

<FormLabel className="mb-1">Select Time</FormLabel>
<AppTimePicker
  placeholder="Select time"
  value={timeValue}
  onChange={(time) => setTimeValue(time)}
/>

// With Error State
<AppTimePicker
  placeholder="Select time"
  value={timeValue}
  onChange={(time) => setTimeValue(time)}
  error={true}
  helperText="This field is required"
/>

// Disabled State
<AppTimePicker
  placeholder="Select time"
  value={timeValue}
  onChange={(time) => setTimeValue(time)}
  disabled={true}
/>
```

---

## Tailwind CSS Rules

### ✅ DO

1. Use Tailwind config colors that reference CSS variables
2. Always provide dark mode variants for solid colors
3. Use spacing utilities (`gap-2`, `space-y-4`, `p-4`)
4. Use flex/grid utilities for layout
5. Use responsive prefixes (`sm:`, `md:`, `lg:`)

### ❌ DON'T

1. Use hardcoded colors without dark mode support
2. Use inline styles for colors
3. Mix Tailwind colors with MUI theme colors inconsistently
4. Use arbitrary values when config values exist

### Examples

```tsx
// ✅ CORRECT
<div className="flex gap-4 items-center" />
<div className="space-y-4" />
<div className="p-4 bg-primary-paper" />
<div className="text-primary-textSecondary" />
<div className="border border-primary-divider rounded-lg" />
<div className="bg-gray-100 dark:bg-gray-800" />

// ❌ WRONG
<div className="bg-blue-500" /> // No dark mode
<div className="text-gray-700" /> // No dark mode
<div style={{ backgroundColor: '#fff' }} /> // Inline style
```

---

## DataTable

```tsx
import DataTable from '@/components/table/Datatable'
import { ColumnDef } from '@tanstack/react-table'

const columns: ColumnDef<DataType>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'email', header: 'Email' },
]

<DataTable columns={columns} data={data} />
```

---

## Icons

Use Tabler icons with the `tabler-` prefix:

```tsx
<i className="tabler-edit" />
<i className="tabler-trash" />
<i className="tabler-plus" />
<i className="tabler-eye" />
<i className="tabler-arrow-right" />
<i className="tabler-search" />
```
