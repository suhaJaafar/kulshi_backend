<?php

namespace Database\Seeders;

use Database\Factories\CategoryFactory;
use Illuminate\Database\Seeder;
use App\Models\Category;
use App\Models\Address;
use App\Models\Appointments;
use App\Models\Blogs;
use App\Models\Cities;
use App\Models\Commission;
use App\Models\Contacts;
use App\Models\Individual;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * @return void
     */
    public function run()
    {
        // $this->call(PaymentsTableSeeder::class);
        // $this->call(PagesSeeder::class);
        // Category::factory()->count(500)->create();
        // Address::factory()->count(500)->create();
        // Appointments::factory()->count(500)->create();
        // Cities::factory()->count(500)->create();
        // Blogs::factory()->count(500)->create();
        // Commission::factory()->count(500)->create();
        // Contacts::factory()->count(500)->create();
        Individual::factory()->count(500)->create();


    }
}
