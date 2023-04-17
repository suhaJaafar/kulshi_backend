<?php

namespace App\Http\Controllers\v1;

use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Models\User;
use Google\Client as Google_Client;

use Firebase\JWT\JWT;
use Google\Service\Oauth2;
use Google\Client;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;
use PhpParser\Node\Stmt\TryCatch;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\JWTException;
use Illuminate\Http\JsonResponse;

class GoogleAuthController extends Controller
{
public function google(Request $request)
{
    $idToken = $request->input('id_token');

    // Verify the ID token with Google
    $client = new Google_Client(['client_id' => env('GOOGLE_CLIENT_ID')]);
    $payload = $client->verifyIdToken($idToken);
    if (!$payload) {
        return response()->json(['error' => 'Invalid ID token'], 400);
    }

    // Check if the user already exists in the database
    $user = User::where('email', $payload['email'])->first();
    if (!$user) {
        // If the user doesn't exist, create a new user
        $user = new User;
        $user->name = $payload['name'];
        $user->email = $payload['email'];
        $user->save();
    }

    // Generate a JWT token for the user
    $token = JWTAuth::fromUser($user);

    // Redirect the user back to the home page with the JWT token in the URL
    return redirect(env('APP_URL') . '?token=' . $token);
}



}
