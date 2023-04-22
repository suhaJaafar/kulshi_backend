<?php

namespace App\Http\Controllers\v1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Tymon\JWTAuth\Facades\JWTAuth;
use App\Models\User;
use Laravel\Socialite\Facades\Socialite;

class GoogleController extends Controller
{
    public function redirectToGoogle()
    {

        return Socialite::driver('google')->with(['access_type' => 'offline'])->redirect();
    }

    public function handleGoogleCallback()
    {
        try {
            $user = Socialite::driver('google')->with(['access_type' => 'offline'])->user();
        } catch (\Exception $e) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        // Check if user already exists
        $existingUser = User::where('email', $user->email)->first();

        if ($existingUser) {
            $token = JWTAuth::fromUser($existingUser);
            return response()->json(['token' => $token]);
        }

        // Create new user
        $newUser = new User;
        $newUser->name = $user->name;
        $newUser->email = $user->email;
        $newUser->save();

        $token = JWTAuth::fromUser($newUser);
        return response()->json(['token' => $token]);
    }
}



