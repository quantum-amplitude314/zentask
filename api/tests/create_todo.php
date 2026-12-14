<?php

// Creates one todo for a user at a given time. TodoKeyConcurrencyTest runs it in parallel processes.

use App\Entity\User;
use App\Kernel;
use App\Service\TodoService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Dotenv\Dotenv;

require dirname(__DIR__).'/vendor/autoload.php';

[, $username, $startAt] = $argv;

(new Dotenv())->bootEnv(dirname(__DIR__).'/.env');
$kernel = new Kernel($_SERVER['APP_ENV'], (bool) $_SERVER['APP_DEBUG']);
$kernel->boot();
$container = $kernel->getContainer()->get('test.service_container');
$user = $container->get(EntityManagerInterface::class)->getRepository(User::class)->findOneBy(['username' => $username]);

if (microtime(true) < (float) $startAt) {
    time_sleep_until((float) $startAt);
}

$container->get(TodoService::class)->create($user, 'Concurrent', '');
