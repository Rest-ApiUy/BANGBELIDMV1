<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class WorkerJokiSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'worker1@mcgogoy.com'],
            [
                'nama'     => 'Worker Alpha',
                'email'    => 'worker1@mcgogoy.com',
                'password' => Hash::make('worker123'),
                'role'     => 'Worker Joki',
            ]
        );

        User::updateOrCreate(
            ['email' => 'worker2@mcgogoy.com'],
            [
                'nama'     => 'Worker Beta',
                'email'    => 'worker2@mcgogoy.com',
                'password' => Hash::make('worker123'),
                'role'     => 'Worker Joki',
            ]
        );

        echo "Worker Joki seeded.\n";
    }
}
