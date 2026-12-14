import {createSystem, defaultConfig, defineConfig} from '@chakra-ui/react';
import {colors, fontFamily, fontSizes, fontWeights, radii} from './tokens';

type TokenTree<T> = {
  [K in keyof T]: T[K] extends string | number ? {value: T[K]} : TokenTree<T[K]>;
};

// Chakra takes every token as {value}; tokens.ts stays framework-free. The return type is
// explicit because the function calls itself.
const toTokenTree = <T extends object>(values: T): TokenTree<T> => {
  const tree = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      typeof value === 'object' ? toTokenTree(value) : {value},
    ])
  );

  return tree as TokenTree<T>;
};

const config = defineConfig({
  theme: {
    tokens: {
      colors: toTokenTree(colors),
      fonts: {
        body: {value: fontFamily},
        heading: {value: fontFamily},
        // The prototype's, for todo keys.
        mono: {value: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'},
      },
      fontSizes: toTokenTree(fontSizes),
      fontWeights: toTokenTree(fontWeights),
      radii: toTokenTree(radii),
    },
    recipes: {
      // The prototype's pill buttons, as its hand-off note asks; solid is its primary button.
      button: {
        base: {borderRadius: 'button'},
        variants: {
          variant: {
            solid: {bg: 'fill.brand', color: 'text.white', _hover: {bg: 'fill.brandHover'}},
          },
        },
      },
      // The prototype's inputs: a gray border on white, brand when focused, danger when invalid.
      input: {
        base: {
          borderRadius: '4px',
          '--focus-color': 'colors.border.brand',
          '--error-color': 'colors.border.danger',
        },
        variants: {variant: {outline: {bg: 'fill.white', borderColor: 'border.gray'}}},
      },
    },
  },
  globalCss: {
    'html, body, #root': {height: '100%'},
    body: {bg: 'fill.gray', color: 'text.primary'},
  },
});

export const system = createSystem(defaultConfig, config);
