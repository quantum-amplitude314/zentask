<?php

namespace App\Tests;

use App\Service\TodoKeyFormatter;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class TodoKeyFormatterTest extends TestCase
{
    private TodoKeyFormatter $formatter;

    protected function setUp(): void
    {
        $this->formatter = new TodoKeyFormatter('ZEN', 5);
    }

    public function testFormatPadsTheNumberToTheConfiguredWidth(): void
    {
        self::assertSame('ZEN00001', $this->formatter->format(1));
        self::assertSame('ZEN99999', $this->formatter->format(99999));
    }

    public function testParseReturnsTheNumber(): void
    {
        self::assertSame(42, $this->formatter->parse('ZEN00042'));
    }

    #[DataProvider('invalidKeys')]
    public function testParseRejectsAnotherFormat(string $key): void
    {
        self::assertNull($this->formatter->parse($key));
    }

    public static function invalidKeys(): iterable
    {
        yield 'another prefix' => ['ABC00001'];
        yield 'lowercase prefix' => ['zen00001'];
        yield 'fewer digits' => ['ZEN0001'];
        yield 'more digits' => ['ZEN000001'];
        yield 'number zero' => ['ZEN00000'];
        yield 'not a number' => ['ZEN0000A'];
    }

    public function testMaxNumberIsTheLargestNumberThatFits(): void
    {
        self::assertSame(99999, $this->formatter->maxNumber());
    }
}
