import {Center, Spinner} from '@chakra-ui/react';
import {useEffect, useState} from 'react';

export function DelayedSpinner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 300);

    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <Center py="12">
      <Spinner color="fill.brand" />
    </Center>
  );
}
