<?php

namespace App\Http\Controllers\v1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Laravel\Socialite\Facades\Socialite;
use App\Models\User;
use App\Models\Account;
use Auth;

class GoogleAuthController extends Controller
{
    /**
     * Redirect the user to the Google authentication page.
     *
     * @return \Illuminate\Http\RedirectResponse
     */
    public function redirectToGoogle()
    {
        // Set up session store
        return Socialite::driver('google')->redirect();
    }

    /**
     * Handle the callback from the Google authentication.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function handleGoogleCallback(Request $request)
    {
        $googleUser = Socialite::driver('google')->user();

        $existingAccount = Account::where('email', $googleUser->email)->first();

        if ($existingAccount) {
            $existingUser = $existingAccount->user;
            Auth::login($existingUser);
        } else {
            $newAccount = new Account();
            $newAccount->email = $googleUser->email;
            $newAccount->provider_id = $googleUser->id;
            $newAccount->provider_name = 'google';

            $newUser = new User();
            $newUser->name = $googleUser->name;
            $newUser->email = $googleUser->email;
            $newUser->accounts()->save($newAccount);
            $newUser->save();
            Auth::login($newUser);
        }
        return redirect('http://localhost:3000');
    }
}
