import { DateTimePicker } from '@mantine/dates';
import { UseFormReturnType } from '@mantine/form';
import { JobFormValuesType } from '../../interfaces';

const DateFields = ({ form }: { form: UseFormReturnType<JobFormValuesType> }) => {
  const handleDateUpdate = (value: string | null) => {
    const triggerKwargs = form.getValues().triggerKwargs;
    triggerKwargs.run_date = value;
    form.setFieldValue('triggerKwargs', triggerKwargs);
    form.setDirty({ triggerKwargs: true });
  };

  return (
    <DateTimePicker
      label="Run Date"
      placeholder="Choose Run Date"
      data-testid="run-date-input"
      timePickerProps={{
        withDropdown: true,
        popoverProps: { withinPortal: false },
        format: '12h',
      }}
      onChange={(value: string | null) => handleDateUpdate(value)}
      value={form.values.triggerKwargs.run_date}
    />
  );
};

export default DateFields;
