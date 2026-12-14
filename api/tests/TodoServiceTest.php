<?php

namespace App\Tests;

use App\Entity\User;
use App\Service\TodoService;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\OptimisticLockException;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class TodoServiceTest extends KernelTestCase
{
    public function testUpdateBasedOnAStaleVersionIsRefused(): void
    {
        $entityManager = self::getContainer()->get(EntityManagerInterface::class);
        $todos = self::getContainer()->get(TodoService::class);
        $user = new User('alice', 'unused');
        $entityManager->persist($user);
        $entityManager->flush();
        $todos->create($user, 'First', '');

        // Another request writes the todo after this one loaded it.
        $entityManager->getConnection()->executeStatement('UPDATE todo SET version = version + 1');

        $this->expectException(OptimisticLockException::class);
        $todos->update($user, 'ZEN00001', 'Renamed', '');
    }
}
