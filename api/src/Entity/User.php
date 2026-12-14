<?php

namespace App\Entity;

use App\Exception\TodoKeysExhaustedException;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity]
#[ORM\Table(name: '`user`')]
class User implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\Column(type: UuidType::NAME)]
    private Uuid $id;

    // The default gives users who existed before todos a count of 0.
    #[ORM\Column(options: ['default' => 0])]
    private int $lastTodoNumber = 0;

    public function __construct(
        #[ORM\Column(length: 180, unique: true)]
        private string $username,
        #[ORM\Column]
        private string $password,
    ) {
        $this->id = Uuid::v7();
    }

    public function getUsername(): string
    {
        return $this->username;
    }

    public function getUserIdentifier(): string
    {
        return $this->username;
    }

    public function getPassword(): string
    {
        return $this->password;
    }

    public function getRoles(): array
    {
        return ['ROLE_USER'];
    }

    // Numbers are never reused, so the count of todos ever created is the last number.
    public function takeNextTodoNumber(int $maxNumber): int
    {
        if ($this->lastTodoNumber >= $maxNumber) {
            throw new TodoKeysExhaustedException();
        }

        return ++$this->lastTodoNumber;
    }
}
