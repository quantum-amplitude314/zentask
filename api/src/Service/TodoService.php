<?php

namespace App\Service;

use App\Entity\Todo;
use App\Entity\User;
use App\Exception\TodoNotFoundException;
use App\Repository\TodoRepository;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

final readonly class TodoService
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private TodoRepository $todos,
        private TodoKeyFormatter $keys,
    ) {
    }

    /** @return list<Todo> */
    public function list(User $owner): array
    {
        return $this->todos->findByOwnerInKeyOrder($owner);
    }

    // Another user's todo is not found, the same as a missing one.
    public function get(User $owner, string $key): Todo
    {
        $number = $this->keys->parse($key);
        $todo = null === $number ? null : $this->todos->findOneByOwnerAndNumber($owner, $number);

        return $todo ?? throw new TodoNotFoundException();
    }

    public function create(User $owner, string $title, string $description): Todo
    {
        return $this->entityManager->wrapInTransaction(function () use ($owner, $title, $description): Todo {
            // SELECT ... FOR UPDATE: concurrent creates for one owner wait here, then read the number
            // the previous create stored. A failed create rolls the number back.
            $this->entityManager->refresh($owner, LockMode::PESSIMISTIC_WRITE);
            $todo = new Todo($owner, $owner->takeNextTodoNumber($this->keys->maxNumber()), $title, $description);
            $this->entityManager->persist($todo);

            return $todo;
        });
    }

    public function update(User $owner, string $key, string $title, string $description): Todo
    {
        $todo = $this->get($owner, $key);
        $todo->edit($title, $description);
        $this->entityManager->flush();

        return $todo;
    }

    public function setDone(User $owner, string $key, bool $done): Todo
    {
        $todo = $this->get($owner, $key);
        $todo->setDone($done);
        $this->entityManager->flush();

        return $todo;
    }

    public function delete(User $owner, string $key): void
    {
        $this->entityManager->remove($this->get($owner, $key));
        $this->entityManager->flush();
    }
}
