<?php

namespace Database\Seeders;

use Database\Factories\CategoryFactory;
use Illuminate\Database\Seeder;
use App\Models\Category;
use App\Models\Address;
use App\Models\Appointments;
use App\Models\Banners;
use App\Models\Blogs;
use App\Models\ChatRooms;
use App\Models\Cities;
use App\Models\Commission;
use App\Models\Complaints;
use App\Models\Contacts;
use App\Models\Conversions;
use App\Models\Individual;
use App\Models\Offers;
use App\Models\Otp;
use App\Models\OwnerReviews;
use App\Models\Packages;
use App\Models\PackagesReviews;
use App\Models\ProductCategory;
use App\Models\ProductOrders;
use App\Models\ProductReviews;
use App\Models\Products;
use App\Models\ProductSubCategory;
use App\Models\Redeem;
use App\Models\Referral;
use App\Models\ReferralCodes;
use App\Models\Salon;
use App\Models\Services;
use App\Models\ServiceReviews;
use App\Models\Settings;
use App\Models\Specialist;
use App\Models\Timeslots;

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
        // Individual::factory()->count(500)->create();
        // Appointments::factory()->count(500)->create();
        // Banners::factory()->count(500)->create();
        // ChatRooms::factory()->count(500)->create();
        // Complaints::factory()->count(500)->create();
        // Conversions::factory()->count(500)->create();
        // Offers::factory()->count(500)->create();
        // Otp::factory()->count(500)->create();
        // OwnerReviews::factory()->count(500)->create();
        // Packages::factory()->count(500)->create();
        // PackagesReviews::factory()->count(500)->create();
        // Products::factory()->count(500)->create();
        // ProductOrders::factory()->count(500)->create();
        // ProductCategory::factory()->count(500)->create();
        // ProductReviews::factory()->count(500)->create();
        // ProductSubCategory::factory()->count(500)->create();
        // Redeem::factory()->count(500)->create();
        // Referral::factory()->count(500)->create();
        // ReferralCodes::factory()->count(500)->create();
        // Salon::factory()->count(500)->create();
        // Services::factory()->count(500)->create();
        // ServiceReviews::factory()->count(500)->create();
        // Settings::factory()->count(500)->create();
        // Specialist::factory()->count(500)->create();
        Timeslots::factory()->count(500)->create();

    }
}
