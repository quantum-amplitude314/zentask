import {Box} from '@chakra-ui/react';

/**
 * An icon from `src/assets/icons` in the current text color. The file serves as a CSS mask, since
 * an `<img>` cannot take the color of the text around it.
 */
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
