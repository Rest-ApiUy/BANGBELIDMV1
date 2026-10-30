<?php

namespace Tests\Feature\Api;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class GameNicknameTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A basic feature test example.
     */
    public function test_can_check_mlbb_nickname(): void
    {
        \Illuminate\Support\Facades\Http::fake([
            '*api.achillstore.web.id*' => \Illuminate\Support\Facades\Http::response([
                'status' => true,
                'data' => ['username' => 'OHmen']
            ], 200)
        ]);

        $response = $this->postJson('/api/games/check-nickname', [
            'game_code' => 'mobile-legends',
            'user_id' => '218269210',
            'zone_id' => '9138'
        ]);

        $response->assertStatus(200)
                 ->assertJson([
                     'success' => true,
                     'data' => [
                         'username' => 'OHmen'
                     ]
                 ]);
    }

    public function test_returns_generic_username_for_other_games(): void
    {
        \Illuminate\Support\Facades\Http::fake([
            '*api.achillstore.web.id*' => \Illuminate\Support\Facades\Http::response([
                'status' => false,
                'message' => 'Game not supported'
            ], 200)
        ]);

        $response = $this->postJson('/api/games/check-nickname', [
            'game_code' => 'free-fire',
            'user_id' => '12345678'
        ]);

        $response->assertStatus(200)
                 ->assertJson([
                     'success' => true,
                     'data' => [
                         'username' => 'User_12345678'
                     ]
                 ]);
    }
}
