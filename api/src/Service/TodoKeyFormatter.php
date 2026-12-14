<?php

namespace App\Service;

use Symfony\Component\DependencyInjection\Attribute\Autowire;

// The key is not stored: the configured prefix and the zero-padded number form it.
final readonly class TodoKeyFormatter
{
    public function __construct(
        #[Autowire(param: 'app.todo_key.prefix')]
        private string $prefix,
        #[Autowire(param: 'app.todo_key.digits')]
        private int $digits,
    ) {
    }

    public function format(int $number): string
    {
        return $this->prefix.str_pad((string) $number, $this->digits, '0', \STR_PAD_LEFT);
    }

    public function parse(string $key): ?int
    {
        $pattern = \sprintf('/^%s(\d{%d})$/D', preg_quote($this->prefix, '/'), $this->digits);

        if (!preg_match($pattern, $key, $matches)) {
            return null;
        }

        $number = (int) $matches[1];

        return $number > 0 ? $number : null;
    }

    public function maxNumber(): int
    {
        return 10 ** $this->digits - 1;
    }
}
