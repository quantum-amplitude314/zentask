<?php

namespace App\Dto;

use App\Entity\Todo;
use App\Service\TodoKeyFormatter;

final readonly class TodoResponse
{
    public function __construct(
        public string $key,
        public string $title,
        public string $description,
        public bool $done,
    ) {
    }

    public static function fromTodo(Todo $todo, TodoKeyFormatter $keys): self
    {
        return new self($keys->format($todo->getNumber()), $todo->getTitle(), $todo->getDescription(), $todo->isDone());
    }
}
