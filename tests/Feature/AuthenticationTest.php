<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_screen_can_be_rendered(): void
    {
        $response = $this->get('/login');

        $response->assertStatus(200);
    }

    public function test_users_can_authenticate_with_valid_credentials(): void
    {
        $user = User::factory()->create([
            'email' => 'adminganteng@gmail.com',
            'password' => Hash::make('sirheriganteng'),
        ]);

        $response = $this->post('/login', [
            'email' => 'adminganteng@gmail.com',
            'password' => 'sirheriganteng',
        ]);

        $this->assertAuthenticatedAs($user);
        $response->assertRedirect('/admin');
    }

    public function test_users_cannot_authenticate_with_invalid_password(): void
    {
        User::factory()->create([
            'email' => 'adminganteng@gmail.com',
            'password' => Hash::make('sirheriganteng'),
        ]);

        $response = $this->post('/login', [
            'email' => 'adminganteng@gmail.com',
            'password' => 'wrong-password',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors('email');
    }

    public function test_users_can_logout(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/logout');

        $this->assertGuest();
        $response->assertRedirect('/login');
    }

    public function test_login_rate_limiting_throttles_after_five_failed_attempts(): void
    {
        User::factory()->create([
            'email' => 'ratelimit@example.com',
            'password' => Hash::make('password123'),
        ]);

        for ($i = 0; $i < 5; $i++) {
            $response = $this->post('/login', [
                'email' => 'ratelimit@example.com',
                'password' => 'wrong-pass',
            ]);
            $response->assertSessionHasErrors('email');
        }

        $response = $this->post('/login', [
            'email' => 'ratelimit@example.com',
            'password' => 'wrong-pass',
        ]);
        $response->assertSessionHasErrors(['email']);
        $this->assertStringContainsString('Terlalu banyak percobaan masuk', session('errors')->first('email'));
    }
}
