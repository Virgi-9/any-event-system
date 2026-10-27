<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class AascAlamtriRealDataSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            PermissionSeeder::class,
            AascParticipantsSeeder::class,
            AascAccountsSeeder::class,
            AascAgendaAndCompetitionsSeeder::class,
        ]);
    }
}
