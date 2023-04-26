<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class CommissionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'uid' => $this->faker->biasedNumberBetween($min = 1, $max = 11, $function = 'sqrt'),
            'rate' => $this->faker->longitude($min = -180, $max = 180),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'extra_field' => $this->faker->text($maxNbChars = 200),
        ];
    }
}
