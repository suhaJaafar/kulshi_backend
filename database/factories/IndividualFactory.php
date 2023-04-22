<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class IndividualFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'uid' =>$this->faker->biasedNumberBetween($min = 1, $max = 11, $function = 'sqrt'),
            'background' =>$this->faker->imageUrl($width = 640, $height = 480),
            'categories' => $this->faker->word(),
            'address' => $this->faker->address(),
            'lat' => $this->faker->latitude($min = -90, $max = 90),
            'lng' => $this->faker->longitude($min = -180, $max = 180),
            'cid' => $this->faker->ean13(),
            'about' => $this->faker->text($maxNbChars = 200),
            'rating' =>$this->faker->randomFloat(2, -1000, 1000),
            'fee_start' =>$this->faker->randomFloat(2, -1000, 1000),
            'total_rating' =>$this->faker->biasedNumberBetween($min = 1, $max = 11, $function = 'sqrt'),
            'website' => $this->faker->domainName(),
            'timing' => $this->faker->timezone(),
            'images' =>$this->faker->imageUrl($width = 640, $height = 480),
            'zipcode' => $this->faker->postcode(),
            'verified' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'in_home' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'popular' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'have_shop' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'extra_field' => $this->faker->text($maxNbChars = 200),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),

        ];
    }
}
