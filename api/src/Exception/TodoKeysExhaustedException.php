<?php

namespace App\Exception;

use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\WithHttpStatus;

#[WithHttpStatus(Response::HTTP_CONFLICT)]
final class TodoKeysExhaustedException extends \RuntimeException
{
    public function __construct()
    {
        parent::__construct('The user has used every todo key.');
    }
}
