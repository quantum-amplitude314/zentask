<?php

namespace App\Dto;

use App\Entity\User;
use Symfony\Bridge\Doctrine\Validator\Constraints\UniqueEntity;
use Symfony\Component\Validator\Constraints as Assert;

#[UniqueEntity(fields: 'username', entityClass: User::class)]
final readonly class RegisterRequest
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Length(max: 180)]
        public string $username,
        // OWASP Authentication Cheat Sheet: at least 8 characters, and a maximum of 64 leaves room for passphrases.
        #[Assert\Length(min: 8, max: 64)]
        public string $password,
    ) {
    }
}
