<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class SalonFactory extends Factory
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
            'name' =>$this->faker->text($maxNbChars = 250),
            'cover' =>$this->faker->imageUrl($width = 640, $height = 480),
            'categories' =>$this->faker->word(),
            'address' => $this->faker->address(),
            'lat' =>$this->faker->text($maxNbChars = 20),
            'lng' =>$this->faker->text($maxNbChars = 20),
            'cid' => $this->faker->text($maxNbChars = 20),
            'about' => $this->faker->text($maxNbChars = 500),
            'rating' =>$this->faker->randomFloat(2, -1000, 1000),
            'total_rating' =>$this->faker->randomDigit(),
            'website' => $this->faker->domainName(),
            'timing' =>$this->faker->text($maxNbChars = 500),
            'images' =>$this->faker->imageUrl($width = 640, $height = 480),
            'zipcode' =>$this->faker->postcode(),
            'service_at_home' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'verified' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'in_home' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'popular' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'have_shop' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'have_stylist' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'extra_field' => $this->faker->text($maxNbChars = 500),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),

        ];
    }
}
