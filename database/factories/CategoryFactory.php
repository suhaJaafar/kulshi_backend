<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class CategoryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array
     */
    public function definition()
    {
        $jobTitle = $this->faker->jobTitle;
        $words = explode(' ', $jobTitle);
        $firstTwoWords = implode(' ', array_slice($words, 0, 2));

        return [
            'name' => $firstTwoWords,
            'cover' => url('https://picsum.photos/id/' . rand(1, 1000) . '/640/480')
        ];
    }
}
