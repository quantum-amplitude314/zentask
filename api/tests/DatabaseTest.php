<?php

namespace App\Tests;

use Doctrine\DBAL\Connection;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class DatabaseTest extends KernelTestCase
{
    public function testTestsRunAgainstTheTestDatabase(): void
    {
        $connection = self::getContainer()->get(Connection::class);

        self::assertSame('app_test', $connection->getDatabase());
        self::assertSame(1, $connection->fetchOne('SELECT 1'));
    }
}
