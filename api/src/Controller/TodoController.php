<?php

namespace App\Controller;

use App\Dto\TodoInput;
use App\Dto\TodoResponse;
use App\Entity\Todo;
use App\Entity\User;
use App\Service\TodoKeyFormatter;
use App\Service\TodoService;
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
    public function list(#[CurrentUser] User $user): JsonResponse
    {
        return $this->json(array_map($this->toResponse(...), $this->todos->list($user)));
    }

    #[Route('', methods: ['POST'])]
    public function create(#[CurrentUser] User $user, #[MapRequestPayload] TodoInput $input): JsonResponse
    {
        $todo = $this->todos->create($user, $input->title, $input->description);

        return $this->json($this->toResponse($todo), Response::HTTP_CREATED);
    }

    #[Route('/{key}', methods: ['GET'])]
    public function show(#[CurrentUser] User $user, string $key): JsonResponse
    {
        return $this->json($this->toResponse($this->todos->get($user, $key)));
    }

    #[Route('/{key}', methods: ['PUT'])]
    public function update(#[CurrentUser] User $user, string $key, #[MapRequestPayload] TodoInput $input): JsonResponse
    {
        $todo = $this->todos->update($user, $key, $input->title, $input->description);

        return $this->json($this->toResponse($todo));
    }

    #[Route('/{key}/complete', methods: ['POST'])]
    public function complete(#[CurrentUser] User $user, string $key): JsonResponse
    {
        return $this->json($this->toResponse($this->todos->setDone($user, $key, true)));
    }

    #[Route('/{key}/incomplete', methods: ['POST'])]
    public function incomplete(#[CurrentUser] User $user, string $key): JsonResponse
    {
        return $this->json($this->toResponse($this->todos->setDone($user, $key, false)));
    }

    #[Route('/{key}', methods: ['DELETE'])]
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
