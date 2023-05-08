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
use App\Models\ServicesProvider;
use App\Models\Settings;
use App\Models\Specialist;
use App\Models\Timeslots;
use App\Models\User;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * @return void
     */
    public function run()
    {
        $this->call(PaymentsTableSeeder::class);
        $this->call(PagesSeeder::class);
        Category::factory()->count(100)->create();
        Address::factory()->count(100)->create();
        Appointments::factory()->count(100)->create();
        Cities::factory()->count(100)->create();
        Blogs::factory()->count(100)->create();
        Commission::factory()->count(100)->create();
        Contacts::factory()->count(100)->create();
        Individual::factory()->count(100)->create();
        Appointments::factory()->count(100)->create();
        Banners::factory()->count(100)->create();
        ChatRooms::factory()->count(100)->create();
        Complaints::factory()->count(100)->create();
        Conversions::factory()->count(100)->create();
        Offers::factory()->count(100)->create();
        Otp::factory()->count(100)->create();
        OwnerReviews::factory()->count(100)->create();
        Packages::factory()->count(100)->create();
        PackagesReviews::factory()->count(100)->create();
        Products::factory()->count(100)->create();
        ProductOrders::factory()->count(100)->create();
        ProductCategory::factory()->count(100)->create();
        ProductReviews::factory()->count(100)->create();
        ProductSubCategory::factory()->count(100)->create();
        Redeem::factory()->count(100)->create();
        Referral::factory()->count(100)->create();
        ReferralCodes::factory()->count(100)->create();
        Salon::factory()->count(100)->create();
        Services::factory()->count(100)->create();
        ServiceReviews::factory()->count(100)->create();
        Settings::factory()->count(100)->create();
        Specialist::factory()->count(100)->create();
        Timeslots::factory()->count(100)->create();
        User::factory()->count(100)->create();
        ServicesProvider::factory()->count(100)->create();

    }
}
