import {Checkbox} from '@chakra-ui/react';

type RoundCheckboxProps = {checked: boolean; label: string; onToggle: () => void};

/** The prototype's round checkbox. The label is for screen readers; the row shows the title. */
export function RoundCheckbox({checked, label, onToggle}: RoundCheckboxProps) {
  return (
    <Checkbox.Root checked={checked} onCheckedChange={onToggle} mt="0.5">
      <Checkbox.HiddenInput aria-label={label} />
      <Checkbox.Control
        boxSize="5"
        borderRadius="full"
        borderWidth="1.5px"
        borderColor="border.gray"
        bg="fill.white"
        _checked={{bg: 'fill.brand', borderColor: 'fill.brand', color: 'text.white'}}
      >
        <Checkbox.Indicator />
      </Checkbox.Control>
    </Checkbox.Root>
  );
}
