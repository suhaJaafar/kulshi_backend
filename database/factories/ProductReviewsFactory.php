<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ProductReviewsFactory extends Factory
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
            'product_id' =>$this->faker->swiftBicNumber(),
            'notes' =>$this->faker->text($maxNbChars = 500),
            'rating' =>$this->faker->randomFloat(2, -1000, 1000),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),

        ];
    }
}
