<?php

namespace App\Controller;

use App\Dto\RegisterRequest;
use App\Dto\UserResponse;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Nelmio\ApiDocBundle\Attribute\Model;
use Nelmio\ApiDocBundle\Attribute\Security as DocSecurity;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\PasswordHasher\Hasher\PasswordHasherFactoryInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api', format: 'json')]
final class AuthController extends AbstractController
{
    #[Route('/register', methods: ['POST'])]
    #[DocSecurity(name: null)]
    #[OA\Response(response: 201, description: 'Registered and logged in.', content: new Model(type: UserResponse::class))]
    #[OA\Response(response: 400, ref: '#/components/responses/BadRequest')]
    #[OA\Response(response: 403, ref: '#/components/responses/Forbidden')]
    #[OA\Response(response: 422, ref: '#/components/responses/ValidationFailed')]
    public function register(
        #[MapRequestPayload] RegisterRequest $request,
        PasswordHasherFactoryInterface $hasherFactory,
        EntityManagerInterface $entityManager,
        Security $security,
    ): JsonResponse {
        $passwordHash = $hasherFactory->getPasswordHasher(User::class)->hash($request->password);
        $user = new User($request->username, $passwordHash);
        $entityManager->persist($user);
        $entityManager->flush();
        $security->login($user);

        return $this->json(UserResponse::fromUser($user), Response::HTTP_CREATED);
    }

    // The firewall's json_login reads the body, so the document describes it here.
    #[Route('/login', name: 'api_login', methods: ['POST'])]
    #[DocSecurity(name: null)]
    #[OA\RequestBody(required: true, content: new OA\JsonContent(
        required: ['username', 'password'],
        properties: [
            new OA\Property(property: 'username', type: 'string'),
            new OA\Property(property: 'password', type: 'string'),
        ],
    ))]
    #[OA\Response(response: 200, description: 'Logged in.', content: new Model(type: UserResponse::class))]
    #[OA\Response(response: 400, ref: '#/components/responses/BadRequest')]
    #[OA\Response(response: 401, description: 'Wrong username or password.', content: new OA\JsonContent(
        required: ['error'],
        properties: [new OA\Property(property: 'error', type: 'string')],
    ))]
    #[OA\Response(response: 403, ref: '#/components/responses/Forbidden')]
    public function login(#[CurrentUser] User $user): JsonResponse
    {
        // json_login authenticates before this action runs: a failed login never reaches it.
        return $this->json(UserResponse::fromUser($user));
    }

    #[Route('/logout', name: 'api_logout', methods: ['POST'])]
    #[OA\Response(response: 204, description: 'Logged out.')]
    #[OA\Response(response: 401, ref: '#/components/responses/Unauthorized')]
    #[OA\Response(response: 403, ref: '#/components/responses/Forbidden')]
    public function logout(): never
    {
        throw new \LogicException('The firewall handles logout before this action.');
    }

    #[Route('/me', methods: ['GET'])]
    #[OA\Response(response: 200, description: 'The logged-in user.', content: new Model(type: UserResponse::class))]
    #[OA\Response(response: 401, ref: '#/components/responses/Unauthorized')]
    public function me(#[CurrentUser] User $user): JsonResponse
    {
        return $this->json(UserResponse::fromUser($user));
    }
}
