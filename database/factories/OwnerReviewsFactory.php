<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class OwnerReviewsFactory extends Factory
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
            'freelancer_id' =>$this->faker->text($maxNbChars = 250),
            'notes' =>$this->faker->text($maxNbChars = 500),
            'rating' =>$this->faker->randomFloat(2, -1000, 1000),
            'extra_field' => $this->faker->text($maxNbChars = 500),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            
        ];
    }
}
