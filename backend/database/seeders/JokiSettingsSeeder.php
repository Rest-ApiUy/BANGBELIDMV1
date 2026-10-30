<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class JokiSettingsSeeder extends Seeder
{
    public function run(): void
    {
        // Set WhatsApp customer service number
        Setting::updateOrCreate(
            ['key' => 'wa_cs'],
            ['value' => '6283800128505', 'type' => 'string']
        );

        // Set WhatsApp admin number
        Setting::updateOrCreate(
            ['key' => 'wa_admin'],
            ['value' => '6283800128505', 'type' => 'string']
        );

        echo "✓ Joki WhatsApp settings seeded\n";
    }
}
