<?php

namespace Tests\Feature;

use Tests\TestCase;

class FrontendPrototypeTest extends TestCase
{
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
        ];

        foreach ($routes as $route) {
            $response = $this->get($route);
            $response->assertStatus(200);
        }
    }
}
