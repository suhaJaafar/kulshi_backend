<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ProductsFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        return [
            'freelacer_id' =>$this->faker->randomDigit(),
            'cover' =>$this->faker->text($maxNbChars = 250),
            'name' =>$this->faker->text($maxNbChars = 250),
            'images' =>$this->faker->imageUrl($width = 640, $height = 480),
            'original_price' => $this->faker->randomFloat(2, -1000, 1000),
            'sell_price' =>$this->faker->randomFloat(2, -1000, 1000),
            'discount' =>$this->faker->randomFloat(2, -1000, 1000),
            'cate_id' => $this->faker->randomDigit(),
            'sub_cate_id' => $this->faker->randomDigit(),
            'in_home' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'is_single' =>$this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'have_gram' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'gram' =>$this->faker->text($maxNbChars = 250),
            'have_kg' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'kg' => $this->faker->text($maxNbChars = 250),
            'have_pcs' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'pcs' => $this->faker->text($maxNbChars = 250),
            'have_liter' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'liter' => $this->faker->text($maxNbChars = 250),
            'have_ml' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'ml' => $this->faker->text($maxNbChars = 250),
            'descriptions' => $this->faker->text($maxNbChars = 500),
            'key_features' => $this->faker->password(),
            'disclaimer' => $this->faker->text($maxNbChars = 500),
            'exp_date' => $this->faker->date(),
            'in_offer' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'in_stock' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'rating' => $this->faker->randomFloat(2, -1000, 1000),
            'total_rating' => $this->faker->randomDigit(),
            'status' => $this->faker->biasedNumberBetween($min = 1, $max = 4, $function = 'sqrt'),
            'extra_field' => $this->faker->text($maxNbChars = 500),
        ];
    }
}
