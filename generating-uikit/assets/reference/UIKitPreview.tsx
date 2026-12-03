import { createContext, useContext, useState, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import { Button } from '@base-ui/react/button';
import { Tooltip } from '@base-ui/react/tooltip';
import { Checkbox } from '@base-ui/react/checkbox';
import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { Dialog } from '@base-ui/react/dialog';
import { Input } from '@base-ui/react/input';
import { Select } from '@base-ui/react/select';
import { Switch } from '@base-ui/react/switch';
import { PlusIcon, ArrowRightIcon, CheckIcon, ChevronDownIcon, MagnifyingGlassIcon, MinusIcon, XMarkIcon } from '@heroicons/react/16/solid';

const directions = [
  { id: 'sharp', name: 'Sharp', description: 'Crisp edges and a clear, structured feel.' },
  { id: 'rounded', name: 'Rounded', description: 'Softer corners and a more approachable feel.' },
  { id: 'compact', name: 'Compact', description: 'Smaller controls for more information-dense interfaces.' },
];
const PreviewVariationContext = createContext('sharp');

const options = [{ label: 'Anyone with the link', value: 'anyone' }, { label: 'Only people invited', value: 'invited' }, { label: 'Only me', value: 'private' }, { label: 'Organization members', value: 'organization', disabled: true }];

type PropRow = [name: string, type: string, description: string];
const propTables: Record<string, PropRow[]> = {
  Button: [['variant', '"primary" | "secondary" | "ghost" | "destructive"', 'Sets the visual style of the button.'], ['size', '"sm" | "md" | "lg"', 'Sets the size of the styled button.'], ['startIcon', 'ReactNode', 'Displays an icon before the text.'], ['endIcon', 'ReactNode', 'Displays an icon after the text.'], ['iconOnly', 'boolean', 'Creates a square icon-only button; provide an accessible label.'], ['disabled', 'boolean', 'Prevents interaction with the button.'], ['type', '"button" | "submit" | "reset"', 'Defines the button’s behavior in a form.']],
  'Text input': [['size', '"sm" | "lg"', 'Sets the height of the styled input.'], ['startIcon', 'ReactNode', 'Displays an icon before the input text.'], ['endIcon', 'ReactNode', 'Displays an icon after the input text.'], ['aria-label', 'string', 'Provides an accessible name when there is no visible label.'], ['aria-invalid', 'boolean', 'Marks the input as invalid.'], ['aria-describedby', 'string', 'Connects the input to descriptive text or an error message.'], ['value', 'string | number', 'The current value when controlled.'], ['defaultValue', 'string | number', 'The initial value when uncontrolled.'], ['onValueChange', 'function', 'Called when the input value changes.'], ['placeholder', 'string', 'Hint shown when the input is empty.'], ['disabled', 'boolean', 'Prevents interaction with the input.'], ['required', 'boolean', 'Marks the input as required in a form.']],
  Checkbox: [['checked', 'boolean', 'The checked state when controlled.'], ['defaultChecked', 'boolean', 'The initial checked state when uncontrolled.'], ['onCheckedChange', 'function', 'Called when the checked state changes.'], ['indeterminate', 'boolean', 'Displays an indeterminate state.'], ['disabled', 'boolean', 'Prevents interaction with the checkbox.'], ['name', 'string', 'Identifies the field in form submissions.'], ['value', 'string', 'The value submitted when the checkbox is checked.'], ['required', 'boolean', 'Marks the checkbox as required in a form.']],
  Radio: [],
  Switch: [['checked', 'boolean', 'The active state when controlled.'], ['defaultChecked', 'boolean', 'The initial active state when uncontrolled.'], ['onCheckedChange', 'function', 'Called when the active state changes.'], ['disabled', 'boolean', 'Prevents interaction with the switch.'], ['name', 'string', 'Identifies the field in form submissions.'], ['value', 'string', 'The value submitted when the switch is on.']],
  Select: [['size', '"sm" | "lg"', 'Sets the height of the styled select.'], ['label', 'string', 'Displays a visible label.'], ['error', 'string', 'Displays an error message and marks the select invalid.'], ['aria-label', 'string', 'Provides an accessible name when there is no visible label.'], ['aria-invalid', 'boolean', 'Marks the select as invalid.'], ['aria-describedby', 'string', 'Connects the select to an error message or description.'], ['value', 'value | null', 'The selected value when controlled.'], ['defaultValue', 'value | null', 'The initial selection when uncontrolled.'], ['onValueChange', 'function', 'Called when the selection changes.'], ['items', '{ label, value, disabled? }[]', 'Defines the available options, including optional disabled items.'], ['placeholder', 'string', 'Text shown before an option is selected.'], ['disabled', 'boolean', 'Prevents interaction with the select.'], ['required', 'boolean', 'Requires a selection before form submission.'], ['name', 'string', 'Identifies the field in form submissions.']],
  Chip: [['size', '"sm" | "lg"', 'Sets the height of the chip.'], ['variant', '"outlined" | "dashed" | "neutral" | "info" | "success" | "warning" | "destructive"', 'Sets the visual appearance of the chip.'], ['label', 'string', 'Text displayed in the chip and used as its accessible name.'], ['startIcon', 'ReactNode', 'Displays an icon before the label.'], ['endIcon', 'ReactNode', 'Displays an icon after the label.'], ['iconOnly', 'boolean', 'Displays only an icon; uses the label as its accessible name and cannot be removed.'], ['onRemove', 'function', 'Enables removal for chips with a visible label.'], ['disabled', 'boolean', 'Disables removal when available and applies disabled styling.']],
  Tooltip: [['content', 'string', 'Text displayed in the tooltip.'], ['trigger', 'ReactElement', 'The focusable element that reveals the tooltip.'], ['side', '"top" | "right" | "bottom" | "left"', 'Preferred placement relative to the trigger.']],
  Dialog: [['title', 'string', 'Sets the dialog heading.'], ['description', 'string', 'Optionally describes the dialog.'], ['trigger', 'ReactElement', 'Button element used to open the dialog.'], ['children', 'ReactNode', 'Content displayed in the dialog.'], ['actions', 'ReactNode', 'Optional controls shown below the content.'], ['open', 'boolean', 'The open state when controlled.'], ['defaultOpen', 'boolean', 'The initial open state when uncontrolled.'], ['onOpenChange', 'function', 'Called when the dialog opens or closes.'], ['modal', 'boolean | "trap-focus"', 'Controls modal behavior and focus management.']],
};

function PropsTable({ component }: { component: keyof typeof propTables }) {
  const radioProps = [
    ['RadioGroup', 'value', 'value', 'The selected value when controlled.'],
    ['RadioGroup', 'defaultValue', 'value', 'The initially selected value when uncontrolled.'],
    ['RadioGroup', 'onValueChange', 'function', 'Called when the selected value changes.'],
    ['RadioGroup', 'disabled', 'boolean', 'Disables the entire group.'],
    ['RadioGroup', 'name', 'string', 'Identifies the group in form submissions.'],
    ['RadioGroup', 'required', 'boolean', 'Requires an option before submission.'],
    ['Radio.Root', 'value', 'value', 'Identifies an individual option.'],
    ['Radio.Root', 'disabled', 'boolean', 'Disables an individual option.'],
  ];
  if (component === 'Radio') return <div className="props-table-wrap"><table className="props-table"><caption>Common props · RadioGroup and Radio.Root</caption><thead><tr><th scope="col">Component</th><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Description</th></tr></thead><tbody>{radioProps.map(([part, name, type, description]) => <tr key={`${part}-${name}`}><td><code>{part}</code></td><th scope="row"><code>{name}</code></th><td className="prop-type"><code>{type}</code></td><td>{description}</td></tr>)}</tbody></table></div>;
  return <div className="props-table-wrap"><table className="props-table"><caption>Common props{component === 'Checkbox' || component === 'Switch' ? ` · ${component}.Root` : ''}</caption><thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Description</th></tr></thead><tbody>{propTables[component].map(([name, type, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td className="prop-type"><code>{type}</code></td><td>{description}</td></tr>)}</tbody></table></div>;
}

type StyledButtonProps = ComponentProps<typeof Button> & {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  iconOnly?: boolean;
};
function StyledButton({ size = 'md', variant = 'primary', startIcon, endIcon, iconOnly = false, children, className, ...props }: StyledButtonProps) {
  const baseClass = `ui-button button-${size} ${variant}${iconOnly ? ' button-icon-only' : ''}`;
  const classes = typeof className === 'function' ? (state: Button.State) => `${baseClass} ${className(state) ?? ''}` : `${baseClass} ${className ?? ''}`;
  return <Button {...props} className={classes}>{startIcon && <span className="button-icon" aria-hidden="true">{startIcon}</span>}{children}{endIcon && <span className="button-icon" aria-hidden="true">{endIcon}</span>}</Button>;
}

type StyledInputProps = Omit<ComponentProps<typeof Input>, 'size'> & { size?: 'sm' | 'lg'; startIcon?: ReactNode; endIcon?: ReactNode };
function StyledInput({ size = 'sm', startIcon, endIcon, className = '', ...props }: StyledInputProps) {
  const baseClass = `ui-input input-${size}${startIcon ? ' has-start-icon' : ''}${endIcon ? ' has-end-icon' : ''}`;
  const classes = typeof className === 'function' ? (state: Input.State) => `${baseClass} ${className(state) ?? ''}` : `${baseClass} ${className}`;
  return <span className="input-control">{startIcon && <span className="input-icon input-icon-start" aria-hidden="true">{startIcon}</span>}<Input {...props} className={classes} />{endIcon && <span className="input-icon input-icon-end" aria-hidden="true">{endIcon}</span>}</span>;
}

type SelectOption = { label: string; value: string; disabled?: boolean };
type StyledSelectProps = Omit<Select.Root.Props<string>, 'children' | 'items' | 'multiple' | 'id'> & {
  id: string;
  size: 'sm' | 'lg';
  items: SelectOption[];
  label?: string;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
  placeholder?: string;
  error?: string;
};
function StyledSelect({ id, size, items, label, placeholder = 'Select access', error, 'aria-label': accessibleLabel, 'aria-invalid': invalid, 'aria-describedby': describedBy, ...rootProps }: StyledSelectProps) {
  const variation = useContext(PreviewVariationContext);
  const labelId = `${id}-label`;
  const errorId = `${id}-error`;
  const descriptions = [describedBy, error ? errorId : undefined].filter(Boolean).join(' ') || undefined;
  return <div>{label && <span className="field-label" id={labelId}>{label}</span>}<Select.Root {...rootProps} items={items}><Select.Trigger id={id} className={`ui-select select-${size}`} aria-labelledby={label ? labelId : undefined} aria-label={label ? undefined : accessibleLabel} aria-invalid={invalid || !!error || undefined} aria-describedby={descriptions}><Select.Value placeholder={placeholder} /><Select.Icon className="select-icon"><ChevronDownIcon aria-hidden="true" /></Select.Icon></Select.Trigger><Select.Portal><Select.Positioner className="select-positioner" sideOffset={0}><Select.Popup className={`select-popup ${variation} select-popup-${size}`}><Select.List>{!rootProps.required && <Select.Item className="select-item" value={null}><Select.ItemText>{placeholder}</Select.ItemText><Select.ItemIndicator className="item-indicator"><CheckIcon aria-hidden="true" /></Select.ItemIndicator></Select.Item>}{items.map(option => <Select.Item className="select-item" key={option.value} value={option.value} disabled={option.disabled}><Select.ItemText>{option.label}</Select.ItemText><Select.ItemIndicator className="item-indicator"><CheckIcon aria-hidden="true" /></Select.ItemIndicator></Select.Item>)}</Select.List></Select.Popup></Select.Positioner></Select.Portal></Select.Root>{error && <p className="input-error" id={errorId}>{error}</p>}</div>;
}

type StyledDialogProps = Omit<ComponentProps<typeof Dialog.Root>, 'children'> & {
  title: string;
  description?: string;
  trigger: ReactElement;
  children: ReactNode;
  actions?: ReactNode;
};
function StyledDialog({ title, description, trigger, children, actions, ...rootProps }: StyledDialogProps) {
  const variation = useContext(PreviewVariationContext);
  return <Dialog.Root {...rootProps}><Dialog.Trigger render={trigger} /><Dialog.Portal><Dialog.Backdrop className="dialog-backdrop" /><Dialog.Popup className={`dialog-popup ${variation}`}><div className="dialog-header"><Dialog.Title className="dialog-title">{title}</Dialog.Title>{description && <Dialog.Description className="dialog-description">{description}</Dialog.Description>}</div><div className="dialog-content">{children}</div>{actions && <div className="dialog-actions">{actions}</div>}</Dialog.Popup></Dialog.Portal></Dialog.Root>;
}

function DialogExample({ variation }: { variation: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState(false);
  const [submitted, setSubmitted] = useState('');
  const inputId = `${variation}-dialog-input`;
  const formId = `${variation}-dialog-form`;
  const close = (nextOpen: boolean) => { setOpen(nextOpen); if (!nextOpen) { setName(''); setError(false); } };
  return <><StyledDialog open={open} onOpenChange={close} title="Create a project" description="Give your project a name to get started. You can change it later." trigger={<StyledButton variant="secondary" className="dialog-trigger">Open dialog</StyledButton>} actions={<><Dialog.Close render={<StyledButton size={variation === 'compact' ? 'lg' : 'md'} variant="secondary" />}>Cancel</Dialog.Close><StyledButton size={variation === 'compact' ? 'lg' : 'md'} variant="primary" type="submit" form={formId}>Create project</StyledButton></>}><form id={formId} noValidate onSubmit={event => { event.preventDefault(); const trimmed = name.trim(); if (!trimmed) { setError(true); return; } setSubmitted(trimmed); close(false); }}><label className="field-label" htmlFor={inputId}>Project name</label><StyledInput size="lg" id={inputId} value={name} onValueChange={value => { setName(value); if (error) setError(false); }} placeholder="Untitled project" required aria-invalid={error || undefined} aria-describedby={error ? `${inputId}-error` : undefined} />{error && <p className="input-error" id={`${inputId}-error`}>Enter a project name.</p>}</form></StyledDialog><span className="sr-only" role="status">{submitted ? `Example submitted: ${submitted}` : ''}</span></>;
}

type ChipProps = { label: string; size?: 'sm' | 'lg'; variant?: 'outlined' | 'dashed' | 'neutral' | 'info' | 'success' | 'warning' | 'destructive'; startIcon?: ReactNode; endIcon?: ReactNode; disabled?: boolean } & ({ iconOnly: true; onRemove?: never } | { iconOnly?: false; onRemove?: () => void });
function Chip({ label, size = 'lg', variant = 'neutral', startIcon, endIcon, iconOnly = false, onRemove, disabled = false }: ChipProps) {
  const classes = `ui-chip chip-${size} chip-${variant}${disabled ? ' chip-disabled' : ''}${iconOnly ? ' chip-icon-only' : ''}`;
  const remove = iconOnly ? undefined : onRemove;
  const content = <>{startIcon && <span className="chip-icon" aria-hidden="true">{startIcon}</span>}{!iconOnly && label}{endIcon && <span className="chip-icon" aria-hidden="true">{endIcon}</span>}{remove && <XMarkIcon className="chip-remove-icon" aria-hidden="true" />}</>;
  if (remove) return <button className={classes} type="button" disabled={disabled} onClick={remove} aria-label={`Remove ${label}`}>{content}</button>;
  return <span className={classes} role={iconOnly ? 'img' : undefined} aria-label={iconOnly ? label : undefined}>{content}</span>;
}
function ChipsExample({ size }: { size: 'sm' | 'lg' }) {
  const [visible, setVisible] = useState(true);
  return <div className="chip-examples"><Chip size={size} label="Outlined" variant="outlined" /><Chip size={size} label="Dashed" variant="dashed" /><Chip size={size} label="Neutral" /><Chip size={size} label="Info" variant="info" /><Chip size={size} label="Success" variant="success" /><Chip size={size} label="Warning" variant="warning" /><Chip size={size} label="Destructive" variant="destructive" /><Chip size={size} label="Add" startIcon={<PlusIcon />} /><Chip size={size} label="Add" iconOnly startIcon={<PlusIcon />} />{visible ? <Chip size={size} label="Removable" onRemove={() => setVisible(false)} /> : <button className="chip-reset" type="button" onClick={() => setVisible(true)}>Restore chip</button>}<Chip size={size} label="Disabled" onRemove={() => {}} disabled /></div>;
}

type StyledTooltipProps = { content: string; trigger: ReactElement; side?: 'top' | 'right' | 'bottom' | 'left' };
function StyledTooltip({ content, trigger, side = 'top' }: StyledTooltipProps) {
  const variation = useContext(PreviewVariationContext);
  return <Tooltip.Root><Tooltip.Trigger render={trigger} /><Tooltip.Portal><Tooltip.Positioner side={side} sideOffset={6} className="tooltip-positioner"><Tooltip.Popup className={`tooltip-popup ${variation}`}>{content}</Tooltip.Popup></Tooltip.Positioner></Tooltip.Portal></Tooltip.Root>;
}

function IndeterminateCheckbox() {
  const [indeterminate, setIndeterminate] = useState(true);
  return <label className="control-label"><Checkbox.Root className="ui-checkbox" indeterminate={indeterminate} onCheckedChange={() => setIndeterminate(false)}><Checkbox.Indicator className="checkbox-indicator">{indeterminate ? <MinusIcon aria-hidden="true" /> : <CheckIcon aria-hidden="true" />}</Checkbox.Indicator></Checkbox.Root> Indeterminate</label>;
}

function Kit({ id }: typeof directions[number]) {
  return <div className={`kit ${id}`}>
    <div className="component-grid">
      <section className="sample"><h2>Button</h2><div className="sample-layout"><div className="sample-content button-sizes">{(['sm', 'md', 'lg'] as const).map(size => <div className="button-size-row" key={size}><div className="button-row"><StyledButton size={size} variant="primary">Primary</StyledButton><StyledButton size={size} variant="secondary">Secondary</StyledButton><StyledButton size={size} variant="ghost">Ghost</StyledButton><StyledButton size={size} variant="destructive">Destructive</StyledButton><StyledButton size={size} disabled>Disabled</StyledButton><StyledButton size={size} variant="secondary" startIcon={<PlusIcon />}>Add item</StyledButton><StyledButton size={size} variant="secondary" endIcon={<ArrowRightIcon />}>Continue</StyledButton><StyledButton size={size} variant="secondary" iconOnly aria-label="Add item" startIcon={<PlusIcon />} /></div></div>)}</div><PropsTable component="Button" /></div></section>
      <section className="sample"><h2>Input</h2><div className="sample-layout"><div className="sample-content input-sizes">{(['sm', 'lg'] as const).map(size => <div className="input-state-row" key={size}><div><label className="field-label" htmlFor={`${id}-input-plain-${size}`}>Project name</label><StyledInput size={size} id={`${id}-input-plain-${size}`} placeholder="Untitled project" /></div><div><label className="field-label" htmlFor={`${id}-input-${size}`}>Project name</label><StyledInput size={size} id={`${id}-input-${size}`} placeholder="Untitled project" startIcon={<MagnifyingGlassIcon />} /></div><div><StyledInput size={size} aria-label="Search projects" placeholder="Search projects" endIcon={<MagnifyingGlassIcon />} /></div><div><label className="field-label" htmlFor={`${id}-input-disabled-${size}`}>Project name</label><StyledInput size={size} id={`${id}-input-disabled-${size}`} placeholder="Untitled project" disabled /></div><div><label className="field-label" htmlFor={`${id}-input-error-${size}`}>Project name</label><StyledInput size={size} id={`${id}-input-error-${size}`} aria-invalid="true" aria-describedby={`${id}-input-error-message-${size}`} /><p className="input-error" id={`${id}-input-error-message-${size}`}>Enter a project name.</p></div></div>)}</div><PropsTable component="Text input" /></div></section>
      <section className="sample"><h2>Select</h2><div className="sample-layout"><div className="sample-content input-sizes">{(['sm', 'lg'] as const).map(size => <div className="input-state-row select-state-row" key={size}><StyledSelect id={`${id}-select-${size}`} size={size} label="Access" items={options} defaultValue="anyone" /><StyledSelect id={`${id}-select-placeholder-${size}`} size={size} label="Access" items={options} /><StyledSelect id={`${id}-select-unlabelled-${size}`} size={size} aria-label="Access" items={options} defaultValue="anyone" /><StyledSelect id={`${id}-select-disabled-${size}`} size={size} label="Access" items={options} defaultValue="anyone" disabled /><StyledSelect id={`${id}-select-error-${size}`} size={size} label="Access" items={options} name={`access-${size}`} required error="Select an access option." /></div>)}</div><PropsTable component="Select" /></div></section>
      <section className="sample"><h2>Chip</h2><div className="sample-layout"><div className="sample-content chip-sizes"><ChipsExample size="sm" /><ChipsExample size="lg" /></div><PropsTable component="Chip" /></div></section>
      <section className="sample"><h2>Checkbox</h2><div className="sample-layout"><div className="sample-content controls"><label className="control-label"><Checkbox.Root className="ui-checkbox"><Checkbox.Indicator className="checkbox-indicator"><CheckIcon aria-hidden="true" /></Checkbox.Indicator></Checkbox.Root> Unchecked</label><label className="control-label"><Checkbox.Root className="ui-checkbox" defaultChecked><Checkbox.Indicator className="checkbox-indicator"><CheckIcon aria-hidden="true" /></Checkbox.Indicator></Checkbox.Root> Checked</label><IndeterminateCheckbox /><label className="control-label"><Checkbox.Root className="ui-checkbox" disabled><Checkbox.Indicator className="checkbox-indicator"><CheckIcon aria-hidden="true" /></Checkbox.Indicator></Checkbox.Root> Disabled</label><label className="control-label"><Checkbox.Root className="ui-checkbox" defaultChecked disabled><Checkbox.Indicator className="checkbox-indicator"><CheckIcon aria-hidden="true" /></Checkbox.Indicator></Checkbox.Root> Disabled checked</label></div><PropsTable component="Checkbox" /></div></section>
      <section className="sample"><h2>Radio</h2><div className="sample-layout"><div className="sample-content controls"><RadioGroup className="controls" defaultValue="selected" aria-label="Radio examples"><label className="control-label"><Radio.Root className="ui-radio" value="unselected"><Radio.Indicator className="radio-indicator" /></Radio.Root> Unselected</label><label className="control-label"><Radio.Root className="ui-radio" value="selected"><Radio.Indicator className="radio-indicator" /></Radio.Root> Selected</label><label className="control-label"><Radio.Root className="ui-radio" value="disabled" disabled><Radio.Indicator className="radio-indicator" /></Radio.Root> Disabled</label></RadioGroup><RadioGroup defaultValue="disabled-selected" aria-label="Disabled selected radio example" disabled><label className="control-label"><Radio.Root className="ui-radio" value="disabled-selected"><Radio.Indicator className="radio-indicator" /></Radio.Root> Disabled selected</label></RadioGroup></div><PropsTable component="Radio" /></div></section>
      <section className="sample"><h2>Switch</h2><div className="sample-layout"><div className="sample-content controls"><label className="control-label"><Switch.Root className="ui-switch" defaultChecked><Switch.Thumb className="switch-thumb" /></Switch.Root> Notifications</label><label className="control-label"><Switch.Root className="ui-switch"><Switch.Thumb className="switch-thumb" /></Switch.Root> Do not disturb</label><label className="control-label"><Switch.Root className="ui-switch" disabled><Switch.Thumb className="switch-thumb" /></Switch.Root> Disabled off</label><label className="control-label"><Switch.Root className="ui-switch" defaultChecked disabled><Switch.Thumb className="switch-thumb" /></Switch.Root> Disabled on</label></div><PropsTable component="Switch" /></div></section>
      <section className="sample"><h2>Tooltip</h2><div className="sample-layout"><div className="sample-content"><StyledTooltip content="Additional information" trigger={<StyledButton variant="secondary" size="sm" className="dialog-trigger">Hover or focus</StyledButton>} /></div><PropsTable component="Tooltip" /></div></section>
      <section className="sample"><h2>Dialog</h2><div className="sample-layout"><div className="sample-content"><DialogExample variation={id} /></div><PropsTable component="Dialog" /></div></section>
    </div>
  </div>;
}

export default function UIKitPreview() {
  const [variation, setVariation] = useState('sharp');
  const selected = directions.find(direction => direction.id === variation)!;
  return <PreviewVariationContext.Provider value={selected.id}><Tooltip.Provider><main className="preview"><header className={`preview-header ${selected.id}`}><h1>UI kit</h1><div className="preset-select"><StyledSelect id="preset-selector" size="sm" aria-label="UI kit variation" items={directions.map(direction => ({ label: direction.name, value: direction.id }))} value={variation} onValueChange={value => { if (value) setVariation(value); }} required /></div></header><Kit {...selected} /></main></Tooltip.Provider></PreviewVariationContext.Provider>;
}
