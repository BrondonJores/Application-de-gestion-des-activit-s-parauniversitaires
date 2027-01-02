<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            PermissionSeeder::class,
            SalleSeeder::class,
        ]);

        // Les comptes de démonstration ne sont seedés qu'en local / test.
        if (app()->environment(['local', 'testing'])) {
            $this->call([
                UserSeeder::class,
                DemoSeeder::class,
            ]);
        }
    }
}
