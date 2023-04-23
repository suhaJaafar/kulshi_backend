<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ReferralFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'amount' =>$this->faker->randomFloat(2, -1000, 1000),
            'title' =>$this->faker->name(),
            'message' =>$this->faker->text($maxNbChars = 500),
            'limit' =>$this->faker->randomDigit(),
            'who_received' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'status' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'extra_field' =>$this->faker->text($maxNbChars = 500),

        ];
    }
}
