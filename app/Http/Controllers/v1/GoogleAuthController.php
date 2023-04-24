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



// use Google\Client;
// use Google_Client;
// use Google_Service_Oauth2;
// use Illuminate\Http\Request;
// use App\Http\Controllers\Controller;
// use Laravel\Socialite\Facades\Socialite;
// use App\Models\User;
// use Illuminate\Support\Facades\Auth;



// class GoogleAuthController extends Controller
// {

//     /**
//      * Redirect the user to the Google authentication page.
//      *
//      * @return \Illuminate\Http\RedirectResponse
//      */
//     public function redirectToProvider()
//     {
//         $client = new Client([
//             'client_id' => env('GOOGLE_CLIENT_ID'),
//             'client_secret' => env('GOOGLE_CLIENT_SECRET'),
//             'redirect_uri' => env('GOOGLE_CLIENT_REDIRECT_URL')
//         ]);
//           $authUrl = $client->createAuthUrl(['profile', 'email']);

//         return redirect()->away($authUrl);
//     }
//     public function handleGoogleCallback()
//     {
//         $client = new Google_Client();
//         $client->setClientId(env('GOOGLE_CLIENT_ID'));
//         $client->setClientSecret(env('GOOGLE_CLIENT_SECRET'));
//         $client->setRedirectUri(env('GOOGLE_CLIENT_REDIRECT_URL'));
//         $client->addScope('email');
//         $client->addScope('profile');
//         $token = $client->fetchAccessTokenWithAuthCode(request('code'));
//         $client->setAccessToken($token['access_token']);
//         $service = new Google_Service_Oauth2($client);
//         try {
//             $user = $service->userinfo->get();
//         } catch (\Exception $e) {
//             dd($e);
//         }

//         dd($user);

//         // Create a new user with the retrieved name and email
//         $newUser = new User;
//         $newUser->name = $user->name;
//         $newUser->email = $user->email;
//         $newUser->save();

//         // Authenticate the new user
//         Auth::login($newUser);

//         // Redirect the user to the home page
//         return redirect()->route('home');
//     }

    // public function handleGoogleCallback()
    // {
    //     $client = new Google_Client();
    //     $client->setClientId(env('GOOGLE_CLIENT_ID'));
    //     $client->setClientSecret(env('GOOGLE_CLIENT_SECRET'));
    //     $client->setRedirectUri(env('GOOGLE_CLIENT_REDIRECT_URL'));
    //     $client->addScope('email');
    //     $client->addScope('profile');
    //     $token = $client->fetchAccessTokenWithAuthCode(request('code'));
    //     $client->setAccessToken($token['access_token']);
    //     $service = new Google_Service_Oauth2($client);
    //     $user = $service->userinfo->get();
    //     // Here you can create a new user in your Laravel app and authenticate them.
    // }
//     public function logout(Request $request)
//     {
//         $client = new Client([
//             'client_id' => env('GOOGLE_CLIENT_ID'),
//             'client_secret' => env('GOOGLE_CLIENT_SECRET'),
//             'redirect_uri' => env('GOOGLE_CLIENT_REDIRECT_URL')
//         ]);

//         $accessToken = $request->user()->token;
//         $client->revokeToken($accessToken);

//         $request->user()->forceFill([
//             'google_id' => null,
//             'token' => null,
//         ])->save();

//         $request->session()->invalidate();
//         $request->session()->regenerateToken();
//     }
// }












//  <?php

// namespace App\Http\Controllers\v1;

// use Illuminate\Http\Request;
// use App\Http\Controllers\Controller;
// use Laravel\Socialite\Facades\Socialite;
// use App\Models\User;
// use Illuminate\Support\Facades\Auth;
// use Google_Client;
// use Tymon\JWTAuth\Facades\JWTAuth;



// class GoogleAuthController extends Controller
// {

//     public function logingoogle()
// {
//     return Socialite::driver('google')->redirect();
// }


// public function redirect()
// {
//     $googleUser = Socialite::driver('google')->user();

//     // Check if the user already exists in the database
//     $user = User::where('email', $googleUser->getEmail())->first();
//     if (!$user) {
//         // If the user doesn't exist, create a new user
//         $user = new User;
//         // $user->name = $googleUser->getName();
//         $user->email = $googleUser->getEmail();
//         $user->type = 'admin';
//         $user->save();
//     }

//     // Authenticate the user
//     Auth::login($user);
//     $token = JWTAuth::fromUser($user);

//     session(['user' => $user]);

    // // Redirect the user to your React app
    // return response()->json(['user' => Auth::user()], 200);
//     $user = session('user');
//     return response()->json(['user'=>$user,'token'=>$token,'status'=>200], 200);

//     // return response()->json(['user' => $user], 200);
// }






// public function google(Request $request)
// {
//     $idToken = $request->input('id_token');

//     // Verify the ID token with Google   ...
//     $client = new Google_Client(['client_id' => env('GOOGLE_CLIENT_ID')]);
//     $payload = $client->verifyIdToken($idToken);
//     if (!$payload) {
//         return response()->json(['error' => 'Invalid ID token'], 400);
//     }

//     // Check if the user already exists in the database
//     $user = User::where('email', $payload['email'])->first();
//     if (!$user) {
//         // If the user doesn't exist, create a new user
//         $user = new User;
//         $user->name = $payload['name'];
//         $user->email = $payload['email'];
//         $user->save();
//     }

//     // Generate a JWT token for the user
//     $token = JWTAuth::fromUser($user);

//     // Redirect the user back to the home page with the JWT token in the URL
//     return redirect(env('GOOGLE_CLIENT_REDIRECT_URL') . '?token=' . $token);
// }
// }
