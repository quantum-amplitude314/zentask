<?php

namespace App\Controller;

use App\Dto\RegisterRequest;
use App\Dto\UserResponse;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\PasswordHasher\Hasher\PasswordHasherFactoryInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api', format: 'json')]
final class AuthController extends AbstractController
{
    #[Route('/register', methods: ['POST'])]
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

    #[Route('/login', name: 'api_login', methods: ['POST'])]
    public function login(#[CurrentUser] ?User $user): JsonResponse
    {
        // json_login authenticates before this action runs. It skips a request that is not JSON.
        if (null === $user) {
            throw new HttpException(Response::HTTP_UNAUTHORIZED);
        }

        return $this->json(UserResponse::fromUser($user));
    }

    #[Route('/logout', name: 'api_logout', methods: ['POST'])]
    public function logout(): never
    {
        throw new \LogicException('The firewall handles logout before this action.');
    }

    #[Route('/me', methods: ['GET'])]
    public function me(#[CurrentUser] User $user): JsonResponse
    {
        return $this->json(UserResponse::fromUser($user));
    }
}
