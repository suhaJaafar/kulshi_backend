<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class BlogsFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'title' => $this->faker->companySuffix(),
            'cover' => $this->faker->imageUrl($width = 640, $height = 480),
            'short_content' => $this->faker->text($maxNbChars = 25),
            'content' => $this->faker->text($maxNbChars = 100),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
        ];
    }
}
