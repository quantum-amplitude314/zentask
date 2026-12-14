<?php

namespace App\Security;

use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\Security\Csrf\CsrfTokenManagerInterface;

// CSRF protection without a token: a state-changing request must come from the API's own origin.
// It runs before the firewall (priority 8), so it covers login as well.
#[AsEventListener(priority: 9)]
final readonly class SameOriginListener
{
    private const string TOKEN_ID = 'api';

    public function __construct(
        private CsrfTokenManagerInterface $csrfTokenManager,
    ) {
    }

    public function __invoke(RequestEvent $event): void
    {
        $request = $event->getRequest();

        if (!$event->isMainRequest() || $request->isMethodSafe()) {
            return;
        }

        // For a stateless token id, Symfony checks the origin of the request:
        // Sec-Fetch-Site, else the Origin or Referer header.
        $token = $this->csrfTokenManager->getToken(self::TOKEN_ID);

        if (!$this->csrfTokenManager->isTokenValid($token)) {
            throw new AccessDeniedHttpException('The request does not come from the same origin.');
        }
    }
}
