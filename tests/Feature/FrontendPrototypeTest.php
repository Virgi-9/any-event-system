<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\StaffAssignment;
use App\Models\User;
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
            '/portal',
            '/register',
            '/login',
        ];

        foreach ($publicRoutes as $route) {
            $response = $this->get($route);
            $response->assertStatus(200);
        }

        $staffRoutes = [
            '/admin',
            '/participants',
            '/participants/import',
            '/agenda',
            '/checkin',
            '/settings',
            '/events',
            '/competitions',
            '/logistics',
            '/communications',
            '/reports',
        ];

        foreach ($staffRoutes as $staffRoute) {
            $this->get($staffRoute)->assertRedirect(route('login'));
        }

        $user = User::factory()->create();
        $role = Role::firstOrCreate(['slug' => 'super-admin'], ['name' => 'Super Admin']);
        StaffAssignment::create([
            'user_id' => $user->id,
            'role_id' => $role->id,
            'scope_key' => 'system',
            'active' => true,
        ]);

        foreach ($staffRoutes as $staffRoute) {
            $response = $this->actingAs($user)->get($staffRoute);
            $response->assertStatus(200);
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
