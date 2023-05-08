<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use App\Models\ServicesProvider;
use App\Models\User;
use Faker\Generator as Faker;

class ServicesProviderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */

    public function definition()
{
    $users = User::factory()->create();
    $user = $users->first();

    return [
        'name' => $this->faker->company(),
        'bio' => $this->faker->text($maxNbChars = 50),
        'description' => $this->faker->text($maxNbChars = 100),
        'urls' => $this->faker->url(),
        'emails' => $this->faker->email(),
        'user_id' => $user->id,
    ];
}
}
