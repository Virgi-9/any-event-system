<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FrontendPrototypeTest extends TestCase
{
    use RefreshDatabase;

    public function test_prototype_routes_render_successfully(): void
    {
        $routes = [
            '/',
            '/admin',
            '/participants',
            '/participants/import',
            '/agenda',
            '/checkin',
            '/competitions',
            '/logistics',
            '/communications',
            '/portal',
            '/settings',
            '/reports',
            '/events',
            '/register',
            '/login',
        ];

        foreach ($routes as $route) {
            $response = $this->get($route);
            $response->assertStatus(200);
        }
    }
}
