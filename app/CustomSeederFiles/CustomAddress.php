<?php

namespace App\CustomSeederFiles;

use Faker\Provider\en_US\Person;

class CustomProvider extends Person
{
    /**
     * Generate a unique ID.
     *
     * @return string
     */
    public function uid()
    {
        return uniqid();
    }

    /**
     * Generate a house number.
     *
     * @return string
     */
    public function house()
    {
        return $this->randomNumber(3);
    }

    /**
     * Generate a landmark.
     *
     * @return string
     */
    public function landmark()
    {
        $landmarks = ['park', 'school', 'hospital', 'mall'];
        return $this->randomElement($landmarks);
    }

    /**
     * Generate a pincode.
     *
     * @return string
     */
    public function pincode()
    {
        return $this->randomNumber(6);
    }
}
