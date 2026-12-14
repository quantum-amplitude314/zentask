<?php

namespace App\Tests;

use JsonSchema\Validator;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

abstract class ApiTestCase extends WebTestCase
{
    private static ?\stdClass $document = null;

    protected KernelBrowser $client;

    protected function setUp(): void
    {
        // The API refuses state-changing requests from other origins.
        $this->client = static::createClient(server: ['HTTP_ORIGIN' => 'http://localhost']);
    }

    /**
     * Sends a JSON request and checks the response against the OpenAPI document.
     *
     * @param array<string, mixed>  $payload
     * @param array<string, string> $server
     */
    protected function request(string $method, string $uri, array $payload = [], array $server = []): void
    {
        $this->client->jsonRequest($method, $uri, $payload, $server);
        $this->assertResponseMatchesDocument();
    }

    // The OpenAPI document must list the status of the last response, and describe its body.
    protected function assertResponseMatchesDocument(): void
    {
        $path = parse_url($this->client->getRequest()->getUri(), \PHP_URL_PATH);
        $method = strtolower($this->client->getRequest()->getMethod());
        $response = $this->client->getResponse();
        $status = (string) $response->getStatusCode();
        $endpoint = "$method $path";

        $documented = $this->findOperation($path, $method)->responses->{$status} ?? null;
        self::assertNotNull($documented, "The OpenAPI document does not list $status for $endpoint.");

        $content = $this->resolve($documented)->content ?? null;

        if (null === $content) {
            self::assertSame('', $response->getContent(), "The OpenAPI document describes no body for $status on $endpoint.");

            return;
        }

        $contentType = strtok((string) $response->headers->get('Content-Type'), ';');
        $schema = $content->{$contentType}->schema ?? null;
        self::assertNotNull($schema, "The OpenAPI document describes no $contentType body for $status on $endpoint.");

        $body = json_decode($response->getContent(), flags: \JSON_THROW_ON_ERROR);
        $validator = new Validator();
        $validator->validate($body, $schema);
        self::assertTrue($validator->isValid(), "The $status body of $endpoint does not match the OpenAPI document: ".json_encode($validator->getErrors()));
    }

    protected function responseJson(): mixed
    {
        return json_decode($this->client->getResponse()->getContent(), true, flags: \JSON_THROW_ON_ERROR);
    }

    private function findOperation(string $path, string $method): \stdClass
    {
        foreach (self::document()->paths as $template => $operations) {
            // "/api/todos/{key}" matches "/api/todos/ZEN00001".
            $parts = array_map(static fn (string $part): string => preg_quote($part, '#'), preg_split('/\{[^}]+\}/', $template));

            if (preg_match('#^'.implode('[^/]+', $parts).'$#', $path) && isset($operations->{$method})) {
                return $operations->{$method};
            }
        }

        self::fail("The OpenAPI document does not describe $method $path.");
    }

    // Replaces each "$ref" with the part of the document it points to.
    private function resolve(mixed $node): mixed
    {
        if ($node instanceof \stdClass && isset($node->{'$ref'})) {
            $target = self::document();

            foreach (explode('/', substr($node->{'$ref'}, 2)) as $segment) {
                $target = $target->{str_replace(['~1', '~0'], ['/', '~'], $segment)};
            }

            return $this->resolve($target);
        }

        if (!$node instanceof \stdClass && !\is_array($node)) {
            return $node;
        }

        $resolved = \is_array($node) ? [] : new \stdClass();

        foreach ($node as $key => $value) {
            \is_array($resolved) ? $resolved[$key] = $this->resolve($value) : $resolved->{$key} = $this->resolve($value);
        }

        return $resolved;
    }

    private static function document(): \stdClass
    {
        return self::$document ??= json_decode(
            self::getContainer()->get('nelmio_api_doc.generator.default')->generate()->toJson(),
            flags: \JSON_THROW_ON_ERROR,
        );
    }
}
