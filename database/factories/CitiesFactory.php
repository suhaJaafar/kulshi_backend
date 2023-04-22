<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class CitiesFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'name' => $this->faker->text($maxNbChars = 25),
            'lat' => $this->faker->text($maxNbChars = 25),
            'lng' => $this->faker->text($maxNbChars = 25),
            'extra_field' => $this->faker->text($maxNbChars = 200),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
        ];
    }
}
