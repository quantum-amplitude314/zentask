<?php

namespace App\Entity;

use App\Repository\TodoRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity(repositoryClass: TodoRepository::class)]
#[ORM\UniqueConstraint(fields: ['owner', 'number'])]
class Todo
{
    #[ORM\Id]
    #[ORM\Column(type: UuidType::NAME)]
    private Uuid $id;

    #[ORM\Column]
    private bool $done = false;

    // Set once, for debugging.
    #[ORM\Column]
    private \DateTimeImmutable $createdAt;

    // Counts writes: a write based on a stale version throws OptimisticLockException.
    #[ORM\Version]
    #[ORM\Column(type: Types::INTEGER)]
    private int $version;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false)]
        private User $owner,
        #[ORM\Column]
        private int $number,
        #[ORM\Column(length: 255)]
        private string $title,
        #[ORM\Column(type: Types::TEXT)]
        private string $description,
    ) {
        $this->id = Uuid::v7();
        $this->createdAt = new \DateTimeImmutable();
    }

    public function getNumber(): int
    {
        return $this->number;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getDescription(): string
    {
        return $this->description;
    }

    public function isDone(): bool
    {
        return $this->done;
    }

    public function edit(string $title, string $description): void
    {
        $this->title = $title;
        $this->description = $description;
    }

    public function setDone(bool $done): void
    {
        $this->done = $done;
    }
}
