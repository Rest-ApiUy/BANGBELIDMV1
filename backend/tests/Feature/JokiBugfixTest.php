<?php

namespace Tests\Feature;

use App\Models\JokiOrder;
use App\Models\JokiPackage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Tests\TestCase;

class JokiBugfixTest extends TestCase
{
    use RefreshDatabase;

    private function makePackage(): JokiPackage
    {
        return JokiPackage::create([
            'game'          => 'Magic Chess',
            'tipe'          => 'Rank',
            'nama_paket'    => 'Mythic I → Mythic II',
            'harga'         => 75000,
            'estimasi_hari' => 3,
            'is_active'     => true,
            'urutan'        => 1,
        ]);
    }

    /** harga harus keluar sebagai ANGKA, bukan string "75000.00". */
    public function test_package_harga_serializes_as_number_not_string(): void
    {
        $pkg = $this->makePackage();

        $res = $this->getJson('/api/joki/packages')->assertOk();

        $first = $res->json('data.Rank.0.harga') ?? $res->json('data.Rank')[0]['harga'];
        $this->assertIsNumeric($first, 'harga harus numeric, bukan string');
        $this->assertIsNotString($first, 'harga tidak boleh string "75000.00"');
        $this->assertEquals(75000, $first);
    }

    /** total_pembayaran juga harus angka. */
    public function test_order_total_serializes_as_number(): void
    {
        $pkg   = $this->makePackage();
        $order = JokiOrder::create([
            'joki_package_id'  => $pkg->id,
            'order_id'         => 'JOKI-TEST-1',
            'total_pembayaran' => 50757,
        ]);

        $this->assertIsNumeric($order->total_pembayaran);
        $this->assertIsNotString($order->total_pembayaran);
        $this->assertEquals(50757, $order->total_pembayaran);
    }

    /** Password 200 char kini VALID (kolom TEXT) — bukan lagi error validation. */
    public function test_200_char_password_passes_validation(): void
    {
        $pkg = $this->makePackage();

        $res = $this->postJson('/api/joki/checkout', [
            'joki_package_id' => $pkg->id,
            'login_joki'      => 'Moonton',
            'email_joki'      => 'player@example.com',
            'password_joki'   => str_repeat('a', 200),
            'customer_phone'  => '081234567890',
            'payment_method'  => 'QRIS_STATIC',
        ]);

        // Tidak boleh ada error validasi untuk password_joki.
        // (Respons bisa 400 karena QRIS belum dikonfigurasi di env test —
        // itu urusan infrastruktur, bukan bug validasi.)
        $errors = $res->json('errors');
        $this->assertArrayNotHasKey(
            'password_joki',
            is_array($errors) ? $errors : [],
            'password 200 char seharusnya lolos validasi sekarang'
        );
    }

    /** Password 255 char (batas validasi) harus bisa tersimpan utuh. */
    public function test_password_at_validation_max_roundtrips_safely(): void
    {
        $pkg = $this->makePackage();

        $pw  = str_repeat('a', 255);
        JokiOrder::create([
            'joki_package_id' => $pkg->id,
            'order_id'        => 'JOKI-LONGPW',
            'password_joki'   => Crypt::encryptString($pw),
        ]);

        $saved = JokiOrder::where('order_id', 'JOKI-LONGPW')->firstOrFail();
        $this->assertSame($pw, Crypt::decryptString($saved->password_joki));
    }

    /** Password di atas batas validasi (256+) ditolak 422, bukan 500. */
    public function test_overlong_password_rejected_with_422_not_500(): void
    {
        $pkg = $this->makePackage();

        $this->postJson('/api/joki/checkout', [
            'joki_package_id' => $pkg->id,
            'login_joki'      => 'Moonton',
            'email_joki'      => 'player@example.com',
            'password_joki'   => str_repeat('a', 300),
            'customer_phone'  => '081234567890',
            'payment_method'  => 'QRIS_STATIC',
        ])->assertStatus(422);
    }

    /** my-orders tidak boleh N+1: 1 halaman = query terbatas. */
    public function test_my_orders_does_not_n_plus_one(): void
    {
        $user = User::factory()->create();
        $pkg  = $this->makePackage();

        for ($i = 0; $i < 5; $i++) {
            JokiOrder::create([
                'user_id'          => $user->id,
                'joki_package_id'  => $pkg->id,
                'order_id'         => 'JOKI-N1-' . $i,
                'total_pembayaran' => 10000,
            ]);
        }

        $queries = 0;
        \Illuminate\Support\Facades\DB::listen(function () use (&$queries) {
            $queries++;
        });

        $this->actingAs($user, 'sanctum')
             ->getJson('/api/joki/my-orders')
             ->assertOk()
             ->assertJsonStructure([
                 'status',
                 'data' => [['order_id', 'unread_messages']],
                 'meta' => ['current_page', 'last_page', 'total'],
             ]);

        // 5 order tapi query harus jauh di bawah 5x lipat (dulu 1 query/order).
        $this->assertLessThan(15, $queries, "Terlalu banyak query ($queries) — kemungkinan N+1");
    }

