import {Field} from '@chakra-ui/react';
import type {ReactNode} from 'react';

type FormFieldProps = {label: string; required?: boolean; error?: string; children: ReactNode};

/** A label, the input passed as children, and the error under it. */
export function FormField({label, required = false, error, children}: FormFieldProps) {
  return (
    <Field.Root required={required} invalid={Boolean(error)} gap="1" mb="4">
      <Field.Label fontSize="12px" fontWeight="text.base">
        <Field.RequiredIndicator color="text.danger" />
        {label}
      </Field.Label>
      {children}
      <Field.ErrorText color="text.danger" fontSize="12px">
        {error}
      </Field.ErrorText>
    </Field.Root>
  );
}
