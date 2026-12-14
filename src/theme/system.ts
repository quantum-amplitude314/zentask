import {createSystem, defaultConfig, defineConfig} from '@chakra-ui/react';
import {colors, fontFamily, fontSizes, fontWeights, radii} from './tokens';

type TokenTree<T> = {
  [K in keyof T]: T[K] extends string | number ? {value: T[K]} : TokenTree<T[K]>;
};

const toTokenTree = <T extends object>(values: T): TokenTree<T> => {
  const tree = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      typeof value === 'object' ? toTokenTree(value) : {value},
    ])
  );

  return tree as TokenTree<T>;
};

const fieldRecipe = {
  base: {
    borderRadius: '4px',
    '--focus-color': 'colors.border.brand',
    '--error-color': 'colors.border.danger',
  },
  variants: {variant: {outline: {bg: 'fill.white', borderColor: 'border.gray'}}},
};

const config = defineConfig({
  theme: {
    tokens: {
      colors: toTokenTree(colors),
      fonts: {
        body: {value: fontFamily},
        heading: {value: fontFamily},
        mono: {value: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'},
      },
      fontSizes: toTokenTree(fontSizes),
      fontWeights: toTokenTree(fontWeights),
      radii: toTokenTree(radii),
      cursor: {menuitem: {value: 'pointer'}, checkbox: {value: 'pointer'}},
    },
    recipes: {
      button: {
        base: {borderRadius: 'button'},
        variants: {
          variant: {
            solid: {bg: 'fill.brand', color: 'text.white', _hover: {bg: 'fill.brandHover'}},
            subtle: {bg: 'fill.gray', color: 'text.primary', _hover: {bg: 'fill.grayHover'}},
          },
        },
      },
      input: fieldRecipe,
      textarea: fieldRecipe,
    },
  },
  globalCss: {
    'html, body, #root': {height: '100%'},
    body: {bg: 'fill.gray', color: 'text.primary'},
  },
});

export const system = createSystem(defaultConfig, config);
