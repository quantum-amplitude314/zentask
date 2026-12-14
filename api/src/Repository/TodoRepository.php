<?php

namespace App\Repository;

use App\Entity\Todo;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<Todo> */
final class TodoRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Todo::class);
    }

    /** @return list<Todo> */
    public function findByOwnerInKeyOrder(User $owner): array
    {
        return $this->findBy(['owner' => $owner], ['number' => 'ASC']);
    }

    public function findOneByOwnerAndNumber(User $owner, int $number): ?Todo
    {
        return $this->findOneBy(['owner' => $owner, 'number' => $number]);
    }
}
