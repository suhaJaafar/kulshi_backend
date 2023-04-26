<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ServicesFactory extends Factory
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
            'cate_id' =>$this->faker->randomDigit(),
            'name' =>$this->faker->text($maxNbChars = 250),
            'cover' =>$this->faker->imageUrl($width = 640, $height = 480),
            'duration' => $this->faker->randomFloat(2, -1000, 1000),
            'price' =>$this->faker->randomFloat(2, -1000, 1000),
            'off' =>$this->faker->randomDigit(),
            'discount' => $this->faker->randomFloat(2, -1000, 1000),
            'descriptions' => $this->faker->text($maxNbChars = 500),
            'images' =>$this->faker->imageUrl($width = 640, $height = 480),
             'extra_field' => $this->faker->text($maxNbChars = 500),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),

        ];
    }
}
