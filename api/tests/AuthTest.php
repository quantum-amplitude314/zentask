<?php

namespace App\Tests;

use PHPUnit\Framework\Attributes\DataProvider;

final class AuthTest extends ApiTestCase
{
    private const string PASSWORD = 'correct horse';

    public function testRegisterCreatesTheUserAndLogsThemIn(): void
    {
        $this->register('alice');

        self::assertResponseStatusCodeSame(201);
        self::assertSame(['username' => 'alice'], $this->responseJson());

        $this->request('GET', '/api/me');

        self::assertResponseStatusCodeSame(200);
        self::assertSame(['username' => 'alice'], $this->responseJson());
    }

    public function testRegisterRefusesATakenUsername(): void
    {
        $this->register('alice');
        $this->register('alice');

        self::assertResponseStatusCodeSame(422);
        self::assertSame(['username'], $this->violatedProperties());
    }

    #[DataProvider('invalidCredentials')]
    public function testRegisterValidatesTheCredentials(string $username, string $password, string $violatedProperty): void
    {
        $this->request('POST', '/api/register', ['username' => $username, 'password' => $password]);

        self::assertResponseStatusCodeSame(422);
        self::assertSame([$violatedProperty], $this->violatedProperties());
    }

    public static function invalidCredentials(): iterable
    {
        yield 'blank username' => ['', self::PASSWORD, 'username'];
        yield 'username over 180 characters' => [str_repeat('a', 181), self::PASSWORD, 'username'];
        yield 'password under 8 characters' => ['alice', str_repeat('a', 7), 'password'];
        yield 'password over 64 characters' => ['alice', str_repeat('a', 65), 'password'];
    }

    public function testRegisterRefusesMalformedJson(): void
    {
        $this->client->request('POST', '/api/register', server: ['CONTENT_TYPE' => 'application/json'], content: '{');

        self::assertResponseStatusCodeSame(400);
        $this->assertResponseMatchesDocument();
    }

    public function testLoginStartsASession(): void
    {
        $this->register('alice');
        $this->client->getCookieJar()->clear();

        $this->login('alice', self::PASSWORD);

        self::assertResponseStatusCodeSame(200);
        self::assertSame(['username' => 'alice'], $this->responseJson());

        $this->request('GET', '/api/me');

        self::assertResponseStatusCodeSame(200);
    }

    public function testLoginRefusesAWrongPassword(): void
    {
        $this->register('alice');
        $this->client->getCookieJar()->clear();

        $this->login('alice', 'wrong password');

        self::assertResponseStatusCodeSame(401);
    }

    public function testLoginRefusesABodyThatIsNotJson(): void
    {
        $this->client->request('POST', '/api/login', ['username' => 'alice', 'password' => self::PASSWORD]);

        self::assertResponseStatusCodeSame(400);
        $this->assertResponseMatchesDocument();
    }

    public function testCurrentUserNeedsASession(): void
    {
        $this->request('GET', '/api/me');

        self::assertResponseStatusCodeSame(401);
    }

    public function testLogoutEndsTheSession(): void
    {
        $this->register('alice');

        $this->request('POST', '/api/logout');

        self::assertResponseStatusCodeSame(204);

        $this->request('GET', '/api/me');

        self::assertResponseStatusCodeSame(401);
    }

    /** @param array<string, string> $headers */
    #[DataProvider('notSameOriginHeaders')]
    public function testStateChangingRequestsMustComeFromTheSameOrigin(array $headers): void
    {
        $this->client->setServerParameters($headers);

        $this->register('alice');

        self::assertResponseStatusCodeSame(403);
    }

    public static function notSameOriginHeaders(): iterable
    {
        yield 'no origin' => [[]];
        yield 'another origin' => [['HTTP_ORIGIN' => 'https://evil.example']];
        yield 'cross-site fetch' => [['HTTP_SEC_FETCH_SITE' => 'cross-site']];
    }

    private function register(string $username): void
    {
        $this->request('POST', '/api/register', ['username' => $username, 'password' => self::PASSWORD]);
    }

    private function login(string $username, string $password): void
    {
        $this->request('POST', '/api/login', ['username' => $username, 'password' => $password]);
    }

    /** @return list<string> */
    private function violatedProperties(): array
    {
        return array_column($this->responseJson()['violations'], 'propertyPath');
    }
}
