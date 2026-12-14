<?php

namespace App\Tests;

use App\Entity\User;
use DAMA\DoctrineTestBundle\PHPUnit\SkipDatabaseRollback;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Process\Process;

// The processes use their own connections, so this test commits its data and removes it at the end.
#[SkipDatabaseRollback]
final class TodoKeyConcurrencyTest extends KernelTestCase
{
    private const int CREATES = 10;
    private const string USERNAME = 'concurrent';

    public function testConcurrentCreatesGetConsecutiveNumbers(): void
    {
        $entityManager = self::getContainer()->get(EntityManagerInterface::class);
        $connection = $entityManager->getConnection();
        $entityManager->persist(new User(self::USERNAME, 'unused'));
        $entityManager->flush();

        try {
            // Every process boots first, then all of them create a todo at the same moment.
            $startAt = (string) (microtime(true) + 1);
            $processes = [];

            for ($i = 0; $i < self::CREATES; ++$i) {
                $process = new Process([\PHP_BINARY, __DIR__.'/create_todo.php', self::USERNAME, $startAt], env: ['APP_ENV' => 'test']);
                $process->start();
                $processes[] = $process;
            }

            foreach ($processes as $process) {
                $process->wait();
                self::assertTrue($process->isSuccessful(), $process->getErrorOutput());
            }

            $numbers = $connection->fetchFirstColumn(
                'SELECT t.number FROM todo t JOIN "user" u ON u.id = t.owner_id WHERE u.username = ? ORDER BY t.number',
                [self::USERNAME],
            );
            self::assertSame(range(1, self::CREATES), $numbers);
        } finally {
            $connection->executeStatement(
                'DELETE FROM todo WHERE owner_id IN (SELECT id FROM "user" WHERE username = ?)',
                [self::USERNAME],
            );
            $connection->executeStatement('DELETE FROM "user" WHERE username = ?', [self::USERNAME]);
        }
    }
}
