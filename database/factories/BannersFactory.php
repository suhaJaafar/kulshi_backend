<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class BannersFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'city_id' => $this->faker->randomDigit(),
            'cover' => url('https://picsum.photos/id/' . rand(1, 1000) . '/640/480'),
            'type' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'value' => $this->faker->text($maxNbChars = 100),
            'title' => $this->faker->text($maxNbChars = 5),
            'from' => $this->faker->date(),
            'to' => $this->faker->date(),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
        ];
    }
}
