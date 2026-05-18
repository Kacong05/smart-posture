<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create regular users
        User::factory()->create([
            'name' => 'Ahmad Rizky',
            'email' => 'ahmad@postureai.com',
            'password' => bcrypt('password'),
        ]);

        User::factory()->create([
            'name' => 'Siti Nurhaliza',
            'email' => 'siti@postureai.com',
            'password' => bcrypt('password'),
        ]);

        User::factory()->create([
            'name' => 'Budi Santoso',
            'email' => 'budi@postureai.com',
            'password' => bcrypt('password'),
        ]);

        // Seed posture monitoring data
        $this->call([
            PostureSeeder::class,
        ]);
    }
}
