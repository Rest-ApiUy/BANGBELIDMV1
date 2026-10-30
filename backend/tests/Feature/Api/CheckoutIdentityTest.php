<?php

namespace Tests\Feature\Api;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class CheckoutIdentityTest extends TestCase
{
    use RefreshDatabase;

    private function makeProduct(): Product
    {
        return Product::create([
            'nama' => 'Test Item',
            'kode_produk' => 'TEST-ITEM-' . uniqid(),
            'harga_jual' => 10000,
            'harga_provider' => 0,
            'provider' => 'Digiflazz',
            'brand' => 'TEST',
            'status' => 'Aktif',
        ]);
    }

    public function test_client_user_id_cannot_authenticate_a_guest_for_btoken_checkout(): void
    {
        $victim = User::factory()->create(['balance' => 50000]);
        Queue::fake();

        $response = $this->postJson('/api/checkout', [
            'product_id' => $this->makeProduct()->id,
            'target' => 'topup',
            'payment_method' => 'BTOKEN',
            'customer_phone' => '08000000000',
            'client_user_id' => $victim->id,
        ]);

        $response->assertUnauthorized();
        $this->assertSame('50000', (string) $victim->fresh()->balance);
    }

    public function test_body_access_token_cannot_authenticate_checkout(): void
    {
        $victim = User::factory()->create(['balance' => 50000]);
        $token = $victim->createToken('test-checkout')->plainTextToken;
        Queue::fake();

        $this->postJson('/api/checkout', [
            'product_id' => $this->makeProduct()->id,
            'target' => 'topup',
            'payment_method' => 'BTOKEN',
            'customer_phone' => '08000000000',
            'access_token' => $token,
        ])->assertUnauthorized();

        $this->assertSame('50000', (string) $victim->fresh()->balance);
    }

    public function test_valid_bearer_token_is_still_accepted_for_checkout_identity(): void
    {
        $user = User::factory()->create(['balance' => 0]);
        $token = $user->createToken('test-checkout')->plainTextToken;
        Queue::fake();

        $response = $this->withToken($token)->postJson('/api/checkout', [
            'product_id' => $this->makeProduct()->id,
            'target' => 'topup',
            'payment_method' => 'BTOKEN',
            'customer_phone' => '08000000000',
        ]);

        $response->assertStatus(400)->assertJsonPath('message', 'Saldo BTOKEN tidak mencukupi');
        $this->assertSame('0', (string) $user->fresh()->balance);
    }
}
