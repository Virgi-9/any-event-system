<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FrontendPrototypeTest extends TestCase
{
    use RefreshDatabase;

    public function test_prototype_routes_render_successfully(): void
    {
        $publicRoutes = [
            '/',
            '/admin',
            '/participants',
            '/participants/import',
            '/agenda',
            '/checkin',
            '/portal',
            '/settings',
            '/events',
            '/register',
            '/login',
        ];

        foreach ($publicRoutes as $route) {
            $response = $this->get($route);
            $response->assertStatus(200);
        }

        foreach (['/competitions', '/logistics', '/communications', '/reports'] as $staffRoute) {
            $this->get($staffRoute)->assertRedirect(route('login'));
        }
    }
}
