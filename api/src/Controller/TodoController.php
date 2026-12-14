<?php

namespace App\Controller;

use App\Dto\TodoInput;
use App\Dto\TodoResponse;
use App\Entity\Todo;
use App\Entity\User;
use App\Service\TodoKeyFormatter;
use App\Service\TodoService;
use Nelmio\ApiDocBundle\Attribute\Model;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/todos', format: 'json')]
final class TodoController extends AbstractController
{
    public function __construct(
        private readonly TodoService $todos,
        private readonly TodoKeyFormatter $keys,
    ) {
    }

    #[Route('', methods: ['GET'])]
    #[OA\Response(response: 200, description: 'The todos of the current user, in key order.', content: new OA\JsonContent(
        type: 'array',
        items: new OA\Items(ref: new Model(type: TodoResponse::class)),
    ))]
    #[OA\Response(response: 401, ref: '#/components/responses/Unauthorized')]
    public function list(#[CurrentUser] User $user): JsonResponse
    {
        return $this->json(array_map($this->toResponse(...), $this->todos->list($user)));
    }

    #[Route('', methods: ['POST'])]
    #[OA\Response(response: 201, description: 'Created with the next key.', content: new Model(type: TodoResponse::class))]
    #[OA\Response(response: 400, ref: '#/components/responses/BadRequest')]
    #[OA\Response(response: 401, ref: '#/components/responses/Unauthorized')]
    #[OA\Response(response: 403, ref: '#/components/responses/Forbidden')]
    #[OA\Response(response: 409, ref: '#/components/responses/TodoKeysExhausted')]
    #[OA\Response(response: 422, ref: '#/components/responses/ValidationFailed')]
    public function create(#[CurrentUser] User $user, #[MapRequestPayload] TodoInput $input): JsonResponse
    {
        $todo = $this->todos->create($user, $input->title, $input->description);

        return $this->json($this->toResponse($todo), Response::HTTP_CREATED);
    }

    #[Route('/{key}', methods: ['GET'])]
    #[OA\Response(response: 200, description: 'The todo.', content: new Model(type: TodoResponse::class))]
    #[OA\Response(response: 401, ref: '#/components/responses/Unauthorized')]
    #[OA\Response(response: 404, ref: '#/components/responses/TodoNotFound')]
    public function show(#[CurrentUser] User $user, string $key): JsonResponse
    {
        return $this->json($this->toResponse($this->todos->get($user, $key)));
    }

    #[Route('/{key}', methods: ['PUT'])]
    #[OA\Response(response: 200, description: 'Title and description replaced.', content: new Model(type: TodoResponse::class))]
    #[OA\Response(response: 400, ref: '#/components/responses/BadRequest')]
    #[OA\Response(response: 401, ref: '#/components/responses/Unauthorized')]
    #[OA\Response(response: 403, ref: '#/components/responses/Forbidden')]
    #[OA\Response(response: 404, ref: '#/components/responses/TodoNotFound')]
    #[OA\Response(response: 409, ref: '#/components/responses/EditConflict')]
    #[OA\Response(response: 422, ref: '#/components/responses/ValidationFailed')]
    public function update(#[CurrentUser] User $user, string $key, #[MapRequestPayload] TodoInput $input): JsonResponse
    {
        $todo = $this->todos->update($user, $key, $input->title, $input->description);

        return $this->json($this->toResponse($todo));
    }

    #[Route('/{key}/complete', methods: ['POST'])]
    #[OA\Response(response: 200, description: 'Marked as done.', content: new Model(type: TodoResponse::class))]
    #[OA\Response(response: 401, ref: '#/components/responses/Unauthorized')]
    #[OA\Response(response: 403, ref: '#/components/responses/Forbidden')]
    #[OA\Response(response: 404, ref: '#/components/responses/TodoNotFound')]
    #[OA\Response(response: 409, ref: '#/components/responses/EditConflict')]
    public function complete(#[CurrentUser] User $user, string $key): JsonResponse
    {
        return $this->json($this->toResponse($this->todos->setDone($user, $key, true)));
    }

    #[Route('/{key}/incomplete', methods: ['POST'])]
    #[OA\Response(response: 200, description: 'Marked as not done.', content: new Model(type: TodoResponse::class))]
    #[OA\Response(response: 401, ref: '#/components/responses/Unauthorized')]
    #[OA\Response(response: 403, ref: '#/components/responses/Forbidden')]
    #[OA\Response(response: 404, ref: '#/components/responses/TodoNotFound')]
    #[OA\Response(response: 409, ref: '#/components/responses/EditConflict')]
    public function incomplete(#[CurrentUser] User $user, string $key): JsonResponse
    {
        return $this->json($this->toResponse($this->todos->setDone($user, $key, false)));
    }

    #[Route('/{key}', methods: ['DELETE'])]
    #[OA\Response(response: 204, description: 'Deleted. Its key is not reused.')]
    #[OA\Response(response: 401, ref: '#/components/responses/Unauthorized')]
    #[OA\Response(response: 403, ref: '#/components/responses/Forbidden')]
    #[OA\Response(response: 404, ref: '#/components/responses/TodoNotFound')]
    public function delete(#[CurrentUser] User $user, string $key): Response
    {
        $this->todos->delete($user, $key);

        return new Response(status: Response::HTTP_NO_CONTENT);
    }

    private function toResponse(Todo $todo): TodoResponse
    {
        return TodoResponse::fromTodo($todo, $this->keys);
    }
}
