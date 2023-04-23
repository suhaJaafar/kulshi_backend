<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class OffersFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'name' =>$this->faker->text($maxNbChars = 250),
            'short_descriptions' =>$this->faker->text($maxNbChars = 250),
            'code' =>$this->faker->text($maxNbChars = 250),
            'type' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'for' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'discount' =>$this->faker->randomFloat(2, -1000, 1000),
            'upto' =>$this->faker->randomFloat(2, -1000, 1000),
            'expire' => $this->faker->date(),
            'freelancer_ids' => $this->faker->text($maxNbChars = 250),
            'max_usage' =>$this->faker->randomDigit(),
            'min_cart_value' =>$this->faker->randomFloat(2, -1000, 1000),
            'validations' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'user_limit_validation' =>$this->faker->randomDigit(),
            'extra_field' => $this->faker->text($maxNbChars = 500),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),

        ];
    }
}
