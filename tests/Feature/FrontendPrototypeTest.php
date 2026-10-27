<?php

namespace Tests\Feature;

use Database\Seeders\AascAlamtriRealDataSeeder;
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

    public function test_landing_page_renders_with_seeded_tournament_matches(): void
    {
        $this->seed(AascAlamtriRealDataSeeder::class);

        $response = $this->get('/');
        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Public/Landing')
            ->has('featuredMatches', 8)
            ->where('featuredMatches.0.round_label', 'Grand Final')
        );
    }
}
