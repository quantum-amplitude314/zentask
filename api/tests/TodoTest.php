<?php

namespace App\Tests;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;

final class TodoTest extends ApiTestCase
{
    /** @var array<string, User> */
    private array $users = [];

    protected function setUp(): void
    {
        parent::setUp();
        $this->logInAs('alice');
    }

    public function testCreateGivesTheNextKey(): void
    {
        $this->createTodo('First');

        self::assertResponseStatusCodeSame(201);
        self::assertSame(['key' => 'ZEN00001', 'title' => 'First', 'description' => '', 'done' => false], $this->responseJson());

        $this->createTodo('Second', 'Details');

        self::assertResponseStatusCodeSame(201);
        self::assertSame(['key' => 'ZEN00002', 'title' => 'Second', 'description' => 'Details', 'done' => false], $this->responseJson());
    }

    public function testKeysArePerUser(): void
    {
        $this->createTodo('Alice first');
        $this->logInAs('bob');

        $this->createTodo('Bob first');

        self::assertSame('ZEN00001', $this->responseJson()['key']);
    }

    public function testDeletingATodoDoesNotFreeItsKey(): void
    {
        $this->createTodo('First');
        $this->createTodo('Second');
        $this->client->jsonRequest('DELETE', '/api/todos/ZEN00002');

        $this->createTodo('Third');

        self::assertSame('ZEN00003', $this->responseJson()['key']);
    }

    public function testCreateIsRefusedPastTheKeyCap(): void
    {
        $this->entityManager()->getConnection()->executeStatement(
            'UPDATE "user" SET last_todo_number = 99999 WHERE username = ?',
            ['alice'],
        );

        $this->createTodo('One too many');

        self::assertResponseStatusCodeSame(409);
    }

    /** @param array<string, string> $payload */
    #[DataProvider('invalidTodos')]
    public function testCreateValidatesTheTodo(array $payload): void
    {
        $this->client->jsonRequest('POST', '/api/todos', $payload);

        self::assertResponseStatusCodeSame(422);
        self::assertSame(['title'], $this->violatedProperties());
    }

    /** @param array<string, string> $payload */
    #[DataProvider('invalidTodos')]
    public function testUpdateValidatesTheTodo(array $payload): void
    {
        $this->createTodo('First');

        $this->client->jsonRequest('PUT', '/api/todos/ZEN00001', $payload);

        self::assertResponseStatusCodeSame(422);
        self::assertSame(['title'], $this->violatedProperties());
    }

    public static function invalidTodos(): iterable
    {
        yield 'blank title' => [['title' => '  ']];
        yield 'title over 255 characters' => [['title' => str_repeat('a', 256)]];
    }

    public function testListReturnsOwnTodosInKeyOrder(): void
    {
        $this->createTodo('First');
        $this->createTodo('Second');
        $this->logInAs('bob');
        $this->createTodo('Bob first');
        $this->logInAs('alice');

        $this->client->jsonRequest('GET', '/api/todos');

        self::assertResponseStatusCodeSame(200);
        self::assertSame(['First', 'Second'], array_column($this->responseJson(), 'title'));
        self::assertSame(['ZEN00001', 'ZEN00002'], array_column($this->responseJson(), 'key'));
    }

    public function testGetReturnsTheTodo(): void
    {
        $this->createTodo('First', 'Details');

        $this->client->jsonRequest('GET', '/api/todos/ZEN00001');

        self::assertResponseStatusCodeSame(200);
        self::assertSame(['key' => 'ZEN00001', 'title' => 'First', 'description' => 'Details', 'done' => false], $this->responseJson());
    }

    public function testUpdateChangesTitleAndDescription(): void
    {
        $this->createTodo('First', 'Details');

        $this->client->jsonRequest('PUT', '/api/todos/ZEN00001', ['title' => 'Renamed', 'description' => 'New details']);

        self::assertResponseStatusCodeSame(200);
        self::assertSame(['key' => 'ZEN00001', 'title' => 'Renamed', 'description' => 'New details', 'done' => false], $this->responseJson());
    }

    public function testCompleteAndIncompleteSetTheDoneFlag(): void
    {
        $this->createTodo('First');

        $this->client->jsonRequest('POST', '/api/todos/ZEN00001/complete');

        self::assertResponseStatusCodeSame(200);
        self::assertTrue($this->responseJson()['done']);

        $this->client->jsonRequest('POST', '/api/todos/ZEN00001/incomplete');

        self::assertResponseStatusCodeSame(200);
        self::assertFalse($this->responseJson()['done']);
    }

    public function testDeleteRemovesTheTodo(): void
    {
        $this->createTodo('First');

        $this->client->jsonRequest('DELETE', '/api/todos/ZEN00001');

        self::assertResponseStatusCodeSame(204);

        $this->client->jsonRequest('GET', '/api/todos/ZEN00001');

        self::assertResponseStatusCodeSame(404);
    }

    #[DataProvider('requestsForOneTodo')]
    public function testAnotherUsersTodoIsNotFound(string $method, string $path): void
    {
        $this->createTodo('Alice only');
        $this->logInAs('bob');

        $this->client->jsonRequest($method, $path, ['title' => 'Taken over']);

        self::assertResponseStatusCodeSame(404);
    }

    public static function requestsForOneTodo(): iterable
    {
        yield 'get' => ['GET', '/api/todos/ZEN00001'];
        yield 'update' => ['PUT', '/api/todos/ZEN00001'];
        yield 'complete' => ['POST', '/api/todos/ZEN00001/complete'];
        yield 'incomplete' => ['POST', '/api/todos/ZEN00001/incomplete'];
        yield 'delete' => ['DELETE', '/api/todos/ZEN00001'];
    }

    #[DataProvider('unknownKeys')]
    public function testUnknownKeyIsNotFound(string $key): void
    {
        $this->createTodo('First');

        $this->client->jsonRequest('GET', '/api/todos/'.$key);

        self::assertResponseStatusCodeSame(404);
    }

    public static function unknownKeys(): iterable
    {
        yield 'missing number' => ['ZEN00042'];
        yield 'another prefix' => ['ABC00001'];
        yield 'another width' => ['ZEN0001'];
    }

    public function testTodosNeedASession(): void
    {
        $this->client->getCookieJar()->clear();

        $this->client->jsonRequest('GET', '/api/todos');

        self::assertResponseStatusCodeSame(401);
    }

    private function logInAs(string $username): void
    {
        if (!isset($this->users[$username])) {
            // loginUser() skips the password check, so the hash is never read.
            $this->users[$username] = new User($username, 'unused');
            $this->entityManager()->persist($this->users[$username]);
            $this->entityManager()->flush();
        }

        $this->client->loginUser($this->users[$username]);
    }

    private function createTodo(string $title, ?string $description = null): void
    {
        $payload = null === $description ? ['title' => $title] : ['title' => $title, 'description' => $description];
        $this->client->jsonRequest('POST', '/api/todos', $payload);
    }

    private function entityManager(): EntityManagerInterface
    {
        return self::getContainer()->get(EntityManagerInterface::class);
    }

    /** @return list<string> */
    private function violatedProperties(): array
    {
        return array_column($this->responseJson()['violations'], 'propertyPath');
    }
}