    /** unread_messages harus selalu ada & berupa angka. */
    public function test_my_orders_returns_unread_count(): void
    {
        $user = User::factory()->create();
        $pkg  = $this->makePackage();
        JokiOrder::create([
            'user_id'          => $user->id,
            'joki_package_id'  => $pkg->id,
            'order_id'         => 'JOKI-UNREAD',
            'total_pembayaran' => 10000,
        ]);

        $res = $this->actingAs($user, 'sanctum')
                    ->getJson('/api/joki/my-orders')
                    ->assertOk();

        $this->assertIsInt($res->json('data.0.unread_messages'));
        $this->assertSame(0, $res->json('data.0.unread_messages'));
    }

    /** Chat: user lain tidak boleh baca chat order orang lain. */
    public function test_chat_forbidden_for_non_owner(): void
    {
        $owner  = User::factory()->create();
        $others = User::factory()->create();
        $pkg    = $this->makePackage();

        $order = JokiOrder::create([
            'user_id'          => $owner->id,
            'joki_package_id'  => $pkg->id,
            'order_id'         => 'JOKI-CHAT-1',
            'total_pembayaran' => 10000,
        ]);

        $this->actingAs($others, 'sanctum')
             ->getJson('/api/joki/chat/' . $order->order_id)
             ->assertForbidden();
    }

    /** Profil stats harus angka (bukan null dari SUM di MySQL/Postgres). */
    public function test_profil_stats_are_integers(): void
    {
        $user = User::factory()->create();
        $pkg  = $this->makePackage();
        JokiOrder::create([
            'user_id'          => $user->id,
            'joki_package_id'  => $pkg->id,
            'order_id'         => 'JOKI-PROFIL',
            'status_pembayaran' => 'Paid',
            'status_pembelian' => 'Sukses',
            'total_pembayaran' => 50000,
        ]);

        $res = $this->actingAs($user, 'sanctum')
                    ->getJson('/api/joki/profil')
                    ->assertOk();

        foreach (['total', 'pending', 'proses', 'sukses', 'gagal'] as $k) {
            $this->assertIsInt($res->json("data.stats.$k"), "stats.$k harus integer");
        }
        $this->assertSame(1, $res->json('data.stats.sukses'));
        $this->assertIsNumeric($res->json('data.total_spent'));
    }

    /** Stats endpoint: field wajib ada & numeric. */
    public function test_stats_endpoint_shape(): void
    {
        $this->getJson('/api/joki/stats')
             ->assertOk()
             ->assertJsonStructure([
                 'status',
                 'data' => ['sukses', 'pending', 'proses', 'rating', 'review_count'],
             ])
             ->assertJson(['status' => 'success']);

        $res = $this->getJson('/api/joki/stats');
        foreach (['sukses', 'pending', 'proses', 'review_count'] as $k) {
            $this->assertIsInt($res->json("data.$k"), "stats.$k harus integer");
        }
    }

    /** checkOrder: hanya order yang cocok invoice-nya yang dikembalikan. */
    public function test_check_order_matches_only_requested_invoice(): void
    {
        $pkg = $this->makePackage();
        JokiOrder::create([
            'joki_package_id'  => $pkg->id,
            'order_id'         => 'JOKI-TARGET',
            'trx_id'           => 'TRX-TARGET',
            'total_pembayaran' => 10000,
        ]);
        JokiOrder::create([
            'joki_package_id'  => $pkg->id,
            'order_id'         => 'JOKI-LAIN',
            'trx_id'           => 'TRX-LAIN',
            'total_pembayaran' => 20000,
        ]);

        $this->getJson('/api/joki/order/JOKI-TARGET')
             ->assertOk()
             ->assertJsonPath('data.order_id', 'JOKI-TARGET');
    }

    /** Password joki tidak boleh bocor lewat API. */
    public function test_password_joki_never_exposed(): void
    {
        $pkg   = $this->makePackage();
        $order = JokiOrder::create([
            'joki_package_id' => $pkg->id,
            'order_id'        => 'JOKI-SECRET',
            'password_joki'   => Crypt::encryptString('rahasia123'),
        ]);

        $json = $order->toJson();
        $this->assertStringNotContainsString('rahasia123', $json);
        $this->assertArrayNotHasKey('password_joki', $order->toArray());
    }

    public function test_check_order_hides_untrusted_checkout_urls(): void
    {
        $pkg = $this->makePackage();
        JokiOrder::create([
            'joki_package_id' => $pkg->id,
            'order_id' => 'JOKI-UNSAFE-URL',
            'checkout_url' => 'https://evil.example/phishing',
        ]);

        $this->getJson('/api/joki/order/JOKI-UNSAFE-URL')
            ->assertOk()
            ->assertJsonPath('data.checkout_url', null);
    }

    public function test_check_order_keeps_https_tripay_checkout_urls(): void
    {
        $pkg = $this->makePackage();
        JokiOrder::create([
            'joki_package_id' => $pkg->id,
            'order_id' => 'JOKI-SAFE-URL',
            'checkout_url' => 'https://tripay.co.id/checkout/valid',
        ]);

        $this->getJson('/api/joki/order/JOKI-SAFE-URL')
            ->assertOk()
            ->assertJsonPath('data.checkout_url', 'https://tripay.co.id/checkout/valid');
    }
}
