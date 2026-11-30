<?php

declare(strict_types=1);

namespace Tests\Feature;

use Illuminate\Auth\Middleware\Authenticate;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\Route as RouteFacade;
use Tests\TestCase;

class RouteGuardianTest extends TestCase
{
    /**
     * Explicit allowlist of routes permitted to be accessed without 'auth' middleware.
     * Any new route lacking 'auth' must be deliberately evaluated and added here.
     *
     * @var list<string>
     */
    private const array PUBLIC_ALLOWLIST_PATTERNS = [
        '/',
        'e/{slug}',
        'e/{slug}/agenda',
        'login',
        'logout',
        'register',
        'portal',
        'portal/redeem',
        'portal/rsvp',
        'portal/logout',
        'agenda/{activity}/online-access',
        'agenda/{activity}/self-checkin',
        // Framework system endpoints
        'up',
        'storage/{path}',
    ];

    public function test_all_routes_without_auth_middleware_must_be_in_explicit_allowlist(): void
    {
        /** @var array<int, Route> $routes */
        $routes = RouteFacade::getRoutes()->getRoutes();

        $unauthorizedPublicRoutes = [];

        foreach ($routes as $route) {
            $uri = $route->uri();
            $middleware = $route->gatherMiddleware();

            $hasAuth = in_array('auth', $middleware, true)
                || in_array(Authenticate::class, $middleware, true);

            if ($hasAuth) {
                continue;
            }

            if (! $this->isAllowlisted($uri)) {
                $unauthorizedPublicRoutes[] = sprintf(
                    '[%s] /%s (name: %s)',
                    implode('|', $route->methods()),
                    $uri,
                    $route->getName() ?? 'unnamed'
                );
            }
        }

        $this->assertEmpty(
            $unauthorizedPublicRoutes,
            "Security violation: Found public routes lacking 'auth' middleware not in allowlist:\n"
            .implode("\n", $unauthorizedPublicRoutes)
        );
    }

    public function test_all_data_writing_api_routes_must_be_authenticated_or_allowlisted(): void
    {
        /** @var array<int, Route> $routes */
        $routes = RouteFacade::getRoutes()->getRoutes();

        $unsafeApiRoutes = [];
        $writeMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];

        foreach ($routes as $route) {
            $uri = $route->uri();

            // Only check /api/* routes
            if (! str_starts_with($uri, 'api/')) {
                continue;
            }

            $routeMethods = array_intersect($route->methods(), $writeMethods);
            if (empty($routeMethods)) {
                continue;
            }

            $middleware = $route->gatherMiddleware();
            $hasAuth = in_array('auth', $middleware, true)
                || in_array(Authenticate::class, $middleware, true);

            if (! $hasAuth && ! $this->isAllowlisted($uri)) {
                $unsafeApiRoutes[] = sprintf(
                    '[%s] /%s (name: %s)',
                    implode('|', $routeMethods),
                    $uri,
                    $route->getName() ?? 'unnamed'
                );
            }
        }

        $this->assertEmpty(
            $unsafeApiRoutes,
            "Security violation: Found write /api/* routes without 'auth' middleware and not in allowlist:\n"
            .implode("\n", $unsafeApiRoutes)
        );
    }

    private function isAllowlisted(string $uri): bool
    {
        $normalizedUri = trim($uri, '/');

        foreach (self::PUBLIC_ALLOWLIST_PATTERNS as $pattern) {
            $normalizedPattern = trim($pattern, '/');

            // Exact match
            if ($normalizedUri === $normalizedPattern) {
                return true;
            }

            // Prefix match for portal* pattern
            if (str_ends_with($pattern, '*') && str_starts_with($normalizedUri, rtrim($pattern, '*'))) {
                return true;
            }
        }

        return false;
    }
}
