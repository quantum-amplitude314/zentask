import {Box} from '@chakra-ui/react';

export function AssetIcon({src}: {src: string}) {
  return (
    <Box
      as="span"
      aria-hidden
      display="inline-block"
      flexShrink="0"
      boxSize="4"
      bg="currentColor"
      maskImage={`url("${src}")`}
      maskSize="contain"
      maskRepeat="no-repeat"
      maskPosition="center"
    />
  );
}
