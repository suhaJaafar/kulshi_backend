<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class RedeemFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'owner' =>$this->faker->randomDigit(),
            'redeemer' =>$this->faker->randomDigit(),
            'code' =>$this->faker->swiftBicNumber(),
            'status' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'extra_field' =>$this->faker->text($maxNbChars = 500),

        ];
    }
}
