<?php

namespace App\Exception;

use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\WithHttpStatus;

#[WithHttpStatus(Response::HTTP_NOT_FOUND)]
final class TodoNotFoundException extends \RuntimeException
{
    public function __construct()
    {
        parent::__construct('Todo not found.');
    }
}
