<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class PackagesReviewsFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'uid' =>$this->faker->randomDigit(),
            'package_id' =>$this->faker->randomDigit(),
            'freelancer_id' =>$this->faker->randomDigit(),
            'notes' =>$this->faker->text($maxNbChars = 500),
            'rating' => $this->faker->randomFloat(2, -1000, 1000),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'extra_field' => $this->faker->text($maxNbChars = 500),

        ];
    }
}
